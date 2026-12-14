import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { z } from 'zod';
import {
  AEAD_ALGORITHM,
  AEAD_IV_BYTES,
  AEAD_TAG_BYTES,
  parseAeadKeyMaterial,
  SafeAppError,
} from '@azync/security';

export const BACKUP_FORMAT_VERSION = 1;

export const BackupEntryKindSchema = z.enum([
  'pg_dump',
  'roles_snapshot',
  'config_snapshot',
  'wrapped_keyring',
  'cv_artifact',
  'deletion_tombstones',
]);

export const EncryptedBackupEntrySchema = z
  .object({
    name: z.string().trim().min(1).max(256),
    kind: BackupEntryKindSchema,
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    plaintextBytes: z.number().int().min(0),
    compressedBytes: z.number().int().min(0),
    ciphertextBytes: z.number().int().min(0),
    iv: z.string().min(1),
    tag: z.string().min(1),
    ciphertext: z.string().min(1),
  })
  .strict();

export const BackupManifestPayloadSchema = z
  .object({
    formatVersion: z.literal(BACKUP_FORMAT_VERSION),
    backupId: z.string().trim().min(1).max(128),
    rpoTimestamp: z.string().datetime(),
    keyVersion: z.string().trim().min(1).max(64),
    alg: z.literal(AEAD_ALGORITHM),
    compression: z.literal('gzip'),
    paidProviderCalls: z.literal(0),
    entries: z.array(EncryptedBackupEntrySchema).min(1),
  })
  .strict();

export const SignedBackupManifestSchema = z
  .object({
    formatVersion: z.literal(BACKUP_FORMAT_VERSION),
    backupId: z.string().trim().min(1).max(128),
    keyVersion: z.string().trim().min(1).max(64),
    alg: z.literal(AEAD_ALGORITHM),
    iv: z.string().min(1),
    tag: z.string().min(1),
    ciphertext: z.string().min(1),
    manifestSha256: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();

function assertSafeSegment(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new SafeAppError('VALIDATION_FAILED', `Backup ${label} must be a non-empty string`);
  }
  if (value.includes('|') || value.includes('\0')) {
    throw new SafeAppError('VALIDATION_FAILED', `Backup ${label} contains forbidden delimiter`);
  }
  return value.trim();
}

export function sha256Hex(data) {
  return createHash('sha256').update(data).digest('hex');
}

export function assertSha256Match(actualHex, expectedHex, label) {
  if (
    typeof actualHex !== 'string' ||
    typeof expectedHex !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(actualHex) ||
    !/^[a-f0-9]{64}$/i.test(expectedHex)
  ) {
    throw new SafeAppError('FORBIDDEN', `Invalid SHA-256 checksum format for ${label}`);
  }
  const actualBuf = Buffer.from(actualHex.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'hex');
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
    throw new SafeAppError('FORBIDDEN', `SHA-256 checksum mismatch for ${label}`);
  }
}

function buildEntryAad(backupId, entryName, keyVersion) {
  return Buffer.from(
    `azync-backup-entry|v${BACKUP_FORMAT_VERSION}|${assertSafeSegment(backupId, 'backupId')}|${assertSafeSegment(entryName, 'entryName')}|${assertSafeSegment(keyVersion, 'keyVersion')}`,
    'utf8',
  );
}

function buildManifestAad(backupId, keyVersion) {
  return Buffer.from(
    `azync-backup-manifest|v${BACKUP_FORMAT_VERSION}|${assertSafeSegment(backupId, 'backupId')}|${assertSafeSegment(keyVersion, 'keyVersion')}`,
    'utf8',
  );
}

function encryptAes256Gcm(plaintextBuf, keyBuf, aadBuf) {
  const iv = randomBytes(AEAD_IV_BYTES);
  const cipher = createCipheriv(AEAD_ALGORITHM, keyBuf, iv, {
    authTagLength: AEAD_TAG_BYTES,
  });
  cipher.setAAD(aadBuf);
  const ciphertext = Buffer.concat([cipher.update(plaintextBuf), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString('base64url'),
    tag: tag.toString('base64url'),
    ciphertext: ciphertext.toString('base64url'),
    ciphertextBytes: ciphertext.byteLength,
  };
}

function decryptAes256Gcm({ iv, tag, ciphertext }, keyBuf, aadBuf, label) {
  const ivBuf = Buffer.from(iv, 'base64url');
  const tagBuf = Buffer.from(tag, 'base64url');
  const ciphertextBuf = Buffer.from(ciphertext, 'base64url');

  if (ivBuf.byteLength !== AEAD_IV_BYTES || tagBuf.byteLength !== AEAD_TAG_BYTES) {
    throw new SafeAppError('VALIDATION_FAILED', `Invalid AES-GCM nonce or auth tag length for ${label}`);
  }

  try {
    const decipher = createDecipheriv(AEAD_ALGORITHM, keyBuf, ivBuf, {
      authTagLength: AEAD_TAG_BYTES,
    });
    decipher.setAAD(aadBuf);
    decipher.setAuthTag(tagBuf);
    return Buffer.concat([decipher.update(ciphertextBuf), decipher.final()]);
  } catch {
    throw new SafeAppError('FORBIDDEN', `Backup AES-256-GCM authentication failed for ${label}`);
  }
}

/**
 * Encrypt a set of backup entries (pg_dump, roles, config, wrapped keyring, artifacts, tombstones)
 * with gzip compression + AES-256-GCM, and wrap the manifest in an authenticated AES-256-GCM envelope.
 */
export function createEncryptedBackupBundle({
  backupId,
  rpoTimestamp = new Date().toISOString(),
  keyVersion,
  backupKey,
  entries,
}) {
  const safeBackupId = assertSafeSegment(backupId, 'backupId');
  const safeKeyVersion = assertSafeSegment(keyVersion, 'keyVersion');
  const keyBuf = parseAeadKeyMaterial(backupKey, safeKeyVersion);

  try {
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'Backup bundle requires at least one entry');
    }

    const seenNames = new Set();
    const encryptedEntries = [];

    for (const item of entries) {
      const safeName = assertSafeSegment(item.name, 'entry.name');
      if (seenNames.has(safeName)) {
        throw new SafeAppError('VALIDATION_FAILED', `Duplicate backup entry name: ${safeName}`);
      }
      seenNames.add(safeName);

      const plaintextBuf = Buffer.isBuffer(item.data)
        ? item.data
        : Buffer.from(String(item.data), 'utf8');
      const plaintextSha = sha256Hex(plaintextBuf);
      const compressedBuf = gzipSync(plaintextBuf);
      const aad = buildEntryAad(safeBackupId, safeName, safeKeyVersion);
      const sealed = encryptAes256Gcm(compressedBuf, keyBuf, aad);

      encryptedEntries.push({
        name: safeName,
        kind: item.kind,
        sha256: plaintextSha,
        plaintextBytes: plaintextBuf.byteLength,
        compressedBytes: compressedBuf.byteLength,
        ciphertextBytes: sealed.ciphertextBytes,
        iv: sealed.iv,
        tag: sealed.tag,
        ciphertext: sealed.ciphertext,
      });
    }

    const manifestPayload = BackupManifestPayloadSchema.parse({
      formatVersion: BACKUP_FORMAT_VERSION,
      backupId: safeBackupId,
      rpoTimestamp,
      keyVersion: safeKeyVersion,
      alg: AEAD_ALGORITHM,
      compression: 'gzip',
      paidProviderCalls: 0,
      entries: encryptedEntries,
    });

    const manifestJsonBuf = Buffer.from(JSON.stringify(manifestPayload), 'utf8');
    const manifestSha256 = sha256Hex(manifestJsonBuf);
    const manifestSealed = encryptAes256Gcm(
      manifestJsonBuf,
      keyBuf,
      buildManifestAad(safeBackupId, safeKeyVersion),
    );

    return SignedBackupManifestSchema.parse({
      formatVersion: BACKUP_FORMAT_VERSION,
      backupId: safeBackupId,
      keyVersion: safeKeyVersion,
      alg: AEAD_ALGORITHM,
      iv: manifestSealed.iv,
      tag: manifestSealed.tag,
      ciphertext: manifestSealed.ciphertext,
      manifestSha256,
    });
  } finally {
    keyBuf.fill(0);
  }
}

/**
 * Verify and decrypt an encrypted backup bundle.
 * Fails closed on wrong key, tampered ciphertext/auth tag, corrupted SHA-256, or unverified manifest.
 * @param {{ signedManifest: unknown, backupKey: Buffer | string, expectedBackupId?: string }} params
 */
export function verifyAndDecryptBackupBundle({
  signedManifest,
  backupKey,
  expectedBackupId,
}) {
  const parsedEnvelope = SignedBackupManifestSchema.safeParse(signedManifest);
  if (!parsedEnvelope.success) {
    throw new SafeAppError('VALIDATION_FAILED', 'Unverified or malformed backup manifest envelope');
  }
  const env = parsedEnvelope.data;

  if (expectedBackupId && env.backupId !== expectedBackupId) {
    throw new SafeAppError('FORBIDDEN', 'Backup manifest backupId mismatch');
  }

  const keyBuf = parseAeadKeyMaterial(backupKey, env.keyVersion);
  try {
    const manifestPlainBuf = decryptAes256Gcm(
      env,
      keyBuf,
      buildManifestAad(env.backupId, env.keyVersion),
      'manifest',
    );
    assertSha256Match(sha256Hex(manifestPlainBuf), env.manifestSha256, 'manifest');

    let manifestObj;
    try {
      manifestObj = JSON.parse(manifestPlainBuf.toString('utf8'));
    } catch {
      throw new SafeAppError('VALIDATION_FAILED', 'Corrupted backup manifest JSON');
    }

    const parsedManifest = BackupManifestPayloadSchema.safeParse(manifestObj);
    if (!parsedManifest.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid backup manifest payload schema');
    }

    const manifest = parsedManifest.data;
    if (manifest.backupId !== env.backupId || manifest.keyVersion !== env.keyVersion) {
      throw new SafeAppError('FORBIDDEN', 'Backup manifest metadata mismatch');
    }

    const decryptedEntries = new Map();
    for (const entry of manifest.entries) {
      const aad = buildEntryAad(manifest.backupId, entry.name, manifest.keyVersion);
      const compressedBuf = decryptAes256Gcm(entry, keyBuf, aad, `entry:${entry.name}`);
      let plaintextBuf;
      try {
        plaintextBuf = gunzipSync(compressedBuf);
      } catch {
        throw new SafeAppError('FORBIDDEN', `Corrupted gzip stream for entry:${entry.name}`);
      }
      if (plaintextBuf.byteLength !== entry.plaintextBytes) {
        throw new SafeAppError('FORBIDDEN', `Byte-length mismatch for entry:${entry.name}`);
      }
      assertSha256Match(sha256Hex(plaintextBuf), entry.sha256, `entry:${entry.name}`);
      decryptedEntries.set(entry.name, {
        kind: entry.kind,
        sha256: entry.sha256,
        data: plaintextBuf,
      });
    }

    return {
      manifest: {
        formatVersion: manifest.formatVersion,
        backupId: manifest.backupId,
        rpoTimestamp: manifest.rpoTimestamp,
        keyVersion: manifest.keyVersion,
        entryCount: manifest.entries.length,
        paidProviderCalls: 0,
      },
      entries: decryptedEntries,
    };
  } finally {
    keyBuf.fill(0);
  }
}
