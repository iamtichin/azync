import type {
  AdaptiveFormFieldContract,
  ClaimWithCitations,
  EvidenceAssessmentStatus,
  EvidenceReference,
  PairedEvidenceAssessment,
} from '@azync/contracts';
import { SafeAppError } from '@azync/security';
import { assertUntrustedContentSafe } from './firewall.js';

export interface AssessPairedEvidenceInput {
  profileEvidence: EvidenceReference[];
  jdRequirements: EvidenceReference[];
  knownFacts: Record<string, unknown>;
  proposedClaims: ClaimWithCitations[];
}

/**
 * Verifies paired Profile/JD evidence (P03):
 * - Scans JD/profile excerpts through untrusted injection firewall
 * - Rejects fabricated claims referencing non-existent or unverified evidenceIds (fail closed)
 * - Classifies adequate, missing, and conflicting evidence
 */
export function assessPairedEvidence(input: AssessPairedEvidenceInput): PairedEvidenceAssessment {
  assertUntrustedContentSafe(input.profileEvidence, 'evidence.profile');
  assertUntrustedContentSafe(input.jdRequirements, 'evidence.jd');

  const verifiedById = new Map<string, EvidenceReference>();
  const profileFacts = new Map<string, Set<string>>();

  for (const item of input.profileEvidence) {
    if (item.verified) {
      verifiedById.set(item.evidenceId, item);
      const set = profileFacts.get(item.factKey) ?? new Set<string>();
      set.add(item.excerpt.trim());
      profileFacts.set(item.factKey, set);
    }
  }
  for (const item of input.jdRequirements) {
    if (item.verified) {
      verifiedById.set(item.evidenceId, item);
    }
  }

  for (const claim of input.proposedClaims) {
    if (claim.evidenceIds.length === 0) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Fabricated claim "${claim.claimId}" rejected: missing evidenceIds`,
      );
    }
    for (const evId of claim.evidenceIds) {
      if (!verifiedById.has(evId)) {
        throw new SafeAppError(
          'VALIDATION_FAILED',
          `Fabricated claim "${claim.claimId}" rejected: unverified or unknown evidenceId "${evId}"`,
        );
      }
    }
  }

  const conflictingFactKeys: string[] = [];
  for (const [factKey, excerpts] of profileFacts.entries()) {
    if (excerpts.size > 1) {
      conflictingFactKeys.push(factKey);
    }
  }

  const missingFactKeys: string[] = [];
  for (const req of input.jdRequirements) {
    const hasProfileFact = profileFacts.has(req.factKey);
    const knownVal = input.knownFacts[req.factKey];
    const hasKnownFact = knownVal !== undefined && knownVal !== null && knownVal !== '';
    if (!hasProfileFact && !hasKnownFact) {
      if (!missingFactKeys.includes(req.factKey)) {
        missingFactKeys.push(req.factKey);
      }
    }
  }

  let status: EvidenceAssessmentStatus = 'adequate';
  if (conflictingFactKeys.length > 0) {
    status = 'conflicting';
  } else if (missingFactKeys.length > 0) {
    status = 'missing';
  }

  return {
    status,
    verifiedEvidence: [...verifiedById.values()],
    missingFactKeys,
    conflictingFactKeys,
    knownFacts: input.knownFacts,
    claims: input.proposedClaims,
  };
}

/**
 * Ensures adaptive form questions never re-ask facts already present in `knownFacts` (P03).
 */
export function assertNoRepeatedKnownFacts(
  fields: AdaptiveFormFieldContract[],
  knownFacts: Record<string, unknown>,
): void {
  for (const field of fields) {
    const key = field.factKey ?? field.fieldId;
    const existing = knownFacts[key];
    if (existing !== undefined && existing !== null && existing !== '') {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Adaptive form must not re-ask already known fact "${key}"`,
      );
    }
  }
}
