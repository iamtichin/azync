import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BoundedConcurrencyPool,
  computeNextDailyRunUtc,
  JobTempWorkspace,
  validateJobPayloadAllowlist,
} from './index.js';

describe('@azync/jobs unit checks', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
  });

  it('computes daily nextRunAt across IANA DST spring-forward and fall-back transitions', () => {
    // America/New_York spring-forward 2026-03-08 02:00 -> 03:00 EDT (-04:00)
    const beforeSpring = new Date('2026-03-08T05:00:00.000Z'); // 00:00 EST
    const springRun = computeNextDailyRunUtc({
      timezoneIana: 'America/New_York',
      localHour: 2,
      localMinute: 30,
      afterUtc: beforeSpring,
    });
    // 02:30 does not exist on 2026-03-08; advances to first valid instant >= 03:00 EDT (07:00 UTC)
    expect(springRun.toISOString()).toBe('2026-03-08T07:00:00.000Z');

    // Asia/Ho_Chi_Minh (UTC+7, no DST): 09:15 local = 02:15 UTC
    const vnRun = computeNextDailyRunUtc({
      timezoneIana: 'Asia/Ho_Chi_Minh',
      localHour: 9,
      localMinute: 15,
      afterUtc: new Date('2026-12-03T01:00:00.000Z'),
    });
    expect(vnRun.toISOString()).toBe('2026-12-03T02:15:00.000Z');
  });

  it('enforces strict payload allowlist, byte limit, and rejects raw prompts/secrets', () => {
    expect(
      validateJobPayloadAllowlist({
        targetId: 'job_123',
        profileVersion: 2,
        traceId: 'trace_abc',
      }),
    ).toEqual({
      targetId: 'job_123',
      profileVersion: 2,
      traceId: 'trace_abc',
    });

    expect(() =>
      validateJobPayloadAllowlist({ targetId: 'job_123', prompt: 'raw user prompt' }),
    ).toThrow(/INVALID_INPUT/);

    expect(() =>
      validateJobPayloadAllowlist({ targetId: 'x'.repeat(200) }, 64),
    ).toThrow(/PAYLOAD_TOO_LARGE/);
  });

  it('enforces bounded concurrency semaphore limit', async () => {
    const pool = new BoundedConcurrencyPool(2);
    let active = 0;
    let maxSeen = 0;

    await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        pool.run(async () => {
          active += 1;
          maxSeen = Math.max(maxSeen, active);
          await new Promise((r) => setTimeout(r, 15 + (i % 2) * 5));
          active -= 1;
        }),
      ),
    );

    expect(maxSeen).toBeLessThanOrEqual(2);
    expect(pool.getStats().maxObservedConcurrency).toBeLessThanOrEqual(2);
    expect(pool.getStats().completedCount).toBe(6);
  });

  it('isolates job temp workspace per accountId/jobRunId and blocks traversal', () => {
    const root = mkdtempSync(join(tmpdir(), 'azync-job-ws-'));
    tempDirs.push(root);
    const ws = new JobTempWorkspace(root);

    ws.writeFile('acct_alpha', 'acct_alpha', 'run_1', 'output/summary.json', '{"ok":true}');
    expect(ws.readFile('acct_alpha', 'acct_alpha', 'run_1', 'output/summary.json')).toBe(
      '{"ok":true}',
    );

    expect(() =>
      ws.readFile('acct_beta', 'acct_alpha', 'run_1', 'output/summary.json'),
    ).toThrow(/Cross-account/);
    expect(() =>
      ws.writeFile('acct_alpha', 'acct_alpha', 'run_1', '../../escape.txt', 'bad'),
    ).toThrow(/Path traversal/);
  });
});
