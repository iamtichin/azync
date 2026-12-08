import { createHash, randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  AeadKeyring,
  SafeAppError,
  assertNoSecretCanaries,
  verifySyntheticBackupRecovery,
} from '@azync/security';

const KEY_V1 = randomBytes(32).toString('hex');
const KEY_V2 = randomBytes(32).toString('hex');
const WRONG_KEY = randomBytes(32).toString('hex');

describe('S00-15 AEAD encryption, key rotation, and synthetic backup recovery (P08.5)', () => {
  it('encrypts with 96-bit IV, 128-bit tag, AAD binding, and rotates across key versions', () => {
    const keyringV1 = new AeadKeyring({
      activeKeyVersion: 'v1',
      keys: { v1: KEY_V1 },
    });

    const plaintext = JSON.stringify({
      fullName: 'Nguyen Van Synthetic',
      phone: '+84-900-000-001',
    });

    const envV1 = keyringV1.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      plaintext,
    });

    expect(envV1.v).toBe(1);
    expect(envV1.alg).toBe('aes-256-gcm');
    expect(envV1.keyVersion).toBe('v1');
    expect(Buffer.from(envV1.iv, 'base64url').byteLength).toBe(12);
    expect(Buffer.from(envV1.tag, 'base64url').byteLength).toBe(16);
    expect(envV1.ciphertext).not.toContain('Nguyen Van Synthetic');

    // Rotate active key to v2 while retaining v1 for zero-downtime decryption
    const keyringV2 = new AeadKeyring({
      activeKeyVersion: 'v2',
      keys: { v1: KEY_V1, v2: KEY_V2 },
    });

    expect(
      keyringV2.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: envV1,
      }),
    ).toBe(plaintext);

    const rotated = keyringV2.reencryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      envelope: envV1,
    });
    expect(rotated.rotated).toBe(true);
    expect(rotated.envelope.keyVersion).toBe('v2');

    const idempotentRotate = keyringV2.reencryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      envelope: rotated.envelope,
    });
    expect(idempotentRotate.rotated).toBe(false);

    // Synthetic backup recovery verification
    const report = verifySyntheticBackupRecovery(keyringV2, [
      {
        recordId: 'bak_1',
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: envV1,
        expectedPlaintextSha256: createHash('sha256').update(plaintext, 'utf8').digest('hex'),
      },
      {
        recordId: 'bak_2',
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: rotated.envelope,
      },
    ]);
    expect(report).toEqual({
      total: 2,
      verified: 2,
      rotated: 1,
      failed: 0,
      failures: [],
    });
  });

  it('fails closed on unknown keyVersion, wrong key, tampered envelope, and mismatched AAD', () => {
    const keyring = new AeadKeyring({
      activeKeyVersion: 'v1',
      keys: { v1: KEY_V1 },
    });
    const wrongKeyring = new AeadKeyring({
      activeKeyVersion: 'v1',
      keys: { v1: WRONG_KEY },
    });

    const envelope = keyring.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      plaintext: 'synthetic-secret-payload',
    });

    // Wrong key
    expect(() =>
      wrongKeyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope,
      }),
    ).toThrow(SafeAppError);

    // Unknown keyVersion
    expect(() =>
      keyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: { ...envelope, keyVersion: 'v99' },
      }),
    ).toThrow(SafeAppError);

    // Mismatched AAD (different accountId or fieldName)
    expect(() =>
      keyring.decryptField({
        accountId: 'acct_beta',
        fieldName: 'profile.contact',
        envelope,
      }),
    ).toThrow(SafeAppError);

    expect(() =>
      keyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.other',
        envelope,
      }),
    ).toThrow(SafeAppError);

    // Tampered ciphertext, tag, and iv
    const tamperedCiphertext = Buffer.from(envelope.ciphertext, 'base64url');
    tamperedCiphertext[0] = (tamperedCiphertext[0] ?? 0) ^ 0xff;
    expect(() =>
      keyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: { ...envelope, ciphertext: tamperedCiphertext.toString('base64url') },
      }),
    ).toThrow(SafeAppError);

    const tamperedTag = Buffer.from(envelope.tag, 'base64url');
    tamperedTag[0] = (tamperedTag[0] ?? 0) ^ 0xff;
    expect(() =>
      keyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: { ...envelope, tag: tamperedTag.toString('base64url') },
      }),
    ).toThrow(SafeAppError);

    const tamperedIv = Buffer.from(envelope.iv, 'base64url');
    tamperedIv[0] = (tamperedIv[0] ?? 0) ^ 0xff;
    expect(() =>
      keyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: { ...envelope, iv: tamperedIv.toString('base64url') },
      }),
    ).toThrow(SafeAppError);

    // Ensure errors never leak key material
    try {
      wrongKeyring.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      expect(msg).not.toContain(KEY_V1);
      expect(msg).not.toContain(WRONG_KEY);
      expect(() => assertNoSecretCanaries(msg, 'aead.error')).not.toThrow();
    }
  });
});
