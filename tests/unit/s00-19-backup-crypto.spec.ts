import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BACKUP_FORMAT_VERSION,
  createEncryptedBackupBundle,
  sha256Hex,
  verifyAndDecryptBackupBundle,
} from '../../infra/scripts/backup-crypto.mjs';
import {
  assertWorkerRecoveryGatePassed,
  initPendingRecoveryGate,
  markFailedRecoveryGate,
  markVerifiedRecoveryGate,
} from '../../infra/scripts/backup-recovery-gate.mjs';
import { SyntheticOffHostObjectStore } from '../../infra/scripts/backup-store.mjs';

describe('S00-19 Backup encryption, synthetic off-host store, and recovery gate unit checks', () => {
  const tempDirs: string[] = [];

  function makeTempDir(prefix: string): string {
    const dir = mkdtempSync(path.join(tmpdir(), prefix));
    tempDirs.push(dir);
    return dir;
  }

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('encrypts, compresses, and verifies a multi-entry backup bundle with AES-256-GCM and SHA-256', () => {
    const backupKey = randomBytes(32);
    const rpoTimestamp = '2026-12-14T00:00:00.000Z';
    const pgDumpSample = Buffer.from('PGDMP-synthetic-custom-dump-payload-0001', 'utf8');
    const rolesSample = 'CREATE ROLE migrator NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;\n';
    const keyringSample = JSON.stringify({ activeKeyVersion: 'v2', wrappedKeys: { v1: {}, v2: {} } });

    const signedManifest = createEncryptedBackupBundle({
      backupId: 'syn-backup-20261214-01',
      rpoTimestamp,
      keyVersion: 'bk-v1',
      backupKey,
      entries: [
        { name: 'db.dump', kind: 'pg_dump', data: pgDumpSample },
        { name: 'roles.sql', kind: 'roles_snapshot', data: rolesSample },
        { name: 'keyring.json', kind: 'wrapped_keyring', data: keyringSample },
      ],
    });

    expect(signedManifest.formatVersion).toBe(BACKUP_FORMAT_VERSION);
    expect(signedManifest.alg).toBe('aes-256-gcm');
    expect(signedManifest.keyVersion).toBe('bk-v1');

    const decrypted = verifyAndDecryptBackupBundle({
      signedManifest,
      backupKey,
      expectedBackupId: 'syn-backup-20261214-01',
    });

    expect(decrypted.manifest.paidProviderCalls).toBe(0);
    expect(decrypted.manifest.rpoTimestamp).toBe(rpoTimestamp);
    expect(decrypted.manifest.entryCount).toBe(3);
    expect(decrypted.entries.get('db.dump')?.data.equals(pgDumpSample)).toBe(true);
    expect(decrypted.entries.get('db.dump')?.sha256).toBe(sha256Hex(pgDumpSample));
    expect(decrypted.entries.get('roles.sql')?.data.toString('utf8')).toBe(rolesSample);
    expect(decrypted.entries.get('keyring.json')?.data.toString('utf8')).toBe(keyringSample);
  });

  it('stores immutable objects in SyntheticOffHostObjectStore with zero paidProviderCalls and verifies SHA-256', () => {
    const storeDir = makeTempDir('azync-s0019-store-');
    const store = new SyntheticOffHostObjectStore(storeDir);

    expect(store.paidProviderCalls).toBe(0);
    const payload = Buffer.from('{"backup":"encrypted-manifest"}', 'utf8');
    const putResult = store.putImmutableObject('backups/bkp-001/manifest.json', payload);

    expect(putResult.paidProviderCalls).toBe(0);
    expect(putResult.sha256).toBe(sha256Hex(payload));

    const fetched = store.getVerifiedObject('backups/bkp-001/manifest.json');
    expect(fetched.data.equals(payload)).toBe(true);
    expect(store.listBackupIds()).toEqual(['bkp-001']);

    // Immutable write-once: overwrite must fail closed
    expect(() => store.putImmutableObject('backups/bkp-001/manifest.json', payload)).toThrow(
      /already exists/i,
    );
  });

  it('allows worker startup only after all required recovery gate checks pass', () => {
    const dir = makeTempDir('azync-s0019-gate-');
    const gatePath = path.join(dir, 'recovery-gate.json');

    initPendingRecoveryGate(gatePath, {
      backupId: 'bkp-001',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
    });
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(/PENDING/);

    markFailedRecoveryGate(gatePath, {
      backupId: 'bkp-001',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
      failureReason: 'Simulated check failure',
      checks: { manifest_and_checksums: true },
    });
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(/FAILED/);

    markVerifiedRecoveryGate(gatePath, {
      backupId: 'bkp-001',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
      checks: {
        manifest_and_checksums: true,
        roles_and_force_rls: true,
        aead_keyring_unwrap: true,
        deletion_tombstone_reconcile: true,
        revoked_sessions_intact: true,
      },
    });

    const verified = assertWorkerRecoveryGatePassed(gatePath);
    expect(verified.status).toBe('VERIFIED');
    expect(verified.backupId).toBe('bkp-001');
  });
});
