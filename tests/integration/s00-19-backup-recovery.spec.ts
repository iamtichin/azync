import { describe, it } from 'vitest';
import { runS0019LostHostBackupRecoveryDrill } from '../resilience/s00-19-drill-runner.js';

describe('S00-19 Integration: Lost-host backup restore and zero-duplicate worker recovery (P08.16, P09.9, P09.11)', () => {
  it(
    'restores encrypted backup into isolated postgres:18.7, reconciles deletions/post-RPO sessions, and recovers worker with 0 duplicates',
    runS0019LostHostBackupRecoveryDrill,
    180_000,
  );
});
