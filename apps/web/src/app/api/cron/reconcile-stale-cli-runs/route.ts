import { NextResponse } from 'next/server';
import { reconcileStaleCliRuns } from '@/lib/kiloclaw/cli-runs';
import { sentryLogger } from '@/lib/utils.server';
import { CRON_SECRET } from '@/lib/config.server';

if (!CRON_SECRET) {
  throw new Error('CRON_SECRET is not configured in environment variables');
}

/** Rows older than this (in minutes) are reconciled against the controller. */
const STALE_AFTER_MINUTES = 30;

/**
 * Max rows reconciled per tick. Matches the batch size of
 * `deployment-threat-scan` (also external-call-per-row). Higher values drain
 * a historical backlog faster; lower values are gentler on the workers.
 */
const MAX_ROWS_PER_TICK = 25;

/**
 * Cron job endpoint to reconcile stale `kiloclaw_cli_runs` rows.
 *
 * Rows stay in `'running'` until a client polls `getKiloCliRunStatus` or calls
 * `cancelKiloCliRun`. If the user closes the page mid-run, nobody polls and the
 * row can remain `'running'` indefinitely. This cron finds rows older than
 * {@link STALE_AFTER_MINUTES} and reconciles each one against the controller
 * via the existing `getCliRunStatus` helper, which handles the evicted,
 * superseded, and terminal-state branches.
 *
 * Per-row failures are logged to Sentry by the helper. Recommended schedule:
 * every 15 minutes.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const expectedAuth = `Bearer ${CRON_SECRET}`;
  if (authHeader !== expectedAuth) {
    sentryLogger(
      'cron',
      'warning'
    )(
      'SECURITY: Invalid CRON job authorization attempt: ' +
        (authHeader ? 'Invalid authorization header' : 'Missing authorization header')
    );
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  console.log('[reconcile-stale-cli-runs] Starting reconciliation cron...');
  const startTime = Date.now();

  const { scanned, reconciled, errors } = await reconcileStaleCliRuns({
    staleAfterMinutes: STALE_AFTER_MINUTES,
    maxRows: MAX_ROWS_PER_TICK,
  });

  const duration = Date.now() - startTime;
  const summary = {
    duration: `${duration}ms`,
    scanned,
    reconciled,
    errors,
  };

  console.log('[reconcile-stale-cli-runs] Reconciliation completed:', summary);

  return NextResponse.json({
    success: true,
    summary,
    timestamp: new Date().toISOString(),
  });
}
