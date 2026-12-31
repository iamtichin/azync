import { z } from 'zod';
import { WorkModeSchema } from './profile.js';

export const JOB_POSTING_STATUSES = ['active', 'expired'] as const;
export type JobPostingStatus = (typeof JOB_POSTING_STATUSES)[number];
export const JobPostingStatusSchema = z.enum(JOB_POSTING_STATUSES);

export const JOB_MATCH_TIERS = ['high', 'medium', 'low', 'unknown'] as const;
export type JobMatchTier = (typeof JOB_MATCH_TIERS)[number];
export const JobMatchTierSchema = z.enum(JOB_MATCH_TIERS);

export const JobMatchBadgeSummarySchema = z
  .object({
    matchTier: JobMatchTierSchema,
    summaryVi: z.string().trim().min(1).max(300),
    isStale: z.boolean(),
  })
  .strict();

export type JobMatchBadgeSummary = z.infer<typeof JobMatchBadgeSummarySchema>;

export const JobProvenanceSchema = z
  .object({
    sourceKey: z.string().min(1),
    sourceDisplayName: z.string().min(1),
    canonicalUrl: z.string().url(),
    firstSeenAt: z.string().datetime(),
    lastSeenAt: z.string().datetime(),
  })
  .strict();

export type JobProvenance = z.infer<typeof JobProvenanceSchema>;

const QueryBooleanSchema = z.preprocess((val) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return val;
}, z.boolean());

const StrictLimitSchema = z.preprocess((val) => {
  if (typeof val === 'number') return val;
  if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
    return Number(val.trim());
  }
  return val;
}, z.number().int().min(1).max(50));

export const JobsListQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(120).optional(),
    location: z.string().trim().min(1).max(120).optional(),
    workMode: WorkModeSchema.optional(),
    savedOnly: QueryBooleanSchema.optional(),
    includeExpired: QueryBooleanSchema.optional(),
    cursor: z.string().trim().min(1).max(200).optional(),
    limit: StrictLimitSchema.optional(),
  })
  .strict();

export type JobsListQuery = z.infer<typeof JobsListQuerySchema>;

export const JobCardSummarySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    company: z.string().min(1),
    location: z.string().min(1),
    workMode: WorkModeSchema,
    salaryText: z.string().nullable(),
    employmentType: z.string().nullable(),
    validThrough: z.string().nullable(),
    status: JobPostingStatusSchema,
    isSaved: z.boolean(),
    savedAt: z.string().datetime().nullable(),
    matchSummary: JobMatchBadgeSummarySchema.nullable(),
    provenance: JobProvenanceSchema,
  })
  .strict();

export type JobCardSummary = z.infer<typeof JobCardSummarySchema>;

export const JobDetailViewSchema = JobCardSummarySchema.extend({
  postedAt: z.string().nullable(),
  description: z.string(),
}).strict();

export type JobDetailView = z.infer<typeof JobDetailViewSchema>;

export const JobsListResponseSchema = z
  .object({
    items: z.array(JobCardSummarySchema),
    nextCursor: z.string().nullable(),
    totalCount: z.number().int().min(0),
  })
  .strict();

export type JobsListResponse = z.infer<typeof JobsListResponseSchema>;

export const SavedJobMutationResponseSchema = z
  .object({
    jobId: z.string().min(1),
    isSaved: z.boolean(),
    savedAt: z.string().datetime().nullable(),
  })
  .strict();

export type SavedJobMutationResponse = z.infer<typeof SavedJobMutationResponseSchema>;
