import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { SafeAppError } from './errors.js';

export const AEAD_ALGORITHM = 'aes-256-gcm' as const;
export const AEAD_IV_BYTES = 12; // 96-bit nonce
export const AEAD_TAG_BYTES = 16; // 128-bit auth tag
export const AEAD_KEY_BYTES = 32; // 256-bit key

const PLACEHOLDER_KEY_PATTERNS = [
  /^REPLACE_WITH_/i,
  /^CHANGE_ME_/i,
  /^test-key/i,
  /^dev-key/i,
  /^example/i,
];

export const AeadEnvelopeSchema = z
  .object({
    v: z.literal(1),
    alg: z.literal(AEAD_ALGORITHM),
    keyVersion: z.string().trim().min(1).max(64),
    iv: z.string().min(1),
    tag: z.string().min(1),
    ciphertext: z.string().min(1),
  })
  .strict();

export type AeadEnvelope = z.infer<typeof AeadEnvelopeSchema>;

export interface AeadKeyringConfig {
  activeKeyVersion: string;
  keys: Record<string, Buffer | string>;
}

export interface AeadFieldContext {
  accountId: string;
  fieldName: string;
}

export interface SyntheticBackupRecord {
  recordId: string;
  accountId: string;
  fieldName: string;
  envelope: unknown;
  expectedPlaintextSha256?: string;
}

export interface SyntheticBackupRecoveryReport {
  total: number;
  verified: number;
  rotated: number;
  failed: number;
  failures: Array<{ recordId: string; reason: string }>;
}

function assertAadSegment(value: string, label: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new SafeAppError('VALIDATION_FAILED', `AEAD ${label} must be a non-empty string`);
  }
  if (value.includes('|') || value.includes('\0')) {
    throw new SafeAppError('VALIDATION_FAILED', `AEAD ${label} contains forbidden delimiter`);
  }
  return value.trim();
}

export function buildFieldAad(accountId: string, fieldName: string, keyVersion: string): Buffer {
  const safeAccount = assertAadSegment(accountId, 'accountId');
  const safeField = assertAadSegment(fieldName, 'fieldName');
  const safeVersion = assertAadSegment(keyVersion, 'keyVersion');
  return Buffer.from(`${safeAccount}|${safeField}|${safeVersion}`, 'utf8');
}

export function parseAeadKeyMaterial(raw: Buffer | string, keyVersion: string): Buffer {
  if (Buffer.isBuffer(raw)) {
    if (raw.byteLength !== AEAD_KEY_BYTES) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `AEAD key for version "${keyVersion}" must be ${AEAD_KEY_BYTES} bytes`,
      );
    }
    return Buffer.from(raw);
  }

  if (typeof raw !== 'string' || raw.trim().length === 0) {
    throw new SafeAppError('VALIDATION_FAILED', `AEAD key for version "${keyVersion}" is missing`);
  }

  const trimmed = raw.trim();
  for (const pattern of PLACEHOLDER_KEY_PATTERNS) {
    if (pattern.test(trimmed)) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `AEAD key for version "${keyVersion}" uses a forbidden placeholder`,
      );
    }
  }

  let decoded: Buffer;
  if (/^[a-f0-9]{64}$/i.test(trimmed)) {
    decoded = Buffer.from(trimmed, 'hex');
  } else {
    decoded = Buffer.from(trimmed, 'base64url');
    if (decoded.byteLength !== AEAD_KEY_BYTES) {
      decoded = Buffer.from(trimmed, 'base64');
    }
  }

  if (decoded.byteLength !== AEAD_KEY_BYTES) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `AEAD key for version "${keyVersion}" must decode to ${AEAD_KEY_BYTES} bytes`,
    );
  }
  return decoded;
}

export class AeadKeyring {
  private readonly activeKeyVersion: string;
  private readonly keys = new Map<string, Buffer>();

  constructor(config: AeadKeyringConfig) {
    this.activeKeyVersion = assertAadSegment(config.activeKeyVersion, 'activeKeyVersion');
    const entries = Object.entries(config.keys ?? {});
    if (entries.length === 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'AEAD keyring requires at least one key');
    }
    for (const [version, rawKey] of entries) {
      const safeVersion = assertAadSegment(version, 'keyVersion');
      this.keys.set(safeVersion, parseAeadKeyMaterial(rawKey, safeVersion));
    }
    if (!this.keys.has(this.activeKeyVersion)) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Active AEAD keyVersion "${this.activeKeyVersion}" is not present in keyring`,
      );
    }
  }

  getActiveKeyVersion(): string {
    return this.activeKeyVersion;
  }

  listKeyVersions(): string[] {
    return [...this.keys.keys()];
  }

  private getKey(keyVersion: string): Buffer {
    const key = this.keys.get(keyVersion);
    if (!key) {
      throw new SafeAppError('FORBIDDEN', `Unknown AEAD keyVersion "${keyVersion}"`);
    }
    return key;
  }

  encryptField(input: AeadFieldContext & { plaintext: string }): AeadEnvelope {
    if (typeof input.plaintext !== 'string') {
      throw new SafeAppError('VALIDATION_FAILED', 'AEAD plaintext must be a string');
    }
    const keyVersion = this.activeKeyVersion;
    const key = this.getKey(keyVersion);
    const iv = randomBytes(AEAD_IV_BYTES);
    const aad = buildFieldAad(input.accountId, input.fieldName, keyVersion);

    const cipher = createCipheriv(AEAD_ALGORITHM, key, iv, {
      authTagLength: AEAD_TAG_BYTES,
    });
    cipher.setAAD(aad);
    const encrypted = Buffer.concat([cipher.update(input.plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();

    return {
      v: 1,
      alg: AEAD_ALGORITHM,
      keyVersion,
      iv: iv.toString('base64url'),
      tag: tag.toString('base64url'),
      ciphertext: encrypted.toString('base64url'),
    };
  }

  decryptField(input: AeadFieldContext & { envelope: unknown }): string {
    const parsed = AeadEnvelopeSchema.safeParse(input.envelope);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid AEAD envelope');
    }

    const env = parsed.data;
    const key = this.getKey(env.keyVersion);
    const iv = Buffer.from(env.iv, 'base64url');
    const tag = Buffer.from(env.tag, 'base64url');
    const ciphertext = Buffer.from(env.ciphertext, 'base64url');

    if (iv.byteLength !== AEAD_IV_BYTES || tag.byteLength !== AEAD_TAG_BYTES) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid AEAD nonce or auth tag length');
    }

    const aad = buildFieldAad(input.accountId, input.fieldName, env.keyVersion);

    try {
      const decipher = createDecipheriv(AEAD_ALGORITHM, key, iv, {
        authTagLength: AEAD_TAG_BYTES,
      });
      decipher.setAAD(aad);
      decipher.setAuthTag(tag);
      const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
      return decrypted.toString('utf8');
    } catch {
      // Fail closed without exposing key material, nonce bytes, or decipher internals.
      throw new SafeAppError('FORBIDDEN', 'AEAD authentication failed');
    }
  }

  reencryptField(
    input: AeadFieldContext & { envelope: unknown },
  ): { envelope: AeadEnvelope; rotated: boolean } {
    const parsed = AeadEnvelopeSchema.safeParse(input.envelope);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid AEAD envelope');
    }
    const plaintext = this.decryptField(input);
    if (parsed.data.keyVersion === this.activeKeyVersion) {
      return { envelope: parsed.data, rotated: false };
    }
    const rotatedEnvelope = this.encryptField({
      accountId: input.accountId,
      fieldName: input.fieldName,
      plaintext,
    });
    return { envelope: rotatedEnvelope, rotated: true };
  }
}

export function verifySyntheticBackupRecovery(
  keyring: AeadKeyring,
  records: readonly SyntheticBackupRecord[],
): SyntheticBackupRecoveryReport {
  const failures: Array<{ recordId: string; reason: string }> = [];
  let verified = 0;
  let rotated = 0;

  for (const record of records) {
    try {
      const plaintext = keyring.decryptField({
        accountId: record.accountId,
        fieldName: record.fieldName,
        envelope: record.envelope,
      });
      if (record.expectedPlaintextSha256) {
        const digest = createHash('sha256').update(plaintext, 'utf8').digest('hex');
        if (digest !== record.expectedPlaintextSha256) {
          failures.push({ recordId: record.recordId, reason: 'PLAINTEXT_DIGEST_MISMATCH' });
          continue;
        }
      }
      const reencrypted = keyring.reencryptField({
        accountId: record.accountId,
        fieldName: record.fieldName,
        envelope: record.envelope,
      });
      if (reencrypted.rotated) {
        rotated += 1;
      }
      verified += 1;
    } catch (err) {
      const reason = err instanceof SafeAppError ? err.code : 'RECOVERY_FAILED';
      failures.push({ recordId: record.recordId, reason });
    }
  }

  return {
    total: records.length,
    verified,
    rotated,
    failed: failures.length,
    failures,
  };
}
