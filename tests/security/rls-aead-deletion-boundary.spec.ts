import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { RLS_ENABLED_TABLES } from '@azync/database';
import { AeadKeyring, SafeAppError, assertNoSecretCanaries } from '@azync/security';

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

  it('enforces selective RLS across all 18 account-scoped private tables', () => {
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
    ]);
  });
});
