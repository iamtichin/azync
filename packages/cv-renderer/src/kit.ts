import { SafeAppError } from '@azync/security';
import { canonicalJson, sha256Hex } from './checksum.js';
import {
  DocumentKitInputSchema,
  type AssembledDocumentKit,
  type DocumentKitInput,
} from './types.js';

/**
 * Assembles a JD-tailored document kit, failing closed if any claim lacks
 * at least one verified `evidenceId` present in `verifiedEvidence`.
 */
export function assembleDocumentKit(rawInput: DocumentKitInput): AssembledDocumentKit {
  const parsed = DocumentKitInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `Invalid document kit input: ${parsed.error.issues[0]?.message ?? 'schema mismatch'}`,
    );
  }

  const input = parsed.data;
  const verifiedIds = new Set<string>();
  for (const ev of input.verifiedEvidence) {
    if (ev.verified) {
      verifiedIds.add(ev.evidenceId);
    }
  }

  for (const claim of input.claims) {
    if (claim.evidenceIds.length === 0) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Claim "${claim.claimId}" must cite at least one verified evidenceId`,
      );
    }
    for (const evId of claim.evidenceIds) {
      if (!verifiedIds.has(evId)) {
        throw new SafeAppError(
          'VALIDATION_FAILED',
          `Claim "${claim.claimId}" cites unverified or unknown evidenceId "${evId}"`,
        );
      }
    }
  }

  const kitChecksum = sha256Hex(
    canonicalJson({
      kitId: input.kitId,
      accountId: input.accountId,
      jobRunId: input.jobRunId,
      targetRole: input.targetRole,
      targetCompany: input.targetCompany,
      verifiedEvidence: input.verifiedEvidence,
      claims: input.claims,
    }),
  );

  return {
    kitId: input.kitId,
    accountId: input.accountId,
    ...(input.jobRunId !== undefined ? { jobRunId: input.jobRunId } : {}),
    targetRole: input.targetRole,
    targetCompany: input.targetCompany,
    verifiedEvidence: input.verifiedEvidence,
    claims: input.claims,
    kitChecksum,
  };
}
