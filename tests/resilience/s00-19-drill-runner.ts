import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { eq } from 'drizzle-orm';
import { expect } from 'vitest';
import {
  accountEncryptedPayloads,
  accounts,
  authAccounts,
  authSessions,
  authUsers,
  computePushClaimHash,
  createPoolFromUrl,
  createRuntimeDbConnection,
  cvArtifacts,
  cvDrafts,
  cvRevisions,
  deviceBindings,
  devicePushClaims,
  grantPgbossRuntimePrivileges,
  notificationDeliveries,
  notifications,
  provisionDatabaseRoles,
  scheduleDefinitions,
  scheduleOccurrences,
  usageEvents,
  usageReservations,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { LocalPrivateArtifactStorage } from '@azync/cv-renderer';
import {
  acquireLease,
  checkpointStep,
  completeJobRun,
  createRuntimePgBoss,
  DEFAULT_JOB_QUEUE,
  enqueueJobRun,
  evaluateDueSchedules,
  initializePgbossAsMigrator,
} from '@azync/jobs';
import { AeadKeyring, LocalSyntheticKmsAdapter, PgUsageLedgerRepository } from '@azync/security';
import {
  AccountDeletionService,
  assertAccountActiveAndNotDeleted,
  FakeProcessorDeletionSink,
  FileDeletionTombstoneJournal,
} from '../../apps/api/src/security/index.js';
import {
  NotificationDispatchWorker,
  type WorkerPushSendRequest,
  type WorkerPushTransportPort,
} from '../../apps/worker/src/notification/index.js';
import {
  createEncryptedBackupBundle,
  sha256Hex,
  verifyAndDecryptBackupBundle,
} from '../../infra/scripts/backup-crypto.mjs';
import {
  dumpPostgresInContainer,
  dumpRolesInContainer,
  restorePostgresInContainer,
  verifyRestoredRolesAndRls,
} from '../../infra/scripts/backup-pg.mjs';
import {
  assertWorkerRecoveryGatePassed,
  initPendingRecoveryGate,
  markVerifiedRecoveryGate,
  reconcileRevokedSessions,
} from '../../infra/scripts/backup-recovery-gate.mjs';
import { SyntheticOffHostObjectStore } from '../../infra/scripts/backup-store.mjs';
import { ControlledClock } from '../support/clock.js';
import {
  PINNED_POSTGRES_IMAGE,
  startIsolatedPostgres,
  type IsolatedPostgresHarness,
} from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

export async function runS0019LostHostBackupRecoveryDrill(): Promise<void> {
  const tempDirs: string[] = [];
  let sourceHarness: IsolatedPostgresHarness | undefined;
  let sourceApiConn: DbConnection | undefined;
  let sourceBoss: ReturnType<typeof createRuntimePgBoss> | undefined;
  let targetContainer: StartedPostgreSqlContainer | undefined;
  let restoredApiConn: DbConnection | undefined;
  let restoredWorkerConn: DbConnection | undefined;

  const workRoot = mkdtempSync(path.join(tmpdir(), 'azync-s0019-drill-'));
  tempDirs.push(workRoot);

  try {
    const clock = new ControlledClock('2026-12-14T00:00:00.000Z');
    const offHostStoreDir = path.join(workRoot, 'offhost-object-store');
    const sourceStorageDir = path.join(workRoot, 'source-artifacts');
    const restoredStorageDir = path.join(workRoot, 'restored-artifacts');
    const offHostTombstonePath = path.join(workRoot, 'offhost-tombstones.ndjson');
    const gateFilePath = path.join(workRoot, 'recovery-gate.json');

    const store = new SyntheticOffHostObjectStore(offHostStoreDir);
    expect(store.paidProviderCalls).toBe(0);

    // 1. Start isolated source PostgreSQL 18.7 container
    sourceHarness = await startIsolatedPostgres();
    await initializePgbossAsMigrator(sourceHarness.urls.migrator, {
      queues: [{ name: DEFAULT_JOB_QUEUE }],
    });
    sourceApiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: sourceHarness.urls.apiRuntime },
      'api_runtime',
    );
    sourceBoss = createRuntimePgBoss(sourceHarness.urls.apiRuntime);
    await sourceBoss.start();

    await seedSyntheticAccounts(sourceApiConn.db, clock);

    // 2. Setup KMS + wrapped AEAD keyring (v1 old key + v2 active key)
    const kekSecret = randomBytes(32);
    const dekV1 = randomBytes(32);
    const dekV2 = randomBytes(32);
    const kms = new LocalSyntheticKmsAdapter({
      activeKekId: 'kek-syn-2026-12',
      keks: { 'kek-syn-2026-12': kekSecret },
    });
    const wrappedV1 = await kms.wrapDek({ keyVersion: 'v1', plaintextDek: dekV1 });
    const wrappedV2 = await kms.wrapDek({ keyVersion: 'v2', plaintextDek: dekV2 });
    const wrappedKeyringConfig = {
      activeKeyVersion: 'v2',
      wrappedKeys: { v1: wrappedV1, v2: wrappedV2 },
    };

    const sourceKeyringV1 = new AeadKeyring({ activeKeyVersion: 'v1', keys: { v1: dekV1 } });
    const oldSecretPlaintext = 'Synthetic legacy CV note encrypted under v1';
    const oldSecretSha256 = sha256Hex(Buffer.from(oldSecretPlaintext, 'utf8'));
    const encryptedV1Envelope = sourceKeyringV1.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'legacy_note',
      plaintext: oldSecretPlaintext,
    });

    await withAccountRls(sourceApiConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(accountEncryptedPayloads).values({
        id: 'enc-payload-v1',
        accountId: 'acct_alpha',
        fieldName: 'legacy_note',
        keyVersion: 'v1',
        envelope: encryptedV1Envelope,
        createdAt: clock.now(),
        updatedAt: clock.now(),
      });
    });

    // 3. Create synthetic CV artifact + storage file for acct_alpha
    const pdfBytes = Buffer.from('%PDF-1.4\n%synthetic-azync-backup-artifact\n%%EOF\n', 'utf8');
    const pdfSha256 = sha256Hex(pdfBytes);
    const artifactKey = 'acct_alpha/rev-1/cv.pdf';
    mkdirSync(path.dirname(path.join(sourceStorageDir, artifactKey)), { recursive: true });
    writeFileSync(path.join(sourceStorageDir, artifactKey), pdfBytes);

    await withAccountRls(sourceApiConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(cvDrafts).values({
        id: 'draft-s19-1',
        accountId: 'acct_alpha',
        templateId: 'modern-vi',
        templateVersion: '1.0.0',
        title: 'Synthetic CV 1',
        profileData: { role: 'Backend Engineer' },
        revisionCounter: 1,
        createdAt: clock.now(),
        updatedAt: clock.now(),
      });
      await tx.insert(cvRevisions).values({
        id: 'rev-s19-1',
        draftId: 'draft-s19-1',
        accountId: 'acct_alpha',
        revisionNumber: 1,
        templateId: 'modern-vi',
        templateVersion: '1.0.0',
        snapshotData: { name: 'Synthetic User' },
        snapshotChecksum: pdfSha256,
        createdAt: clock.now(),
      });
      await tx.insert(cvArtifacts).values({
        id: 'art-s19-1',
        accountId: 'acct_alpha',
        revisionId: 'rev-s19-1',
        idempotencyKey: 'idem-art-s19-1',
        templateId: 'modern-vi',
        templateVersion: '1.0.0',
        revisionNumber: 1,
        snapshotChecksum: pdfSha256,
        pdfChecksum: pdfSha256,
        byteSize: pdfBytes.byteLength,
        pageCount: 1,
        storageKey: artifactKey,
        status: 'ready',
        createdAt: clock.now(),
        updatedAt: clock.now(),
      });
    });

    // 4. Seed Better Auth users & sessions:
    //    - sess-active-1: active at RPO and remains active
    //    - sess-revoked-post-rpo: active at RPO (expiresAt > now) inside db.dump, then revoked post-RPO!
    //    - sess-deleted-2: belongs to acct_beta (deleted)
    const now = clock.now();
    const futureExpiry = new Date(now.getTime() + 3600_000);
    await sourceApiConn.db.insert(authUsers).values([
      {
        id: 'auth-u-1',
        name: 'Synthetic User 1',
        email: 'syn1@example.invalid',
        emailVerified: true,
        accountId: 'acct_alpha',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'auth-u-2',
        name: 'Synthetic User 2',
        email: 'syn2@example.invalid',
        emailVerified: true,
        accountId: 'acct_beta',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await sourceApiConn.db.insert(authAccounts).values([
      {
        id: 'auth-a-1',
        accountId: 'acct_alpha',
        providerId: 'credential',
        userId: 'auth-u-1',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'auth-a-2',
        accountId: 'acct_beta',
        providerId: 'credential',
        userId: 'auth-u-2',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await sourceApiConn.db.insert(authSessions).values([
      {
        id: 'sess-active-1',
        token: 'tok-active-1',
        userId: 'auth-u-1',
        expiresAt: futureExpiry,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'sess-revoked-post-rpo',
        token: 'tok-revoked-post-rpo',
        userId: 'auth-u-1',
        expiresAt: futureExpiry,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'sess-deleted-2',
        token: 'tok-deleted-2',
        userId: 'auth-u-2',
        expiresAt: futureExpiry,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // 5. Seed pending pg-boss job, due schedule_definition, PgUsageLedgerRepository reservation,
    //    and active device_bindings + device_push_claims + pending notification_deliveries
    const pendingJobId = randomUUID();
    await enqueueJobRun(sourceApiConn.db, sourceBoss, {
      id: pendingJobId,
      accountId: 'acct_alpha',
      runType: 'cv.render',
      idempotencyKey: 'idem-job-s19-1',
      payload: { templateId: 'modern-vi' },
      now,
    });

    const sourceUsageRepo = new PgUsageLedgerRepository(sourceApiConn.db);
    const sourceReservation = await sourceUsageRepo.reserveUsage({
      accountId: 'acct_alpha',
      idempotencyKey: 'idem-res-s19-1',
      operation: 'cv.render',
      requestedUnits: 100,
      quotaLimit: 1000,
      pricingVersion: 'v1',
      payloadHash: sha256Hex(Buffer.from('res-s19-1', 'utf8')),
      now,
    });

    const pushToken = 'syn-fcm-token-s19-alpha';
    const installationId = 'syn-install-s19-alpha';
    await withAccountRls(sourceApiConn.db, 'acct_alpha', async (tx) => {
      await tx.insert(scheduleDefinitions).values({
        id: 'sched-s19-1',
        accountId: 'acct_alpha',
        name: 'daily-synthetic-digest',
        timezoneIana: 'Asia/Ho_Chi_Minh',
        localHour: 7,
        localMinute: 0,
        status: 'active',
        nextRunAt: new Date(now.getTime() - 60_000),
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(deviceBindings).values({
        id: 'bind-s19-1',
        accountId: 'acct_alpha',
        deviceId: 'dev-s19-1',
        installationId,
        pushToken,
        platform: 'android_synthetic',
        status: 'active',
        accountEpoch: 1,
        osPermissionGranted: true,
        pushConsentEnabled: true,
        lastSeenAt: now,
        createdAt: now,
        updatedAt: now,
      });
      await tx.insert(devicePushClaims).values([
        {
          claimHash: computePushClaimHash('token', pushToken),
          ownerAccountId: 'acct_alpha',
          ownerBindingId: 'bind-s19-1',
          updatedAt: now,
        },
        {
          claimHash: computePushClaimHash('fid', installationId),
          ownerAccountId: 'acct_alpha',
          ownerBindingId: 'bind-s19-1',
          updatedAt: now,
        },
      ]);
      await tx.insert(notifications).values({
        id: 'notif-s19-1',
        accountId: 'acct_alpha',
        dedupKey: 'dedup-notif-s19-1',
        eventType: 'document_ready',
        targetRoute: '/documents/preview/draft-s19-1',
        revision: 1,
        createdAt: now,
      });
      await tx.insert(notificationDeliveries).values({
        id: 'deliv-s19-1',
        accountId: 'acct_alpha',
        notificationId: 'notif-s19-1',
        bindingId: 'bind-s19-1',
        dedupKey: 'dedup-deliv-s19-1',
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });
    });

    // 6. Record off-host deletion tombstone for acct_beta
    const sourceTombstoneJournal = new FileDeletionTombstoneJournal(offHostTombstonePath);
    await sourceTombstoneJournal.append({
      accountId: 'acct_beta',
      accountEpoch: 1,
      status: 'completed',
      reason: 'user_requested',
      requestedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });

    // 7. Capture encrypted off-host backup
    const backupCaptureStartMs = Date.now();
    const rpoTimestamp = new Date().toISOString();
    const backupKey = randomBytes(32);
    const backupId = 'azync-s19-drill-001';

    const pgDumpBuf = dumpPostgresInContainer({
      containerId: sourceHarness.container.getId(),
      username: 'azync_bootstrap',
      database: sourceHarness.database,
    });
    const rolesSql = dumpRolesInContainer({
      containerId: sourceHarness.container.getId(),
      username: 'azync_bootstrap',
    });

    const signedManifest = createEncryptedBackupBundle({
      backupId,
      rpoTimestamp,
      keyVersion: 'bk-2026-12-v1',
      backupKey,
      entries: [
        { name: 'db.dump', kind: 'pg_dump', data: pgDumpBuf },
        { name: 'roles.sql', kind: 'roles_snapshot', data: rolesSql },
        {
          name: 'config.json',
          kind: 'config_snapshot',
          data: JSON.stringify({ postgresImage: PINNED_POSTGRES_IMAGE, tlsMode: 'internal' }),
        },
        {
          name: 'wrapped-keyring.json',
          kind: 'wrapped_keyring',
          data: JSON.stringify(wrappedKeyringConfig),
        },
        {
          name: `artifacts/${artifactKey}`,
          kind: 'cv_artifact',
          data: readFileSync(path.join(sourceStorageDir, artifactKey)),
        },
        {
          name: 'deletion-tombstones.ndjson',
          kind: 'deletion_tombstones',
          data: readFileSync(offHostTombstonePath, 'utf8'),
        },
      ],
    });

    store.putImmutableObject(
      `backups/${backupId}/signed-manifest.json`,
      JSON.stringify(signedManifest),
    );
    const backupCaptureEndMs = Date.now();

    // Simulate post-RPO session revocation recorded off-host AFTER backup capture
    const postRpoRevokedSessions = [
      {
        v: 1,
        sessionId: 'sess-revoked-post-rpo',
        userId: 'auth-u-1',
        revokedAt: new Date(backupCaptureEndMs + 100).toISOString(),
        reason: 'incident_containment_logout',
      },
    ];

    // 8. Simulate LOST HOST: stop & destroy source PostgreSQL container and source artifact storage
    await sourceBoss.stop();
    sourceBoss = undefined;
    await sourceApiConn.close();
    sourceApiConn = undefined;
    await sourceHarness.stop();
    sourceHarness = undefined;
    rmSync(sourceStorageDir, { recursive: true, force: true });
    expect(existsSync(sourceStorageDir)).toBe(false);

    // 9. Restore into brand-new isolated postgres:18.7 container (workers DISABLED)
    const restoreStartMs = Date.now();
    initPendingRecoveryGate(gateFilePath, { backupId, rpoTimestamp });
    expect(() => assertWorkerRecoveryGatePassed(gateFilePath)).toThrow(/PENDING/);

    const fetchedObj = store.getVerifiedObject(`backups/${backupId}/signed-manifest.json`);
    const decrypted = verifyAndDecryptBackupBundle({
      signedManifest: JSON.parse(fetchedObj.data.toString('utf8')),
      backupKey,
      expectedBackupId: backupId,
    });

    targetContainer = await new PostgreSqlContainer(PINNED_POSTGRES_IMAGE)
      .withDatabase('azync_restored')
      .withUsername('azync_bootstrap')
      .withPassword('syn_restored_boot_pw')
      .start();

    const targetHost = targetContainer.getHost();
    const targetPort = targetContainer.getPort();
    const targetDb = targetContainer.getDatabase();
    const targetBootstrapUrl = targetContainer.getConnectionUri();
    const targetCreds = {
      migratorPassword: 'syn_restored_migrator_pw',
      apiRuntimePassword: 'syn_restored_api_pw',
      workerRuntimePassword: 'syn_restored_worker_pw',
    };

    const targetBootPool = createPoolFromUrl(targetBootstrapUrl, 2);
    try {
      await provisionDatabaseRoles(targetBootPool, targetCreds);
    } finally {
      await targetBootPool.end();
    }

    const targetMigratorUrl = `postgres://migrator:${targetCreds.migratorPassword}@${targetHost}:${targetPort}/${targetDb}`;
    const targetApiUrl = `postgres://api_runtime:${targetCreds.apiRuntimePassword}@${targetHost}:${targetPort}/${targetDb}`;
    const targetWorkerUrl = `postgres://worker_runtime:${targetCreds.workerRuntimePassword}@${targetHost}:${targetPort}/${targetDb}`;

    const dumpEntry = decrypted.entries.get('db.dump');
    expect(dumpEntry).toBeDefined();
    restorePostgresInContainer({
      containerId: targetContainer.getId(),
      username: 'migrator',
      database: targetDb,
      dumpBuffer: dumpEntry!.data,
      role: 'migrator',
    });

    const targetMigratorPool = createPoolFromUrl(targetMigratorUrl, 2);
    let rolesAndRlsCheck;
    try {
      await grantPgbossRuntimePrivileges(targetMigratorPool, 'pgboss');
      rolesAndRlsCheck = await verifyRestoredRolesAndRls(targetMigratorPool);
    } finally {
      await targetMigratorPool.end();
    }
    expect(rolesAndRlsCheck.verifiedRoles).toEqual(['api_runtime', 'migrator', 'worker_runtime']);
    expect(rolesAndRlsCheck.verifiedRlsTables).toBeGreaterThanOrEqual(21);

    // 10. Restore wrapped AEAD keyring & verify old v1 data decrypts cleanly + unscoped RLS returns 0 rows
    const keyringEntry = decrypted.entries.get('wrapped-keyring.json');
    const restoredKeyringJson = JSON.parse(keyringEntry!.data.toString('utf8'));
    const restoredKeyring = await AeadKeyring.fromWrappedKeys(kms, restoredKeyringJson);

    restoredApiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: targetApiUrl },
      'api_runtime',
    );
    restoredWorkerConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', WORKER_DATABASE_URL: targetWorkerUrl },
      'worker_runtime',
    );

    const unscopedPayloads = await restoredApiConn.db.select().from(accountEncryptedPayloads);
    expect(unscopedPayloads).toHaveLength(0);

    const restoredPayloads = await withAccountRls(restoredApiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(accountEncryptedPayloads),
    );
    expect(restoredPayloads).toHaveLength(1);
    const decryptedLegacyNote = restoredKeyring.decryptField({
      accountId: 'acct_alpha',
      fieldName: 'legacy_note',
      envelope: restoredPayloads[0]!.envelope,
    });
    expect(decryptedLegacyNote).toBe(oldSecretPlaintext);
    expect(sha256Hex(Buffer.from(decryptedLegacyNote, 'utf8'))).toBe(oldSecretSha256);

    // 11. Restore CV artifact to isolated restored storage root
    const artifactEntry = decrypted.entries.get(`artifacts/${artifactKey}`);
    const restoredArtifactPath = path.join(restoredStorageDir, artifactKey);
    mkdirSync(path.dirname(restoredArtifactPath), { recursive: true });
    writeFileSync(restoredArtifactPath, artifactEntry!.data);
    expect(sha256Hex(readFileSync(restoredArtifactPath))).toBe(pdfSha256);

    // 12. Reconcile deletion tombstones AND post-RPO revoked sessions
    const restoredStorage = new LocalPrivateArtifactStorage(restoredStorageDir);
    const restoredTombstonesPath = path.join(workRoot, 'restored-tombstones.ndjson');
    writeFileSync(
      restoredTombstonesPath,
      decrypted.entries.get('deletion-tombstones.ndjson')!.data,
    );
    const deletionService = new AccountDeletionService(
      restoredApiConn.db,
      restoredStorage,
      new FakeProcessorDeletionSink(),
      new FileDeletionTombstoneJournal(restoredTombstonesPath),
    );
    const reconcileReport = await deletionService.reconcileFromTombstoneJournal({
      now: new Date(),
    });
    expect(reconcileReport.failed).toBe(0);
    expect(reconcileReport.repurgedAccounts).toBe(1);

    await expect(
      assertAccountActiveAndNotDeleted(restoredApiConn.db, 'acct_beta'),
    ).rejects.toThrow(/deleted/i);

    const deletedUserSessions = await restoredApiConn.db
      .select()
      .from(authSessions)
      .where(eq(authSessions.userId, 'auth-u-2'));
    expect(deletedUserSessions).toHaveLength(0);

    // Prove post-RPO revoked session resurrected from db.dump, then reconcileRevokedSessions purges it
    const resurrectedBeforeReconcile = await restoredApiConn.db
      .select()
      .from(authSessions)
      .where(eq(authSessions.id, 'sess-revoked-post-rpo'));
    expect(resurrectedBeforeReconcile).toHaveLength(1);

    const sessionReconcile = await reconcileRevokedSessions(
      restoredApiConn.pool,
      postRpoRevokedSessions,
    );
    expect(sessionReconcile.deletedCount).toBe(1);
    expect(sessionReconcile.remainingCount).toBe(0);

    const revokedPostReconcile = await restoredApiConn.db
      .select()
      .from(authSessions)
      .where(eq(authSessions.id, 'sess-revoked-post-rpo'));
    expect(revokedPostReconcile).toHaveLength(0);

    // Active session remains intact
    const activeSessions = await restoredApiConn.db
      .select()
      .from(authSessions)
      .where(eq(authSessions.id, 'sess-active-1'));
    expect(activeSessions).toHaveLength(1);

    // Worker still blocked until gate is marked VERIFIED
    expect(() => assertWorkerRecoveryGatePassed(gateFilePath)).toThrow(/PENDING/);

    // 13. Mark recovery gate VERIFIED & execute real worker recovery with 0 duplicate canonical effects
    markVerifiedRecoveryGate(gateFilePath, {
      backupId,
      rpoTimestamp,
      checks: {
        manifest_and_checksums: true,
        roles_and_force_rls: true,
        aead_keyring_unwrap: true,
        deletion_tombstone_reconcile: true,
        revoked_sessions_intact: true,
      },
    });
    const verifiedGate = assertWorkerRecoveryGatePassed(gateFilePath);
    expect(verifiedGate.status).toBe('VERIFIED');

    const restoredBoss = createRuntimePgBoss(targetWorkerUrl, {
      supervise: false,
      schedule: false,
    });
    await restoredBoss.start();

    let processedJobs = 0;
    try {
      const fetched = await restoredBoss.fetch<{ jobRunId: string }>(DEFAULT_JOB_QUEUE, {
        batchSize: 5,
      });
      for (const job of fetched) {
        const leased = await acquireLease(restoredWorkerConn.db, {
          accountId: 'acct_alpha',
          jobRunId: job.data.jobRunId,
          leaseOwner: 'worker-restored-1',
          leaseDurationMs: 30_000,
        });
        await checkpointStep(restoredWorkerConn.db, {
          accountId: 'acct_alpha',
          jobRunId: leased.id,
          leaseToken: leased.leaseToken!,
          expectedVersion: leased.version,
          stepKey: 'render_pdf',
          attempt: leased.attemptCount,
          status: 'succeeded',
        });
        const completed = await completeJobRun(restoredWorkerConn.db, {
          accountId: 'acct_alpha',
          jobRunId: leased.id,
          leaseToken: leased.leaseToken!,
          expectedVersion: leased.version,
          status: 'succeeded',
          resultSummary: { restored: true },
        });
        expect(completed.status).toBe('succeeded');

        // Duplicate acquireLease on terminal job must fail closed with TASK_TERMINAL
        await expect(
          acquireLease(restoredWorkerConn.db, {
            accountId: 'acct_alpha',
            jobRunId: leased.id,
            leaseOwner: 'worker-restored-2',
            leaseDurationMs: 30_000,
          }),
        ).rejects.toThrow(/terminal/i);

        processedJobs += 1;
        await restoredBoss.complete(DEFAULT_JOB_QUEUE, job.id, { restored: true });
      }
      const secondFetch = await restoredBoss.fetch(DEFAULT_JOB_QUEUE, { batchSize: 5 });
      expect(secondFetch).toHaveLength(0);

      // Evaluate due schedules twice -> must produce exactly 1 occurrence (0 duplicates)
      const evalTime = new Date(now.getTime() + 1000);
      const eval1 = await evaluateDueSchedules(restoredWorkerConn.db, restoredBoss, { now: evalTime });
      const eval2 = await evaluateDueSchedules(restoredWorkerConn.db, restoredBoss, { now: evalTime });
      expect(eval1).toHaveLength(1);
      expect(eval2).toHaveLength(0);
    } finally {
      await restoredBoss.stop({ graceful: true, timeout: 5000 });
    }
    expect(processedJobs).toBe(1);

    const occurrences = await withAccountRls(restoredWorkerConn.db, 'acct_alpha', (tx) =>
      tx.select().from(scheduleOccurrences),
    );
    expect(occurrences).toHaveLength(1);

    // Retry reserveUsage + reconcileUsage twice -> 1 usage_events row, status === 'reconciled'
    const restoredUsageRepo = new PgUsageLedgerRepository(restoredWorkerConn.db);
    const retryReserve = await restoredUsageRepo.reserveUsage({
      accountId: 'acct_alpha',
      idempotencyKey: 'idem-res-s19-1',
      operation: 'cv.render',
      requestedUnits: 100,
      quotaLimit: 1000,
      pricingVersion: 'v1',
      payloadHash: sha256Hex(Buffer.from('res-s19-1', 'utf8')),
    });
    expect(retryReserve.id).toBe(sourceReservation.id);

    const reconcile1 = await restoredUsageRepo.reconcileUsage({
      accountId: 'acct_alpha',
      reservationId: sourceReservation.id,
      idempotencyKey: 'idem-reconcile-s19-1',
      provider: 'synthetic',
      model: 'synthetic-local',
      inputTokens: 40,
      outputTokens: 40,
      totalUnits: 80,
      pricingVersion: 'v1',
    });
    const reconcile2 = await restoredUsageRepo.reconcileUsage({
      accountId: 'acct_alpha',
      reservationId: sourceReservation.id,
      idempotencyKey: 'idem-reconcile-s19-1',
      provider: 'synthetic',
      model: 'synthetic-local',
      inputTokens: 40,
      outputTokens: 40,
      totalUnits: 80,
      pricingVersion: 'v1',
    });
    expect(reconcile2.id).toBe(reconcile1.id);

    const reservations = await withAccountRls(restoredWorkerConn.db, 'acct_alpha', (tx) =>
      tx.select().from(usageReservations),
    );
    expect(reservations).toHaveLength(1);
    expect(reservations[0]!.status).toBe('reconciled');
    const events = await withAccountRls(restoredWorkerConn.db, 'acct_alpha', (tx) =>
      tx.select().from(usageEvents),
    );
    expect(events).toHaveLength(1);

    // NotificationDispatchWorker sweep twice -> 1 send, delivered_to_provider, 0 duplicates
    const sentPushRequests: WorkerPushSendRequest[] = [];
    const capturingTransport: WorkerPushTransportPort = {
      async send(req) {
        sentPushRequests.push(req);
        return { acceptedByProvider: true, providerMessageId: 'msg-syn-s19-1' };
      },
    };
    const notifWorker = new NotificationDispatchWorker(restoredWorkerConn.db, capturingTransport);
    const sweep1 = await notifWorker.sweepAccountOutbox('acct_alpha', new Date());
    const sweep2 = await notifWorker.sweepAccountOutbox('acct_alpha', new Date());
    expect(sweep1).toHaveLength(1);
    expect(sweep1[0]!.outcome).toBe('delivered_to_provider');
    expect(sweep2).toHaveLength(0);
    expect(sentPushRequests).toHaveLength(1);

    const deliveries = await withAccountRls(restoredWorkerConn.db, 'acct_alpha', (tx) =>
      tx.select().from(notificationDeliveries),
    );
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0]!.status).toBe('delivered_to_provider');

    // Verify deleted account acct_beta has 0 artifacts
    const deletedArtifacts = await withAccountRls(restoredApiConn.db, 'acct_beta', (tx) =>
      tx.select().from(cvArtifacts),
    );
    expect(deletedArtifacts).toHaveLength(0);
    const deletedAccountRow = await restoredApiConn.db
      .select()
      .from(accounts)
      .where(eq(accounts.id, 'acct_beta'));
    expect(deletedAccountRow[0]?.status).toBe('deleted');

    // Measure synthetic RPO and RTO vs 24h (86400s) RPO / <4h (14400s) RTO targets
    const restoreEndMs = Date.now();
    const rpoSeconds = Math.max(0, (backupCaptureEndMs - backupCaptureStartMs) / 1000);
    const rtoSeconds = Math.max(0, (restoreEndMs - restoreStartMs) / 1000);
    expect(rpoSeconds).toBeLessThanOrEqual(86_400);
    expect(rtoSeconds).toBeLessThan(14_400);

    console.info(
      JSON.stringify({
        event: 's00_19_synthetic_drill_metrics',
        backupId,
        rpoTimestamp,
        rpoSeconds: Number(rpoSeconds.toFixed(3)),
        rtoSeconds: Number(rtoSeconds.toFixed(3)),
        verifiedRoles: rolesAndRlsCheck.verifiedRoles.length,
        verifiedRlsTables: rolesAndRlsCheck.verifiedRlsTables,
        repurgedAccounts: reconcileReport.repurgedAccounts,
        revokedSessionsPurged: sessionReconcile.deletedCount,
        processedJobs,
        scheduleOccurrences: occurrences.length,
        usageReservations: reservations.length,
        usageEvents: events.length,
        notificationDeliveries: deliveries.length,
        pushSends: sentPushRequests.length,
        paidProviderCalls: 0,
      }),
    );
  } finally {
    await sourceBoss?.stop().catch(() => {});
    await sourceApiConn?.close().catch(() => {});
    await restoredWorkerConn?.close().catch(() => {});
    await restoredApiConn?.close().catch(() => {});
    await sourceHarness?.stop().catch(() => {});
    await targetContainer?.stop().catch(() => {});
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  }
}
