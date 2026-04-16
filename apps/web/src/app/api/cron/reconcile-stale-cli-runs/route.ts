import { NextResponse } from 'next/server';
import { captureException } from '@sentry/nextjs';
import { reconcileStaleCliRuns } from '@/lib/kiloclaw/cli-runs';
import { sentryLogger } from '@/lib/utils.server';
import { CRON_SECRET } from '@/lib/config.server';

if (!CRON_SECRET) {
  throw new Error('CRON_SECRET is not configured in environment variables');
}

const log = sentryLogger('kiloclaw:cron-reconcile-cli-runs', 'info');
const warn = sentryLogger('kiloclaw:cron-reconcile-cli-runs', 'warning');
const cronWarn = sentryLogger('cron', 'warning');

/** Rows older than this (in minutes) are reconciled against the controller. */
const STALE_AFTER_MINUTES = 30;

/** Max rows reconciled per tick — bounds fan-out to the worker fleet. */
const MAX_ROWS_PER_TICK = 50;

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
 * Recommended schedule: every 15 minutes.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const expectedAuth = `Bearer ${CRON_SECRET}`;
  if (authHeader !== expectedAuth) {
    cronWarn(
      'SECURITY: Invalid CRON job authorization attempt: ' +
        (authHeader ? 'Invalid authorization header' : 'Missing authorization header')
    );
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { scanned, reconciled, errors } = await reconcileStaleCliRuns({
      staleAfterMinutes: STALE_AFTER_MINUTES,
      maxRows: MAX_ROWS_PER_TICK,
    });

    if (reconciled > 0) {
      log(`Reconciled ${reconciled} stale CLI run(s) (scanned ${scanned})`, {
        scanned,
        reconciled,
        errors,
      });
    }

    if (errors > 0) {
      warn(`Encountered ${errors} error(s) while reconciling stale CLI runs`, {
        scanned,
        reconciled,
        errors,
      });
    }

    return NextResponse.json({
      success: true,
      scanned,
      reconciled,
      errors,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    captureException(error, {
      tags: { endpoint: 'cron/reconcile-stale-cli-runs' },
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to reconcile stale CLI runs',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
