import { describe, expect, it } from 'vitest';
import { computeAffected } from '../../scripts/check-affected.mjs';
import { FakeAuthMailer, validateAuthSecret } from '../../apps/api/src/auth/index.js';

describe('S00-11 auth unit checks', () => {
  it('maps apps/api auth changes to unit, integration, security, and smoke targets', () => {
    const result = computeAffected(['apps/api/src/auth/better-auth.ts']);
    expect(result.affectedTargets).toContain('apps/api');
    expect(result.affectedTargets).toContain('tests/unit');
    expect(result.affectedTargets).toContain('tests/integration');
    expect(result.affectedTargets).toContain('tests/security');
    expect(result.affectedTargets).toContain('tools/smoke-built.mjs');
  });

  it('validates AUTH_SECRET fail-closed rules', () => {
    expect(() => validateAuthSecret('')).toThrow();
    expect(() => validateAuthSecret('too-short')).toThrow();
    expect(() => validateAuthSecret('dev-secret-0000000000000000000000000000')).toThrow();
    expect(validateAuthSecret('azync-synthetic-test-signing-key-2026-v1')).toBe(
      'azync-synthetic-test-signing-key-2026-v1',
    );
  });

  it('stores synthetic emails in memory with masked list output', () => {
    const mailer = new FakeAuthMailer();
    mailer.record({
      kind: 'reset_password',
      email: 'bob@example.invalid',
      token: 'reset_synth_1',
      url: 'http://127.0.0.1:3000/api/auth/reset-password?token=reset_synth_1',
    });
    expect(mailer.list()).toHaveLength(1);
    expect(mailer.list()[0]?.toMasked).toBe('bo***@example.invalid');
    mailer.clear();
    expect(mailer.list()).toHaveLength(0);
  });
});
