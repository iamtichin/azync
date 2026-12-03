import { describe, expect, it } from 'vitest';
import { computeAffected } from '../../scripts/check-affected.mjs';
import {
  AnthropicMessagesAdapter,
  OpenAICompatibleAdapter,
  evaluateClaimVsEvidence,
  resolveModelAlias,
} from '@azync/ai-runtime';

describe('S00-06 Gateway Unit & Affected Graph Checks', () => {
  it('propagates changes in packages/ai-runtime, packages/security, and packages/observability', () => {
    const aiRes = computeAffected(['packages/ai-runtime/src/gateway.ts']);
    expect(aiRes.affectedTargets).toEqual(
      expect.arrayContaining([
        'packages/ai-runtime',
        'apps/api',
        'apps/worker',
        'tests/unit',
        'tests/security',
        'tests/integration',
      ]),
    );

    const secRes = computeAffected(['packages/security/src/usage.ts']);
    expect(secRes.affectedTargets).toContain('packages/ai-runtime');

    const obsRes = computeAffected(['packages/observability/src/logger.ts']);
    expect(obsRes.affectedTargets).toContain('packages/ai-runtime');
  });

  it('constructs AnthropicMessagesAdapter and OpenAICompatibleAdapter with expected protocols', () => {
    const anthropic = new AnthropicMessagesAdapter({ baseUrl: 'http://127.0.0.1:9999/' });
    const openai = new OpenAICompatibleAdapter({ baseUrl: 'http://127.0.0.1:9999/' });
    expect(anthropic.protocol).toBe('anthropic_messages');
    expect(openai.protocol).toBe('openai_compatible');
  });

  it('tracks provider capability claims vs observed evidence for GW09', () => {
    const entry = resolveModelAlias('claim-mismatch-synth');
    expect(entry.claimVsEvidence.mismatches.length).toBeGreaterThan(0);

    const clean = evaluateClaimVsEvidence(entry.capabilities, entry.capabilities);
    expect(clean.mismatches).toEqual([]);
  });
});
