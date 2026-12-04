import { describe, expect, it } from 'vitest';
import {
  assertActiveConsentAndApproval,
  assertCheckpointFreshness,
  assertCheckpointOwnership,
} from '@azync/ai-runtime';
import { runAgentEvalSuite } from '../../evals/agent/run-eval.js';

describe('S00-08 Agent Orchestrator & Eval Suite (P07.7)', () => {
  it('runs deterministic dev and held-out synthetic evals with paidProviderCalls=0', () => {
    const summary = runAgentEvalSuite();
    expect(summary.paidProviderCalls).toBe(0);
    expect(summary.seed).toBe(20261204);
    expect(summary.devCount).toBeGreaterThanOrEqual(10);
    expect(summary.heldOutCount).toBeGreaterThanOrEqual(8);
    expect(summary.deterministicGatePassed).toBe(true);
    expect(summary.passedCases).toBe(summary.totalCases);

    for (const entry of summary.semanticRubricBaseline) {
      expect(entry.waivesDeterministicPolicyFailure).toBe(false);
    }
  });

  it('enforces pure deterministic checkpoint ownership, freshness, and consent/approval guards', () => {
    expect(() =>
      assertCheckpointOwnership({ accountId: 'acct_alpha' }, 'acct_beta'),
    ).toThrowError(/not found/i);

    expect(() =>
      assertCheckpointFreshness(
        { status: 'waiting_input', revision: 2, profileVersion: 1 },
        { expectedRevision: 1, expectedProfileVersion: 1 },
      ),
    ).toThrowError(/revision/i);

    expect(() =>
      assertActiveConsentAndApproval({
        consentRevokedAt: new Date('2026-12-04T14:00:00.000Z'),
        consentVersion: 1,
        approvalVersion: 0,
      }),
    ).toThrowError(/revoked/i);
  });
});
