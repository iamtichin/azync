# S00-19 Self-Review (`SELF_REVIEW` — Ponytail Full)

## Scope & Ownership Check
- Edited/created ONLY within S00-19 ownership:
  - `infra/backup/RUNBOOK.md`
  - `infra/scripts/backup-crypto.mjs`, `infra/scripts/backup-store.mjs`, `infra/scripts/backup-recovery-gate.mjs`, `infra/scripts/backup-pg.mjs`
  - `tests/unit/s00-19-backup-crypto.spec.ts`
  - `tests/security/s00-19-backup-boundaries.spec.ts`
  - `tests/resilience/s00-19-backup-recovery.spec.ts`
  - `poc-results/S00-19/*`
- `0` new external npm packages; `0` edits to `package.json`, `pnpm-lock.yaml`, `apps/**`, `packages/**`.
- `paidProviderCalls: 0`, synthetic data only, zero secrets committed.

## Ponytail Review Priority Audit
1. **Correctness:** `pg_dump -Fc` + `pg_restore --clean --if-exists --no-owner --role=migrator --exit-on-error` preserves `migrator` ownership, `pg_class.relrowsecurity`, `pg_class.relforcerowsecurity`, and `pgboss` schema. Reused `AccountDeletionService.reconcileFromTombstoneJournal`, `AeadKeyring.fromWrappedKeys`, `evaluateDueSchedules`, and `provisionDatabaseRoles` without duplicating repo logic.
2. **Safety:** All negative boundary checks fail closed (`FORBIDDEN` / `VALIDATION_FAILED`): wrong decryption key, tampered ciphertext, tampered auth tag, corrupted SHA-256 checksum, unverified manifest, revoked KEK, path traversal in `SyntheticOffHostObjectStore`, and `assertWorkerRecoveryGatePassed()` blocking worker startup while any recovery check is missing/false.
3. **Scale & Cleanup:** Testcontainers `postgres:18.7` instances and temp directories are cleaned up in `afterAll`; `docker ps -a` verified zero leftover `postgres` containers.
4. **Tests:** Unit (3/3), Security (4/4), and Resilience lost-host drill (1/1) all pass post-edit, plus ESLint and `tsc -p tests/tsconfig.json --noEmit`.

## Remaining Risks / Limitations
- Production `pgBackRest` WAL archiving / PITR and real off-host S3-compatible object lock remain `REL-01` release-gate items requiring production credentials and staging/prod host access.
