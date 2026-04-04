import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  resolveTargets,
  getService,
  getGroups,
  getAlwaysOnGroupIds,
  getGroupServiceNames,
  resolveGroups,
  topologicalSort,
  portOffset,
  reinitServices,
} from './services';
import { syncEnvVars } from './env-sync';
import {
  getSessionName,
  sessionExists,
  findOtherKiloDevSessions,
  createSession,
  killSession,
  attachSession,
  sendKeys,
  selectWindow,
  listWindows,
  splitWindowHorizontal,
  setMainLeftLayout,
  joinPane,
  selectPane,
  setPaneTitle,
  enablePaneBorders,
  isTmuxAvailable,
} from './tmux';
import {
  findRepoRoot,
  startServiceInTmux,
  startInfra,
  readEnvValue,
  waitForEnvValueChange,
} from './runner';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function loadTunnelConf(repoRoot: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const filePath of [
    path.join(os.homedir(), '.config/kiloclaw/dev-start.conf'),
    path.join(repoRoot, 'kiloclaw/scripts/.dev-start.conf'),
  ]) {
    if (!fs.existsSync(filePath)) continue;
    for (const line of fs.readFileSync(filePath, 'utf-8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
      const eq = trimmed.indexOf('=');
      result[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  return result;
}

function determineEnabledGroups(serviceNames: string[]): string[] {
  const nameSet = new Set(serviceNames);
  const enabled: string[] = [];
  for (const group of getGroups()) {
    const members = getGroupServiceNames(group.id);
    if (members.length > 0 && members.every(m => nameSet.has(m))) {
      enabled.push(group.id);
    }
  }
  return enabled;
}

// ---------------------------------------------------------------------------
// ANSI helpers
// ---------------------------------------------------------------------------

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const GREEN = '\x1b[32m';

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

async function cmdUp(args: string[], repoRoot: string): Promise<void> {
  const persistedState = args.includes('--persisted');
  const anonymousTunnels = args.includes('--anonymous');
  const targets = args.filter(a => a !== '--persisted' && a !== '--anonymous');

  if (persistedState || anonymousTunnels) {
    reinitServices({ persistedState, anonymousTunnels });
  }
  // --- Preflight checks ---
  if (!isTmuxAvailable()) {
    console.error('tmux is not installed. Install it with: brew install tmux');
    process.exit(1);
  }

  try {
    execSync('docker info', { stdio: 'ignore' });
  } catch {
    console.error('Docker is not running. Start Docker Desktop and try again.');
    process.exit(1);
  }

  if (!fs.existsSync(path.join(repoRoot, 'node_modules'))) {
    console.error('node_modules not found. Run: pnpm install');
    process.exit(1);
  }

  const envLocalExists = fs.existsSync(path.join(repoRoot, '.env.local'));
  if (!envLocalExists) {
    console.warn('⚠ .env.local not found — worker secrets will use defaults.');
    console.warn('  To sync from Vercel: vercel env pull .env.local');
  }

  // --- Export port offset for child processes (e.g. scripts/dev.sh) ---
  process.env.KILO_PORT_OFFSET = String(portOffset);

  const otherSessions = findOtherKiloDevSessions();
  if (otherSessions.length > 0) {
    console.warn(`⚠ Other kilo-dev sessions are running: ${otherSessions.join(', ')}`);
    if (portOffset > 0) {
      console.warn(`  This worktree uses port offset ${portOffset}`);
    } else {
      console.warn(
        '  Port conflicts are likely. Set KILO_PORT_OFFSET=auto or stop other sessions.'
      );
    }
  }

  if (portOffset > 0) {
    console.log(`${DIM}Port offset: ${portOffset} (KILO_PORT_OFFSET)${RESET}`);
  }

  // --- Check for existing session ---
  const sessionName = getSessionName();
  if (sessionExists(sessionName)) {
    console.log(`Session ${sessionName} already running — attaching.`);
    attachSession(sessionName);
    return;
  }

  // --- Resolve targets ---
  // Always start core (always-on) groups; additional targets are merged in
  const coreServices = resolveGroups(getAlwaysOnGroupIds());
  const extraServices = targets.length === 0 ? [] : resolveTargets(targets);
  const serviceNames = topologicalSort([...new Set([...coreServices, ...extraServices])]);

  // --- Start Docker infra ---
  const hasInfra = serviceNames.some(name => getService(name).type === 'infra');
  if (hasInfra) {
    console.log(`${BOLD}Starting infrastructure…${RESET}`);
    await startInfra(repoRoot, serviceNames);
    console.log();
  }

  // --- Create tmux session ---
  createSession(sessionName);

  // --- Start each service in its own tmux window ---
  const SIDEBAR_WIDTH = 40;

  // --- Start capture services first (tunnel, stripe) and wait for output ---
  const captureServiceSet = new Set([
    'kiloclaw-tunnel',
    'kiloclaw-worker-tunnel',
    'kiloclaw-stripe',
    'app-builder-tunnel',
  ]);
  const captureServices = serviceNames.filter(n => captureServiceSet.has(n));
  const otherServices = serviceNames.filter(n => !captureServiceSet.has(n));

  if (captureServices.length > 0) {
    const oldValues = new Map<string, string | undefined>();
    if (captureServices.includes('kiloclaw-tunnel')) {
      oldValues.set(
        'tunnel',
        readEnvValue(path.join(repoRoot, 'kiloclaw/.dev.vars'), 'KILOCODE_API_BASE_URL')
      );
    }
    if (captureServices.includes('kiloclaw-stripe')) {
      oldValues.set(
        'stripe',
        readEnvValue(path.join(repoRoot, '.env.development.local'), 'STRIPE_WEBHOOK_SECRET')
      );
    }
    if (captureServices.includes('app-builder-tunnel')) {
      oldValues.set(
        'app-builder-tunnel',
        readEnvValue(path.join(repoRoot, 'cloudflare-app-builder/.dev.vars'), 'BUILDER_HOSTNAME')
      );
    }

    for (const name of captureServices) {
      startServiceInTmux(sessionName, name);
      await sleep(300);
    }

    console.log(`${BOLD}Waiting for capture services...${RESET}`);
    const waits: Promise<void>[] = [];

    const tunnelConf = loadTunnelConf(repoRoot);
    if (captureServices.includes('kiloclaw-tunnel') && (anonymousTunnels || !tunnelConf['TUNNEL_NAME'])) {
      waits.push(
        waitForEnvValueChange(
          path.join(repoRoot, 'kiloclaw/.dev.vars'),
          'KILOCODE_API_BASE_URL',
          oldValues.get('tunnel'),
          30_000
        ).then(ready => {
          if (ready) {
            console.log('  Tunnel URL captured');
          } else {
            console.warn('  Tunnel URL not captured after 30s - check kiloclaw-tunnel window');
          }
        })
      );
    }

    if (captureServices.includes('kiloclaw-stripe')) {
      waits.push(
        waitForEnvValueChange(
          path.join(repoRoot, '.env.development.local'),
          'STRIPE_WEBHOOK_SECRET',
          oldValues.get('stripe'),
          30_000
        ).then(ready => {
          if (ready) {
            console.log('  Stripe webhook secret captured');
          } else {
            console.warn('  Stripe secret not captured after 30s - check kiloclaw-stripe window');
          }
        })
      );
    }

    if (captureServices.includes('app-builder-tunnel')) {
      waits.push(
        waitForEnvValueChange(
          path.join(repoRoot, 'cloudflare-app-builder/.dev.vars'),
          'BUILDER_HOSTNAME',
          oldValues.get('app-builder-tunnel'),
          30_000
        ).then(ready => {
          if (ready) {
            console.log('  App builder tunnel URL captured');
          } else {
            console.warn(
              '  App builder tunnel URL not captured after 30s - check app-builder-tunnel window'
            );
          }
        })
      );
    }

    await Promise.all(waits);
    console.log();
  }

  for (const name of otherServices) {
    startServiceInTmux(sessionName, name);
    await sleep(300);
  }

  // --- Set up split layout in window 0: left=sidebar, right=service terminal ---
  // Join the preferred service's pane into window 0 as pane 1 (right column).
  // join-pane moves the pane process — no ghost shells.
  let initialViewedService = '';
  if (serviceNames.length > 0) {
    const preferred = serviceNames.includes('nextjs') ? 'nextjs' : serviceNames[0];
    const windows = listWindows(sessionName);
    const preferredWin = windows.find(w => w.name === preferred);
    if (preferredWin) {
      joinPane(sessionName, preferredWin.index, 0, 0, 0, 'h');
      initialViewedService = preferred;
    }
  } else {
    // No services — create an empty right pane so window 0 has a split
    splitWindowHorizontal(sessionName, 0);
  }

  // Use main-vertical layout so the sidebar stays at SIDEBAR_WIDTH even after terminal resizes.
  setMainLeftLayout(sessionName, 0, SIDEBAR_WIDTH);

  // Show service names in pane border titles
  enablePaneBorders(sessionName, 0);
  if (initialViewedService) {
    setPaneTitle(sessionName, 0, 1, initialViewedService);
  }

  // --- Start sidebar TUI in left pane (0.0) ---
  const enabledGroupIds = determineEnabledGroups(serviceNames);
  const dashboardArgs = [
    JSON.stringify(serviceNames),
    initialViewedService,
    JSON.stringify(enabledGroupIds),
  ];
  const dashboardCmd = `tsx dev/local/dashboard.tsx ${dashboardArgs.map(a => JSON.stringify(a)).join(' ')}`;
  sendKeys(sessionName, 0, dashboardCmd, 0);

  // --- Focus sidebar pane and attach ---
  selectPane(sessionName, 0, 0);
  selectWindow(sessionName, 0);
  console.log(`${GREEN}Started ${serviceNames.length} services in session ${sessionName}${RESET}`);
  attachSession(sessionName);
}

async function cmdStop(repoRoot: string): Promise<void> {
  const sessionName = getSessionName();

  if (sessionExists(sessionName)) {
    killSession(sessionName);
    console.log(`Killed tmux session ${sessionName}`);
  }

  console.log('Stopping Docker infrastructure…');
  try {
    execSync('docker compose -f dev/docker-compose.yml down', { cwd: repoRoot, stdio: 'inherit' });
  } catch {
    // docker compose down may fail if nothing is running
  }

  console.log(`${GREEN}All services stopped.${RESET}`);
}

async function cmdEnv(args: string[], repoRoot: string): Promise<void> {
  const check = args.includes('--check') || args.includes('check');
  const yes = args.includes('--yes') || args.includes('-y');
  const targets = args.filter(a => !a.startsWith('-') && a !== 'check');

  // Pull latest env vars from Vercel before syncing (skip in check mode — CI shouldn't mutate).
  if (!check) {
    // Ensure the project is linked before pulling env vars.
    const vercelDir = path.join(repoRoot, '.vercel');
    const vercelProject = path.join(vercelDir, 'project.json');
    if (!fs.existsSync(vercelDir) || !fs.existsSync(vercelProject)) {
      try {
        console.log('Linking Vercel project (kilocode-app)…');
        execSync('vercel link --project=kilocode-app --scope=kilocode --yes', {
          cwd: repoRoot,
          stdio: 'inherit',
        });
      } catch {
        console.warn('⚠ vercel link failed — run `vercel login` first, then retry');
      }
    }

    try {
      console.log('Pulling env vars from Vercel…');
      execSync('vercel env pull .env.local --yes', { cwd: repoRoot, stdio: 'inherit' });
    } catch {
      console.warn('⚠ vercel env pull failed — syncing with existing .env.local');
    }

    // Comment out POSTGRES_REPLICA_EU_URL — unreachable locally, causes startup hangs.
    const envLocalPath = path.join(repoRoot, '.env.local');
    if (fs.existsSync(envLocalPath)) {
      const envLocal = fs.readFileSync(envLocalPath, 'utf-8');
      if (/^POSTGRES_REPLICA_EU_URL=/m.test(envLocal)) {
        fs.writeFileSync(
          envLocalPath,
          envLocal.replace(/^POSTGRES_REPLICA_EU_URL=/m, '# POSTGRES_REPLICA_EU_URL=')
        );
      }
    }

    // Sync AGENT_ENV_VARS_PRIVATE_KEY from dev-start.conf into kiloclaw/.dev.vars.
    const devVarsPath = path.join(repoRoot, 'kiloclaw/.dev.vars');
    const kiloClawTargeted = targets.length === 0 || targets.some(t => t === 'kiloclaw' || t === 'all');
    if (kiloClawTargeted && fs.existsSync(devVarsPath)) {
      const conf = loadTunnelConf(repoRoot);
      const agentKey = conf['AGENT_ENV_VARS_PRIVATE_KEY'];
      if (agentKey) {
        // Remove existing block (handles multiline quoted PEM values) then append.
        let content = fs.readFileSync(devVarsPath, 'utf-8');
        // Strip single-line or opening of multiline quoted value
        const lines = content.split('\n');
        const filtered: string[] = [];
        let skipping = false;
        for (const line of lines) {
          if (/^AGENT_ENV_VARS_PRIVATE_KEY=/.test(line)) {
            // If value opens with a quote but doesn't close it, skip until closing quote line
            skipping = /^AGENT_ENV_VARS_PRIVATE_KEY="[^"]*$/.test(line);
            continue;
          }
          if (skipping) {
            if (line.endsWith('"')) skipping = false;
            continue;
          }
          filtered.push(line);
        }
        content = filtered.join('\n');
        if (!content.endsWith('\n')) content += '\n';
        content += `AGENT_ENV_VARS_PRIVATE_KEY="${agentKey}"\n`;
        fs.writeFileSync(devVarsPath, content);
        console.log('AGENT_ENV_VARS_PRIVATE_KEY synced from conf');
      }
    }
  }

  const result = await syncEnvVars({
    repoRoot,
    check,
    yes,
    targets: targets.length > 0 ? targets : undefined,
  });

  // Validate/refresh Fly API token after syncEnvVars so .dev.vars is guaranteed to exist.
  if (!check) {
    const kiloClawTargeted = targets.length === 0 || targets.some(t => t === 'kiloclaw' || t === 'all');
    const devVarsPath = path.join(repoRoot, 'kiloclaw/.dev.vars');
    if (kiloClawTargeted && fs.existsSync(devVarsPath)) {
      // FLY_ORG_SLUG is per-developer so it's not in .dev.vars.example; fall back to kilo-dev.
      const flyOrg = readEnvValue(devVarsPath, 'FLY_ORG_SLUG') ?? 'kilo-dev';

      const writeFlyToken = (token: string) => {
        const content = fs.readFileSync(devVarsPath, 'utf-8');
        const line = `FLY_API_TOKEN=${token}`;
        const updated = /^FLY_API_TOKEN=.*/m.test(content)
          ? content.replace(/^FLY_API_TOKEN=.*/m, line)
          : content + (content.endsWith('\n') ? '' : '\n') + line + '\n';
        fs.writeFileSync(devVarsPath, updated);
      };

      const createFlyToken = (): string | null => {
        try {
          return execSync(`fly tokens create org ${flyOrg}`, { encoding: 'utf-8' }).trim();
        } catch {
          console.warn('⚠ fly tokens create failed — run `fly auth login` first');
          return null;
        }
      };

      const validateFlyToken = (token: string): boolean => {
        try {
          const status = execSync(
            `curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer ${token}" "https://api.machines.dev/v1/apps?org_slug=${flyOrg}&limit=1"`,
            { encoding: 'utf-8' }
          ).trim();
          return status === '200';
        } catch {
          return false;
        }
      };

      let flyToken = readEnvValue(devVarsPath, 'FLY_API_TOKEN');

      // Create a token if missing or still set to the placeholder value.
      if (!flyToken || flyToken === 'fo1_...') {
        console.log(`Generating Fly API token for org '${flyOrg}'...`);
        flyToken = createFlyToken();
        if (flyToken) {
          writeFlyToken(flyToken);
          console.log(`Fly API token created for org '${flyOrg}'`);
        }
      } else {
        // Validate existing token; refresh if expired.
        if (!validateFlyToken(flyToken)) {
          console.log(`Fly API token invalid or expired — refreshing for org '${flyOrg}'...`);
          flyToken = createFlyToken();
          if (flyToken) {
            writeFlyToken(flyToken);
            console.log(`Fly API token refreshed for org '${flyOrg}'`);
          }
        } else {
          console.log(`Fly API token valid for org '${flyOrg}'`);
        }
      }
    }
  }

  if (!result.ok) {
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// Usage
// ---------------------------------------------------------------------------

function printUsage(): void {
  console.log(`
Usage:
  dev:start [targets...] [--persisted] [--anonymous]  Start services (default: core)
  dev:stop                              Stop all services
  dev:env [targets...]                  Sync env vars (.dev.vars + .env.development.local)
  dev:env --check                       Validate env vars (CI mode)
  dev:env -y                            Sync without confirmation

Flags:
  --persisted   Point all wrangler workers at the primary worktree's .wrangler/state
                dir so DO/KV state is shared across worktrees. Useful when switching
                branches mid-session. Do not use when running two worktrees at once.
  --anonymous   Use anonymous (quick) Cloudflare tunnels even if named tunnels are
                configured in dev-start.conf. Useful for testing tunnel URL capture.

Targets: app, app-builder, agents, all, or any service/group name
Multiple targets can be specified: dev:start kiloclaw agents`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const repoRoot = findRepoRoot();

  switch (command) {
    case 'up':
      await cmdUp(args.slice(1), repoRoot);
      break;
    case 'stop':
      await cmdStop(repoRoot);
      break;
    case 'env':
      await cmdEnv(args.slice(1), repoRoot);
      break;
    default:
      if (command) {
        console.error(`Unknown command: ${command}`);
      }
      printUsage();
      process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
