import { SafeAppError } from '@azync/security';

/**
 * Pure deterministic ownership boundary check for adaptive form checkpoints (P03 / BOLA).
 */
export function assertCheckpointOwnership(
  checkpoint: { accountId: string } | null | undefined,
  actorAccountId: string,
): void {
  if (!checkpoint || checkpoint.accountId !== actorAccountId) {
    throw new SafeAppError('NOT_FOUND', 'Adaptive form checkpoint not found');
  }
}

/**
 * Pure deterministic freshness check for adaptive form checkpoints (P03).
 */
export function assertCheckpointFreshness(
  checkpoint: { status: string; revision: number; profileVersion: number },
  submission: { expectedRevision: number; expectedProfileVersion: number },
): void {
  if (checkpoint.status === 'stale') {
    throw new SafeAppError('VERSION_CONFLICT', 'Adaptive form checkpoint is stale');
  }
  if (checkpoint.status === 'unsupported_fallback') {
    throw new SafeAppError('UNSUPPORTED_FORM', 'Adaptive form is in unsupported fallback mode');
  }
  if (checkpoint.revision !== submission.expectedRevision) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale adaptive form revision');
  }
  if (checkpoint.profileVersion !== submission.expectedProfileVersion) {
    throw new SafeAppError('VERSION_CONFLICT', 'Adaptive form invalidated: profileVersion advanced');
  }
}

/**
 * Pure deterministic consent & approval version fence check (P08.8 / P08.10).
 */
export function assertActiveConsentAndApproval(
  run: {
    consentRevokedAt: Date | null;
    consentVersion: number;
    approvalVersion: number;
  },
  expected: {
    expectedConsentVersion?: number;
    expectedApprovalVersion?: number;
  } = {},
): void {
  if (run.consentRevokedAt !== null) {
    throw new SafeAppError('FORBIDDEN', 'Account consent revoked; execution denied');
  }
  if (
    expected.expectedConsentVersion !== undefined &&
    run.consentVersion !== expected.expectedConsentVersion
  ) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale consentVersion');
  }
  if (
    expected.expectedApprovalVersion !== undefined &&
    run.approvalVersion !== expected.expectedApprovalVersion
  ) {
    throw new SafeAppError('VERSION_CONFLICT', 'Stale approvalVersion');
  }
}
