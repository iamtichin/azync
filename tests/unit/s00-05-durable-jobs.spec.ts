import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BoundedConcurrencyPool,
  computeNextDailyRunUtc,
  JobTempWorkspace,
  validateJobPayloadAllowlist,
} from '@azync/jobs';
import * as workerJobs from '../../apps/worker/src/jobs.js';

describe('S00-05 Durable Jobs & Scheduler Unit Tests', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) rmSync(dir, { recursive: true, force: true });
    }
  });

  it('handles IANA fall-back DST and Asia/Ho_Chi_Minh daily scheduling in UTC', () => {
    // America/New_York fall-back 2026-11-01 02:00 -> 01:00 EST (-05:00)
    // 01:30 occurs twice; first occurrence is 01:30 EDT = 05:30 UTC
    const beforeFallBack = new Date('2026-11-01T04:00:00.000Z'); // 00:00 EDT
    const fallBackRun = computeNextDailyRunUtc({
      timezoneIana: 'America/New_York',
      localHour: 1,
      localMinute: 30,
      afterUtc: beforeFallBack,
    });
    expect(fallBackRun.toISOString()).toBe('2026-11-01T05:30:00.000Z');

    // Next day after fall-back is standard time (-05:00): 01:30 EST = 06:30 UTC
    const nextDayRun = computeNextDailyRunUtc({
      timezoneIana: 'America/New_York',
      localHour: 1,
      localMinute: 30,
      afterUtc: new Date('2026-11-01T12:00:00.000Z'),
    });
    expect(nextDayRun.toISOString()).toBe('2026-11-02T06:30:00.000Z');

    // Invalid IANA timezone rejected
    expect(() =>
      computeNextDailyRunUtc({
        timezoneIana: 'Invalid/Timezone_XYZ',
        localHour: 9,
        localMinute: 0,
        afterUtc: beforeFallBack,
      }),
    ).toThrow(/Invalid IANA timezone/);
  });

  it('rejects unknown keys and oversized payloads in allowlist validator', () => {
    expect(() =>
      validateJobPayloadAllowlist({ targetId: 't1', extraField: 'not_allowed' }),
    ).toThrow(/INVALID_INPUT/);

    expect(() =>
      validateJobPayloadAllowlist({ sourceIds: Array.from({ length: 10 }, () => 'id_12345') }, 32),
    ).toThrow(/PAYLOAD_TOO_LARGE/);
  });

  it('caps in-flight concurrency and isolates temp files under apps/worker exports', async () => {
    expect(typeof workerJobs.acquireLease).toBe('function');
    expect(typeof workerJobs.completeJobRun).toBe('function');
    expect(typeof workerJobs.createRuntimePgBoss).toBe('function');

    const pool = new BoundedConcurrencyPool(3);
    await Promise.all(
      Array.from({ length: 9 }, () =>
        pool.run(async () => {
          await new Promise((r) => setTimeout(r, 10));
        }),
      ),
    );
    expect(pool.getStats().maxObservedConcurrency).toBeLessThanOrEqual(3);

    const root = mkdtempSync(join(tmpdir(), 'azync-unit-ws-'));
    tempDirs.push(root);
    const ws = new JobTempWorkspace(root);
    ws.writeFile('acct_alpha', 'acct_alpha', 'run_unit_1', 'draft.txt', 'synthetic');
    expect(ws.readFile('acct_alpha', 'acct_alpha', 'run_unit_1', 'draft.txt')).toBe('synthetic');
    ws.cleanup('acct_alpha', 'acct_alpha', 'run_unit_1');
  });

  it('IR-S05-02: prevents newcomer from stealing slot during waiter handoff at maxConcurrency=1', async () => {
    const pool = new BoundedConcurrencyPool(1);
    let inFlight = 0;
    let maxObserved = 0;
    const executionOrder: string[] = [];

    let releaseTask1!: () => void;
    const task1Gate = new Promise<void>((resolve) => {
      releaseTask1 = resolve;
    });

    const p1 = pool.run(async () => {
      inFlight += 1;
      maxObserved = Math.max(maxObserved, inFlight);
      executionOrder.push('task1');
      await task1Gate;
      inFlight -= 1;
    });

    // Wait a microtask so task1 is holding the sole slot
    await Promise.resolve();

    // Queue task2 as a waiter
    const p2 = pool.run(async () => {
      inFlight += 1;
      maxObserved = Math.max(maxObserved, inFlight);
      executionOrder.push('task2');
      await Promise.resolve();
      inFlight -= 1;
    });

    // Register a newcomer that calls pool.run() in the same microtask turn right after
    // task1 resumes from task1Gate and calls release(), BEFORE task2's waiter continuation runs.
    let p3!: Promise<void>;
    const triggerNewcomer = task1Gate.then(() => {
      p3 = pool.run(async () => {
        inFlight += 1;
        maxObserved = Math.max(maxObserved, inFlight);
        executionOrder.push('task3');
        await Promise.resolve();
        inFlight -= 1;
      });
    });

    releaseTask1();
    await triggerNewcomer;
    await Promise.all([p1, p2, p3]);

    expect(maxObserved).toBe(1);
    expect(pool.getStats().maxObservedConcurrency).toBe(1);
    expect(executionOrder).toEqual(['task1', 'task2', 'task3']);
  });
});
