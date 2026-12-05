import { z } from 'zod';
import type { CanonicalErrorCode } from '@azync/contracts';

export const SourceRightsStatusSchema = z.enum(['permitted', 'blocked']);
export type SourceRightsStatus = z.infer<typeof SourceRightsStatusSchema>;

export const SourceFetchModeSchema = z.enum(['json_ld', 'semantic_html', 'sandbox_browser']);
export type SourceFetchMode = z.infer<typeof SourceFetchModeSchema>;

export const JobPostingStatusSchema = z.enum(['active', 'expired']);
export type JobPostingStatus = z.infer<typeof JobPostingStatusSchema>;

export const ObservationOutcomeSchema = z.enum([
  'active',
  'expired',
  'blocked',
  'missing',
  'error',
]);
export type ObservationOutcome = z.infer<typeof ObservationOutcomeSchema>;

export const BlockedReasonSchema = z.enum([
  'source_rights_blocked',
  'robots_disallowed',
  'http_403',
  'captcha_challenge',
  'paywall',
  'ssrf_blocked',
]);
export type BlockedReason = z.infer<typeof BlockedReasonSchema>;

export const JobSourceConfigSchema = z
  .object({
    sourceKey: z.string().min(1).max(64),
    displayName: z.string().min(1).max(120),
    rightsStatus: SourceRightsStatusSchema,
    fetchMode: SourceFetchModeSchema,
    allowedFields: z.array(z.string().min(1)).min(1),
    maxPagesPerRun: z.number().int().min(0).max(500),
    maxCostUsd: z.number().min(0),
    paidProviderCallsAllowed: z.literal(0),
    termsNote: z.string().min(1).max(300),
  })
  .strict();

export type JobSourceConfig = z.infer<typeof JobSourceConfigSchema>;

export const DiscoveryQuerySchema = z
  .object({
    queryId: z.string().min(1).max(64),
    roleGroup: z.string().min(1).max(120),
    location: z.string().min(1).max(120),
    keywords: z.array(z.string().min(1)).min(1),
    expectedRelevanceKeywords: z.array(z.string().min(1)).min(1),
  })
  .strict();

export type DiscoveryQuery = z.infer<typeof DiscoveryQuerySchema>;

export interface SanitizedJobContent {
  title: string;
  company: string;
  location: string;
  salaryText: string | null;
  employmentType: string | null;
  description: string;
  quarantinedDirectives: string[];
  redactedSecretsCount: number;
}

export interface ExtractedJobFields {
  title: string;
  company: string;
  location: string;
  salaryText: string | null;
  employmentType: string | null;
  postedAt: string | null;
  validThrough: string | null;
  description: string;
  canonicalUrl: string;
  status: JobPostingStatus;
  extractionMethod: 'json_ld' | 'semantic_html';
}

export interface DiscoveryProvenance {
  sourceKey: string;
  fetchedUrl: string;
  canonicalUrl: string;
  fetchedAt: string;
  rawHash: string;
  fetchMode: SourceFetchMode;
}

export interface DiscoveryCandidateInput {
  candidateId: string;
  queryId: string;
  sourceKey: string;
  url: string;
}

export interface DiscoveryObservationResult {
  observationId: string;
  candidateId: string;
  queryId: string;
  sourceKey: string;
  fetchedUrl: string;
  canonicalUrl: string;
  fetchedAt: string;
  rawHash: string;
  fetchMode: SourceFetchMode;
  outcome: ObservationOutcome;
  blockedReason: BlockedReason | null;
  errorCode: string | null;
  posting: (SanitizedJobContent & {
    postingId: string;
    canonicalUrl: string;
    contentHash: string;
    postedAt: string | null;
    validThrough: string | null;
    status: JobPostingStatus;
    extractionMethod: 'json_ld' | 'semantic_html';
  }) | null;
}

export interface DeduplicatedJobPosting {
  postingId: string;
  canonicalUrl: string;
  contentHash: string;
  primarySourceKey: string;
  sourceKeys: string[];
  observationIds: string[];
  mergedFromCount: number;
  status: JobPostingStatus;
  title: string;
  company: string;
  location: string;
  salaryText: string | null;
  employmentType: string | null;
  postedAt: string | null;
  validThrough: string | null;
  description: string;
  quarantinedDirectives: string[];
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface DiscoveryRunOutput {
  runId: string;
  startedAt: string;
  completedAt: string;
  paidProviderCalls: 0;
  costUsd: 0;
  observations: DiscoveryObservationResult[];
  postings: DeduplicatedJobPosting[];
  counts: {
    totalCandidates: number;
    activeObservations: number;
    uniqueActivePostings: number;
    duplicateMergedCount: number;
    expiredCount: number;
    blockedCount: number;
    missingCount: number;
    errorCount: number;
  };
}

export class JobDiscoveryError extends Error {
  readonly errorCode: CanonicalErrorCode;
  readonly statusCode: number;
  readonly details: Record<string, unknown> | undefined;

  constructor(
    errorCode: CanonicalErrorCode,
    message: string,
    statusCode = 400,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'JobDiscoveryError';
    this.errorCode = errorCode;
    this.statusCode = statusCode;
    this.details = details;
  }
}
