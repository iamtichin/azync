import { describe, it } from 'vitest';
import { runS0019LostHostBackupRecoveryDrill } from './s00-19-drill-runner.js';

describe('S00-19 Lost-host backup, encrypted restore, reconciliation, and zero-duplicate worker recovery (P08.16, P09.9, P09.11)', () => {
  it(
    'captures encrypted off-host backup, destroys source host, restores into isolated postgres:18.7, reconciles deletions/sessions, and recovers worker with 0 duplicates',
    runS0019LostHostBackupRecoveryDrill,
    180_000,
  );
});
