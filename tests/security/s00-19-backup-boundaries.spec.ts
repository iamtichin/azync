import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { LocalSyntheticKmsAdapter } from '@azync/security';
import {
  createEncryptedBackupBundle,
  verifyAndDecryptBackupBundle,
} from '../../infra/scripts/backup-crypto.mjs';
import {
  assertWorkerRecoveryGatePassed,
  initPendingRecoveryGate,
  markVerifiedRecoveryGate,
  writeRecoveryGateState,
} from '../../infra/scripts/backup-recovery-gate.mjs';
import { SyntheticOffHostObjectStore } from '../../infra/scripts/backup-store.mjs';

function flipFirstChar(base64Url: string): string {
  const first = base64Url[0] === 'A' ? 'B' : 'A';
  return first + base64Url.slice(1);
}

describe('S00-19 Security boundary negative checks (P09.9, P08.16)', () => {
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

  it('fails closed on wrong decryption key, tampered ciphertext, tampered auth tag, and corrupted SHA-256', () => {
    const correctKey = randomBytes(32);
    const wrongKey = randomBytes(32);

    const signed = createEncryptedBackupBundle({
      backupId: 'syn-neg-01',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
      keyVersion: 'bk-v1',
      backupKey: correctKey,
      entries: [
        {
          name: 'config.json',
          kind: 'config_snapshot',
          data: JSON.stringify({ env: 'synthetic' }),
        },
      ],
    });

    // 1. Wrong decryption key
    expect(() =>
      verifyAndDecryptBackupBundle({ signedManifest: signed, backupKey: wrongKey }),
    ).toThrow(/authentication failed/i);

    // 2. Tampered manifest ciphertext
    expect(() =>
      verifyAndDecryptBackupBundle({
        signedManifest: { ...signed, ciphertext: flipFirstChar(signed.ciphertext) },
        backupKey: correctKey,
      }),
    ).toThrow(/authentication failed/i);

    // 3. Tampered manifest auth tag
    expect(() =>
      verifyAndDecryptBackupBundle({
        signedManifest: { ...signed, tag: flipFirstChar(signed.tag) },
        backupKey: correctKey,
      }),
    ).toThrow(/authentication failed/i);

    // 4. Corrupted manifest SHA-256 checksum
    expect(() =>
      verifyAndDecryptBackupBundle({
        signedManifest: {
          ...signed,
          manifestSha256: '0'.repeat(64),
        },
        backupKey: correctKey,
      }),
    ).toThrow(/checksum mismatch/i);

    // 5. Unverified / mismatched backupId or malformed manifest
    expect(() =>
      verifyAndDecryptBackupBundle({
        signedManifest: signed,
        backupKey: correctKey,
        expectedBackupId: 'wrong-backup-id',
      }),
    ).toThrow(/backupId mismatch/i);

    expect(() =>
      verifyAndDecryptBackupBundle({
        signedManifest: { invalid: true },
        backupKey: correctKey,
      }),
    ).toThrow(/Unverified or malformed/i);
  });

  it('fails closed on tampered inner manifest entry ciphertext, auth tag, and sha256', () => {
    const backupKey = randomBytes(32);
    const backupId = 'syn-inner-tamper-01';
    const keyVersion = 'bk-v1';
    const signed = createEncryptedBackupBundle({
      backupId,
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
      keyVersion,
      backupKey,
      entries: [
        { name: 'db.dump', kind: 'pg_dump', data: Buffer.from('PGDMP-inner-test', 'utf8') },
      ],
    });

    // Decrypt outer manifest, mutate inner entry, and re-seal outer manifest with valid outer tag/sha256
    const manifestAad = Buffer.from(`azync-backup-manifest|v1|${backupId}|${keyVersion}`, 'utf8');
    const decipher = createDecipheriv(
      'aes-256-gcm',
      backupKey,
      Buffer.from(signed.iv, 'base64url'),
      { authTagLength: 16 },
    );
    decipher.setAAD(manifestAad);
    decipher.setAuthTag(Buffer.from(signed.tag, 'base64url'));
    const manifestObj = JSON.parse(
      Buffer.concat([
        decipher.update(Buffer.from(signed.ciphertext, 'base64url')),
        decipher.final(),
      ]).toString('utf8'),
    );

    const resealManifest = (mutatedObj: Record<string, unknown>) => {
      const jsonBuf = Buffer.from(JSON.stringify(mutatedObj), 'utf8');
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', backupKey, iv, { authTagLength: 16 });
      cipher.setAAD(manifestAad);
      const ct = Buffer.concat([cipher.update(jsonBuf), cipher.final()]);
      return {
        ...signed,
        iv: iv.toString('base64url'),
        tag: cipher.getAuthTag().toString('base64url'),
        ciphertext: ct.toString('base64url'),
        manifestSha256: createHash('sha256').update(jsonBuf).digest('hex'),
      };
    };

    const clone = () => structuredClone(manifestObj);

    const badEntryCt = clone();
    badEntryCt.entries[0].ciphertext = flipFirstChar(badEntryCt.entries[0].ciphertext);
    expect(() =>
      verifyAndDecryptBackupBundle({ signedManifest: resealManifest(badEntryCt), backupKey }),
    ).toThrow(/authentication failed/i);

    const badEntryTag = clone();
    badEntryTag.entries[0].tag = flipFirstChar(badEntryTag.entries[0].tag);
    expect(() =>
      verifyAndDecryptBackupBundle({ signedManifest: resealManifest(badEntryTag), backupKey }),
    ).toThrow(/authentication failed/i);

    const badEntrySha = clone();
    badEntrySha.entries[0].sha256 = 'f'.repeat(64);
    expect(() =>
      verifyAndDecryptBackupBundle({ signedManifest: resealManifest(badEntrySha), backupKey }),
    ).toThrow(/checksum mismatch/i);
  });

  it('fails closed when stored object in SyntheticOffHostObjectStore has corrupted bytes or path traversal', () => {
    const storeDir = makeTempDir('azync-s0019-sec-store-');
    const store = new SyntheticOffHostObjectStore(storeDir);

    store.putImmutableObject('backups/bkp-sec/bundle.json', '{"ok":true}');
    // Corrupt the stored file on disk
    writeFileSync(path.join(storeDir, 'backups/bkp-sec/bundle.json'), '{"ok":false}', 'utf8');

    expect(() => store.getVerifiedObject('backups/bkp-sec/bundle.json')).toThrow(
      /checksum mismatch/i,
    );

    // Path traversal rejected
    expect(() => store.putImmutableObject('../escape.txt', 'bad')).toThrow(
      /Invalid synthetic object store key/i,
    );
  });

  it('blocks worker startup when recovery gate is missing, PENDING, or incomplete', () => {
    const dir = makeTempDir('azync-s0019-sec-gate-');
    const gatePath = path.join(dir, 'gate.json');

    // Missing gate file
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(/missing/i);

    // PENDING gate file
    initPendingRecoveryGate(gatePath, {
      backupId: 'bkp-sec',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
    });
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(/PENDING/);

    // Cannot mark VERIFIED if any check is false
    expect(() =>
      markVerifiedRecoveryGate(gatePath, {
        backupId: 'bkp-sec',
        rpoTimestamp: '2026-12-14T00:00:00.000Z',
        checks: {
          manifest_and_checksums: true,
          roles_and_force_rls: true,
          aead_keyring_unwrap: true,
          deletion_tombstone_reconcile: false,
          revoked_sessions_intact: true,
        },
      }),
    ).toThrow(/deletion_tombstone_reconcile/);

    // Tampered gate JSON claiming VERIFIED while a check is false must still fail closed
    writeRecoveryGateState(gatePath, {
      v: 1,
      status: 'VERIFIED',
      backupId: 'bkp-sec',
      rpoTimestamp: '2026-12-14T00:00:00.000Z',
      verifiedAt: '2026-12-14T00:01:00.000Z',
      failureReason: null,
      checks: {
        manifest_and_checksums: true,
        roles_and_force_rls: true,
        aead_keyring_unwrap: true,
        deletion_tombstone_reconcile: false,
        revoked_sessions_intact: true,
      },
    });
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(
      /deletion_tombstone_reconcile/,
    );

    // Unreadable/corrupted gate file
    const raw = readFileSync(gatePath, 'utf8');
    writeFileSync(gatePath, raw.slice(0, 12), 'utf8');
    expect(() => assertWorkerRecoveryGatePassed(gatePath)).toThrow(/unreadable/i);
  });

  it('refuses to unwrap backup DEKs when KMS KEK is revoked', async () => {
    const kek = randomBytes(32);
    const dek = randomBytes(32);
    const activeKms = new LocalSyntheticKmsAdapter({
      activeKekId: 'kek-2026-12',
      keks: { 'kek-2026-12': kek },
    });
    const wrapped = await activeKms.wrapDek({ keyVersion: 'v1', plaintextDek: dek });

    const compromisedKms = new LocalSyntheticKmsAdapter({
      activeKekId: 'kek-2026-12-r2',
      keks: {
        'kek-2026-12': kek,
        'kek-2026-12-r2': randomBytes(32),
      },
      revokedKekIds: ['kek-2026-12'],
    });

    await expect(
      compromisedKms.unwrapDek({ keyVersion: 'v1', record: wrapped }),
    ).rejects.toThrow(/revoked/i);
  });
});
