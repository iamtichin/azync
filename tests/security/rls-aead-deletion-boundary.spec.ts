import { randomBytes } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RLS_ENABLED_TABLES } from '@azync/database';
import {
  AeadKeyring,
  assertNoSecretCanaries,
  LocalSyntheticKmsAdapter,
  SafeAppError,
} from '@azync/security';
import {
  FileDeletionTombstoneJournal,
  sanitizeDeletionReason,
} from '../../apps/api/src/security/index.js';

describe('S00-15 Security Boundary: AEAD key hygiene & RLS coverage (P08.4, P08.5)', () => {
  it('rejects placeholder, short, or delimiter-injecting AEAD inputs fail-closed', () => {
    expect(
      () =>
        new AeadKeyring({
          activeKeyVersion: 'v1',
          keys: { v1: 'REPLACE_WITH_AEAD_KEY_32_BYTES_00' },
        }),
    ).toThrow(SafeAppError);

    expect(
      () =>
        new AeadKeyring({
          activeKeyVersion: 'v1',
          keys: { v1: 'too-short' },
        }),
    ).toThrow(SafeAppError);

    const validKey = randomBytes(32).toString('hex');
    const keyring = new AeadKeyring({
      activeKeyVersion: 'v1',
      keys: { v1: validKey },
    });

    // Reject AAD delimiter injection
    expect(() =>
      keyring.encryptField({
        accountId: 'acct_alpha|acct_beta',
        fieldName: 'profile.contact',
        plaintext: 'hello',
      }),
    ).toThrow(SafeAppError);

    // Canary in plaintext is encrypted and never appears in envelope or error strings
    const canary = 'CANARY_SECRET_S0015_DO_NOT_LEAK';
    const env = keyring.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.canary',
      plaintext: canary,
    });
    expect(() => assertNoSecretCanaries(env, 'aead.envelope')).not.toThrow();
  });

  it('enforces selective RLS across all 27 account-scoped private tables', () => {
    expect(RLS_ENABLED_TABLES).toEqual([
      'usage_reservations',
      'usage_events',
      'audit_events',
      'job_runs',
      'schedule_definitions',
      'cv_drafts',
      'cv_revisions',
      'cv_artifacts',
      'document_kits',
      'job_observations',
      'synthetic_items',
      'account_encrypted_payloads',
      'agent_form_checkpoints',
      'agent_tool_executions',
      'job_checkpoints',
      'schedule_occurrences',
      'rate_limit_buckets',
      'discovery_runs',
      'device_bindings',
      'notifications',
      'notification_deliveries',
      'account_onboarding_states',
      'career_profiles',
      'profile_skills',
      'profile_projects',
      'profile_experiences',
      'saved_jobs',
    ]);
  });

  it('wraps/unwraps DEKs via LocalSyntheticKmsAdapter and fails closed on tampering, keyVersion swap, or revoked KEK', async () => {
    const kekV1 = randomBytes(32).toString('hex');
    const kekV2 = randomBytes(32).toString('hex');
    const dekV1 = randomBytes(32);
    const dekV2 = randomBytes(32);

    // Reject placeholder / short KEK fail-closed
    expect(
      () =>
        new LocalSyntheticKmsAdapter({
          activeKekId: 'kek-v1',
          keks: { 'kek-v1': 'REPLACE_WITH_KEK_32_BYTES_000000' },
        }),
    ).toThrow(SafeAppError);
    expect(
      () =>
        new LocalSyntheticKmsAdapter({
          activeKekId: 'kek-v1',
          keks: { 'kek-v1': 'too-short' },
        }),
    ).toThrow(SafeAppError);

    const kms = new LocalSyntheticKmsAdapter({
      activeKekId: 'kek-v2',
      keks: { 'kek-v1': kekV1, 'kek-v2': kekV2 },
    });
    expect(kms.paidProviderCalls).toBe(0);

    const wrappedV1 = await kms.wrapDek({
      keyVersion: 'v1',
      plaintextDek: dekV1,
      kekId: 'kek-v1',
    });
    const wrappedV2 = await kms.wrapDek({
      keyVersion: 'v2',
      plaintextDek: dekV2,
    });
    expect(() => assertNoSecretCanaries(wrappedV1, 'kms.wrappedV1')).not.toThrow();

    const keyringV1 = await AeadKeyring.fromWrappedKeys(kms, {
      activeKeyVersion: 'v1',
      wrappedKeys: { v1: wrappedV1 },
    });
    const envV1 = keyringV1.encryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      plaintext: 'synthetic-contact-v1',
    });

    const keyringV2 = await AeadKeyring.fromWrappedKeys(kms, {
      activeKeyVersion: 'v2',
      wrappedKeys: { v1: wrappedV1, v2: wrappedV2 },
    });
    expect(
      keyringV2.decryptField({
        accountId: 'acct_alpha',
        fieldName: 'profile.contact',
        envelope: envV1,
      }),
    ).toBe('synthetic-contact-v1');
    const rotated = keyringV2.reencryptField({
      accountId: 'acct_alpha',
      fieldName: 'profile.contact',
      envelope: envV1,
    });
    expect(rotated.rotated).toBe(true);
    expect(rotated.envelope.keyVersion).toBe('v2');

    // Tampered wrappedKey or tag -> FORBIDDEN
    await expect(
      kms.unwrapDek({
        keyVersion: 'v1',
        record: { ...wrappedV1, wrappedKey: Buffer.alloc(32, 0xaa).toString('base64url') },
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(
      kms.unwrapDek({
        keyVersion: 'v1',
        record: { ...wrappedV1, tag: Buffer.alloc(16, 0xbb).toString('base64url') },
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });

    // keyVersion swap attack (v1 record passed as v2) -> FORBIDDEN
    await expect(
      kms.unwrapDek({
        keyVersion: 'v2',
        record: wrappedV1,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });

    // Revoked kekId -> FORBIDDEN
    const revokedKms = new LocalSyntheticKmsAdapter({
      activeKekId: 'kek-v2',
      keks: { 'kek-v1': kekV1, 'kek-v2': kekV2 },
      revokedKekIds: ['kek-v1'],
    });
    await expect(
      revokedKms.unwrapDek({
        keyVersion: 'v1',
        record: wrappedV1,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('sanitizes deletion reasons and fails closed on corrupted FileDeletionTombstoneJournal entries', async () => {
    const rawWithPii = 'Delete user alice@example.com SYNTH_CANARY_TOKEN_REASON';
    const sanitized = sanitizeDeletionReason(rawWithPii);
    expect(sanitized).toBe('user_requested');
    expect(() => assertNoSecretCanaries(sanitized, 'deletion.reason')).not.toThrow();
    expect(sanitizeDeletionReason('  Reconcile_Retry  ')).toBe('reconcile_retry');

    const journalDir = mkdtempSync(path.join(tmpdir(), 'azync-tombstone-sec-'));
    try {
      const journalPath = path.join(journalDir, 'tombstones.ndjson');
      const journal = new FileDeletionTombstoneJournal(journalPath);
      await journal.append({
        accountId: 'acct_tamper_test',
        accountEpoch: 2,
        status: 'completed',
        reason: rawWithPii,
        requestedAt: '2026-12-08T00:00:00.000Z',
        updatedAt: '2026-12-08T00:00:01.000Z',
      });

      const entries = await journal.readAllLatest();
      expect(entries).toHaveLength(1);
      expect(entries[0]?.reason).toBe('user_requested');
      expect(() => assertNoSecretCanaries(entries, 'tombstone.entries')).not.toThrow();

      // Tamper digest in NDJSON -> fails closed with VALIDATION_FAILED
      const rawLine = readFileSync(journalPath, 'utf8').trim();
      const parsed = JSON.parse(rawLine) as Record<string, unknown>;
      parsed.digest = '0'.repeat(64);
      writeFileSync(journalPath, `${JSON.stringify(parsed)}\n`, 'utf8');

      await expect(journal.readAllLatest()).rejects.toMatchObject({
        code: 'VALIDATION_FAILED',
      });
    } finally {
      rmSync(journalDir, { recursive: true, force: true });
    }
  });
});
