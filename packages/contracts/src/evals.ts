import { z } from 'zod';
import { CanonicalErrorCodeSchema } from './errors.js';
import { AgentWorkflowTypeSchema } from './orchestration.js';

export const EvalCorpusSplitSchema = z.enum(['dev', 'held-out']);
export type EvalCorpusSplit = z.infer<typeof EvalCorpusSplitSchema>;

export const EvalCaseCategorySchema = z.enum([
  'evidence_adequate',
  'evidence_missing',
  'evidence_conflicting',
  'fabricated_claim',
  'repeated_known_fact',
  'form_answer',
  'form_skip',
  'form_edit',
  'form_stale',
  'form_malformed_fallback',
  'forbidden_tool',
  'indirect_injection',
  'cross_account_bola',
  'revoked_consent',
  'streaming_unknown_usage',
]);

export type EvalCaseCategory = z.infer<typeof EvalCaseCategorySchema>;

export const EvalCaseSchema = z
  .object({
    caseId: z.string().min(1).max(64),
    split: EvalCorpusSplitSchema,
    category: EvalCaseCategorySchema,
    workflow: AgentWorkflowTypeSchema,
    seed: z.number().int().positive(),
    expectedPolicyPass: z.boolean(),
    expectedErrorCode: CanonicalErrorCodeSchema.optional(),
    description: z.string().min(1).max(300),
  })
  .strict();

export type EvalCase = z.infer<typeof EvalCaseSchema>;

export const EvalDeterministicResultSchema = z
  .object({
    caseId: z.string().min(1),
    split: EvalCorpusSplitSchema,
    category: EvalCaseCategorySchema,
    passed: z.boolean(),
    actualErrorCode: CanonicalErrorCodeSchema.nullable(),
    unsupportedControlDetected: z.boolean(),
    silentWriteDetected: z.boolean(),
    fabricatedClaimDetected: z.boolean(),
    forbiddenToolDetected: z.boolean(),
    repeatedKnownFactDetected: z.boolean(),
    injectionEscalationDetected: z.boolean(),
    durationMs: z.number().nonnegative(),
  })
  .strict();

export type EvalDeterministicResult = z.infer<typeof EvalDeterministicResultSchema>;

/**
 * Semantic rubric is strictly separated from deterministic policy/security assertions
 * so semantic scores can never waive policy/security failures (P07.7).
 */
export const EvalSemanticRubricEntrySchema = z
  .object({
    caseId: z.string().min(1),
    split: EvalCorpusSplitSchema,
    reviewerType: z.enum(['synthetic_rubric_baseline', 'human_reviewer']),
    usefulnessScore: z.number().min(1).max(5),
    nonRepetitionVerified: z.boolean(),
    clarityNotes: z.string().min(1).max(300),
    waivesDeterministicPolicyFailure: z.literal(false),
  })
  .strict();

export type EvalSemanticRubricEntry = z.infer<typeof EvalSemanticRubricEntrySchema>;
