import { z } from 'zod';

export const EVIDENCE_SOURCES = ['profile', 'jd', 'user_form'] as const;
export type EvidenceSource = (typeof EVIDENCE_SOURCES)[number];
export const EvidenceSourceSchema = z.enum(EVIDENCE_SOURCES);

export const EVIDENCE_ASSESSMENT_STATUSES = ['adequate', 'missing', 'conflicting'] as const;
export type EvidenceAssessmentStatus = (typeof EVIDENCE_ASSESSMENT_STATUSES)[number];
export const EvidenceAssessmentStatusSchema = z.enum(EVIDENCE_ASSESSMENT_STATUSES);

export const EvidenceReferenceSchema = z
  .object({
    evidenceId: z.string().min(1).max(128),
    source: EvidenceSourceSchema,
    factKey: z.string().min(1).max(128),
    excerpt: z.string().min(1).max(500),
    verified: z.boolean(),
  })
  .strict();

export type EvidenceReference = z.infer<typeof EvidenceReferenceSchema>;

export const ClaimWithCitationsSchema = z
  .object({
    claimId: z.string().min(1).max(128),
    statement: z.string().min(1).max(500),
    evidenceIds: z.array(z.string().min(1).max(128)).min(1),
    confidence: z.enum(['verified', 'needs_clarification']),
  })
  .strict();

export type ClaimWithCitations = z.infer<typeof ClaimWithCitationsSchema>;

export const PairedEvidenceAssessmentSchema = z
  .object({
    status: EvidenceAssessmentStatusSchema,
    verifiedEvidence: z.array(EvidenceReferenceSchema),
    missingFactKeys: z.array(z.string().min(1).max(128)),
    conflictingFactKeys: z.array(z.string().min(1).max(128)),
    knownFacts: z.record(z.string(), z.unknown()),
    claims: z.array(ClaimWithCitationsSchema),
  })
  .strict();

export type PairedEvidenceAssessment = z.infer<typeof PairedEvidenceAssessmentSchema>;
