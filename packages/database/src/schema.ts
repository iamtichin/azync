import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  displayName: text('display_name').notNull(),
  email: text('email').notNull().unique(),
  status: text('status').notNull().default('active'),
  accountEpoch: integer('account_epoch').notNull().default(1),
  fixtureVersion: text('fixture_version').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const syntheticItems = pgTable('synthetic_items', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  sequence: integer('sequence').notNull(),
  label: text('label').notNull(),
  fixtureVersion: text('fixture_version').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
});

export const usageReservations = pgTable('usage_reservations', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  operation: text('operation').notNull(),
  requestedUnits: integer('requested_units').notNull(),
  reservedUnits: integer('reserved_units').notNull(),
  status: text('status').notNull(),
  pricingVersion: text('pricing_version').notNull(),
  payloadHash: text('payload_hash').notNull(),
  traceId: text('trace_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const usageEvents = pgTable('usage_events', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  reservationId: text('reservation_id').references(() => usageReservations.id, {
    onDelete: 'set null',
  }),
  idempotencyKey: text('idempotency_key').notNull().unique(),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  measurementState: text('measurement_state').notNull(),
  inputTokens: integer('input_tokens'),
  outputTokens: integer('output_tokens'),
  totalUnits: integer('total_units'),
  pricingVersion: text('pricing_version').notNull(),
  traceId: text('trace_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
});

export const auditEvents = pgTable('audit_events', {
  id: text('id').primaryKey(),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'set null' }),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  outcome: text('outcome').notNull(),
  reasonCode: text('reason_code'),
  requestId: text('request_id'),
  traceId: text('trace_id'),
  maskedPayload: jsonb('masked_payload').$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
});

export type JobRunStatus =
  | 'queued'
  | 'running'
  | 'waiting_input'
  | 'waiting_approval'
  | 'succeeded'
  | 'partial'
  | 'failed'
  | 'cancelled';

export type ApprovalState = 'none' | 'pending' | 'approved' | 'stale' | 'rejected';

export type ScheduleStatus = 'active' | 'paused' | 'revoked';

export type ScheduleTriggerType = 'scheduled' | 'manual';

export const jobRuns = pgTable(
  'job_runs',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    runType: text('run_type').notNull(),
    status: text('status').$type<JobRunStatus>().notNull(),
    version: integer('version').notNull().default(1),
    idempotencyKey: text('idempotency_key').notNull(),
    leaseOwner: text('lease_owner'),
    leaseToken: text('lease_token'),
    leaseExpiresAt: timestamp('lease_expires_at', { withTimezone: true }),
    heartbeatAt: timestamp('heartbeat_at', { withTimezone: true }),
    attemptCount: integer('attempt_count').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(3),
    approvalVersion: integer('approval_version').notNull().default(0),
    approvalState: text('approval_state').$type<ApprovalState>().notNull().default('none'),
    consentVersion: integer('consent_version').notNull().default(1),
    consentRevokedAt: timestamp('consent_revoked_at', { withTimezone: true }),
    payloadAllowlist: jsonb('payload_allowlist').$type<Record<string, unknown>>().notNull(),
    resultSummary: jsonb('result_summary').$type<Record<string, unknown>>(),
    errorCode: text('error_code'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('job_runs_account_idempotency_idx').on(table.accountId, table.idempotencyKey),
  ],
);

export const jobCheckpoints = pgTable(
  'job_checkpoints',
  {
    id: text('id').primaryKey(),
    jobRunId: text('job_run_id')
      .notNull()
      .references(() => jobRuns.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    stepKey: text('step_key').notNull(),
    attempt: integer('attempt').notNull(),
    status: text('status').notNull(),
    artifactPath: text('artifact_path'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [uniqueIndex('job_checkpoints_run_step_idx').on(table.jobRunId, table.stepKey)],
);

export const scheduleDefinitions = pgTable('schedule_definitions', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  timezoneIana: text('timezone_iana').notNull(),
  localHour: integer('local_hour').notNull(),
  localMinute: integer('local_minute').notNull(),
  status: text('status').$type<ScheduleStatus>().notNull(),
  version: integer('version').notNull().default(1),
  nextRunAt: timestamp('next_run_at', { withTimezone: true }).notNull(),
  lastEnqueuedAt: timestamp('last_enqueued_at', { withTimezone: true }),
  lastOccurrenceKey: text('last_occurrence_key'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const scheduleOccurrences = pgTable(
  'schedule_occurrences',
  {
    id: text('id').primaryKey(),
    scheduleId: text('schedule_id')
      .notNull()
      .references(() => scheduleDefinitions.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    occurrenceKey: text('occurrence_key').notNull(),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }).notNull(),
    coalescedFromCount: integer('coalesced_from_count').notNull().default(0),
    triggerType: text('trigger_type').$type<ScheduleTriggerType>().notNull(),
    jobRunId: text('job_run_id')
      .notNull()
      .references(() => jobRuns.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('schedule_occurrences_schedule_key_idx').on(
      table.scheduleId,
      table.occurrenceKey,
    ),
  ],
);

export const rateLimitBuckets = pgTable('rate_limit_buckets', {
  key: text('key').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
  count: integer('count').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const authUsers = pgTable('auth_user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'set null' }),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const authSessions = pgTable('auth_session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
});

export const authAccounts = pgTable('auth_account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => authUsers.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const authVerifications = pgTable('auth_verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }),
});

export type AgentFormCheckpointStatus =
  | 'waiting_input'
  | 'answered'
  | 'stale'
  | 'unsupported_fallback';

export type AgentToolExecutionOutcome = 'succeeded' | 'denied' | 'failed';

export const agentFormCheckpoints = pgTable(
  'agent_form_checkpoints',
  {
    id: text('id').primaryKey(),
    jobRunId: text('job_run_id')
      .notNull()
      .references(() => jobRuns.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    formId: text('form_id').notNull(),
    schemaVersion: text('schema_version').notNull(),
    revision: integer('revision').notNull().default(1),
    profileVersion: integer('profile_version').notNull().default(1),
    status: text('status').$type<AgentFormCheckpointStatus>().notNull(),
    formSchema: jsonb('form_schema').$type<Record<string, unknown>>().notNull(),
    knownFacts: jsonb('known_facts').$type<Record<string, unknown>>().notNull(),
    answers: jsonb('answers').$type<Record<string, unknown>>().notNull(),
    skippedFieldIds: jsonb('skipped_field_ids').$type<string[]>().notNull(),
    staleReason: text('stale_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('agent_form_checkpoints_run_form_idx').on(table.jobRunId, table.formId),
  ],
);

export const agentToolExecutions = pgTable(
  'agent_tool_executions',
  {
    id: text('id').primaryKey(),
    jobRunId: text('job_run_id')
      .notNull()
      .references(() => jobRuns.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    idempotencyKey: text('idempotency_key').notNull(),
    workflow: text('workflow').notNull(),
    toolName: text('tool_name').notNull(),
    payloadHash: text('payload_hash').notNull(),
    outcome: text('outcome').$type<AgentToolExecutionOutcome>().notNull(),
    reasonCode: text('reason_code'),
    approvalVersion: integer('approval_version').notNull().default(0),
    consentVersion: integer('consent_version').notNull().default(1),
    maskedArgs: jsonb('masked_args').$type<Record<string, unknown>>().notNull(),
    maskedOutput: jsonb('masked_output').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('agent_tool_executions_account_idempotency_idx').on(
      table.accountId,
      table.idempotencyKey,
    ),
  ],
);

export type CvArtifactStatus = 'ready' | 'purged' | 'failed';

export const cvDrafts = pgTable('cv_drafts', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  templateId: text('template_id').notNull(),
  templateVersion: text('template_version').notNull(),
  title: text('title').notNull(),
  profileData: jsonb('profile_data').$type<Record<string, unknown>>().notNull(),
  revisionCounter: integer('revision_counter').notNull().default(1),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const documentKits = pgTable('document_kits', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  jobRunId: text('job_run_id').references(() => jobRuns.id, { onDelete: 'set null' }),
  targetRole: text('target_role').notNull(),
  targetCompany: text('target_company').notNull(),
  verifiedEvidence: jsonb('verified_evidence').$type<Record<string, unknown>[]>().notNull(),
  claims: jsonb('claims').$type<Record<string, unknown>[]>().notNull(),
  kitChecksum: text('kit_checksum').notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const cvRevisions = pgTable(
  'cv_revisions',
  {
    id: text('id').primaryKey(),
    draftId: text('draft_id')
      .notNull()
      .references(() => cvDrafts.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    kitId: text('kit_id').references(() => documentKits.id, { onDelete: 'set null' }),
    jobRunId: text('job_run_id').references(() => jobRuns.id, { onDelete: 'set null' }),
    revisionNumber: integer('revision_number').notNull(),
    templateId: text('template_id').notNull(),
    templateVersion: text('template_version').notNull(),
    snapshotData: jsonb('snapshot_data').$type<Record<string, unknown>>().notNull(),
    snapshotChecksum: text('snapshot_checksum').notNull(),
    approvalVersion: integer('approval_version').notNull().default(0),
    consentVersion: integer('consent_version').notNull().default(1),
    isApproved: boolean('is_approved').notNull().default(false),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [uniqueIndex('cv_revisions_draft_rev_idx').on(table.draftId, table.revisionNumber)],
);

export const cvArtifacts = pgTable(
  'cv_artifacts',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    revisionId: text('revision_id')
      .notNull()
      .references(() => cvRevisions.id, { onDelete: 'cascade' }),
    jobRunId: text('job_run_id').references(() => jobRuns.id, { onDelete: 'set null' }),
    idempotencyKey: text('idempotency_key').notNull(),
    templateId: text('template_id').notNull(),
    templateVersion: text('template_version').notNull(),
    revisionNumber: integer('revision_number').notNull(),
    snapshotChecksum: text('snapshot_checksum').notNull(),
    pdfChecksum: text('pdf_checksum').notNull(),
    byteSize: integer('byte_size').notNull(),
    pageCount: integer('page_count').notNull(),
    storageKey: text('storage_key').notNull(),
    status: text('status').$type<CvArtifactStatus>().notNull(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('cv_artifacts_account_idempotency_idx').on(
      table.accountId,
      table.idempotencyKey,
    ),
    uniqueIndex('cv_artifacts_revision_idx').on(table.revisionId),
  ],
);

export type AccountRow = typeof accounts.$inferSelect;
export type NewAccountRow = typeof accounts.$inferInsert;
export type SyntheticItemRow = typeof syntheticItems.$inferSelect;
export type NewSyntheticItemRow = typeof syntheticItems.$inferInsert;
export type UsageReservationRow = typeof usageReservations.$inferSelect;
export type NewUsageReservationRow = typeof usageReservations.$inferInsert;
export type UsageEventRow = typeof usageEvents.$inferSelect;
export type NewUsageEventRow = typeof usageEvents.$inferInsert;
export type AuditEventRow = typeof auditEvents.$inferSelect;
export type NewAuditEventRow = typeof auditEvents.$inferInsert;
export type JobRunRow = typeof jobRuns.$inferSelect;
export type NewJobRunRow = typeof jobRuns.$inferInsert;
export type JobCheckpointRow = typeof jobCheckpoints.$inferSelect;
export type NewJobCheckpointRow = typeof jobCheckpoints.$inferInsert;
export type ScheduleDefinitionRow = typeof scheduleDefinitions.$inferSelect;
export type NewScheduleDefinitionRow = typeof scheduleDefinitions.$inferInsert;
export type ScheduleOccurrenceRow = typeof scheduleOccurrences.$inferSelect;
export type NewScheduleOccurrenceRow = typeof scheduleOccurrences.$inferInsert;
export type RateLimitBucketRow = typeof rateLimitBuckets.$inferSelect;
export type NewRateLimitBucketRow = typeof rateLimitBuckets.$inferInsert;
export type AuthUserRow = typeof authUsers.$inferSelect;
export type NewAuthUserRow = typeof authUsers.$inferInsert;
export type AuthSessionRow = typeof authSessions.$inferSelect;
export type NewAuthSessionRow = typeof authSessions.$inferInsert;
export type AuthAccountRow = typeof authAccounts.$inferSelect;
export type NewAuthAccountRow = typeof authAccounts.$inferInsert;
export type AuthVerificationRow = typeof authVerifications.$inferSelect;
export type NewAuthVerificationRow = typeof authVerifications.$inferInsert;
export type AgentFormCheckpointRow = typeof agentFormCheckpoints.$inferSelect;
export type NewAgentFormCheckpointRow = typeof agentFormCheckpoints.$inferInsert;
export type AgentToolExecutionRow = typeof agentToolExecutions.$inferSelect;
export type NewAgentToolExecutionRow = typeof agentToolExecutions.$inferInsert;
export type CvDraftRow = typeof cvDrafts.$inferSelect;
export type NewCvDraftRow = typeof cvDrafts.$inferInsert;
export type DocumentKitRow = typeof documentKits.$inferSelect;
export type NewDocumentKitRow = typeof documentKits.$inferInsert;
export type CvRevisionRow = typeof cvRevisions.$inferSelect;
export type NewCvRevisionRow = typeof cvRevisions.$inferInsert;
export type CvArtifactRow = typeof cvArtifacts.$inferSelect;
export type NewCvArtifactRow = typeof cvArtifacts.$inferInsert;

export type JobSourceRightsStatus = 'permitted' | 'blocked';
export type JobSourceFetchMode = 'json_ld' | 'semantic_html' | 'sandbox_browser';
export type JobPostingStatus = 'active' | 'expired';
export type JobObservationOutcome = 'active' | 'expired' | 'blocked' | 'missing' | 'error';

export const jobSources = pgTable('job_sources', {
  sourceKey: text('source_key').primaryKey(),
  displayName: text('display_name').notNull(),
  rightsStatus: text('rights_status').$type<JobSourceRightsStatus>().notNull(),
  fetchMode: text('fetch_mode').$type<JobSourceFetchMode>().notNull(),
  allowedFields: jsonb('allowed_fields').$type<string[]>().notNull(),
  maxPagesPerRun: integer('max_pages_per_run').notNull(),
  maxCostUsd: integer('max_cost_usd').notNull().default(0),
  paidProviderCallsAllowed: integer('paid_provider_calls_allowed').notNull().default(0),
  termsNote: text('terms_note').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const discoveryRuns = pgTable('discovery_runs', {
  id: text('id').primaryKey(),
  accountId: text('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  jobRunId: text('job_run_id').references(() => jobRuns.id, { onDelete: 'set null' }),
  queryMatrixVersion: text('query_matrix_version').notNull(),
  status: text('status').notNull(),
  paidProviderCalls: integer('paid_provider_calls').notNull().default(0),
  costUsd: integer('cost_usd').notNull().default(0),
  totalCandidates: integer('total_candidates').notNull().default(0),
  uniqueActiveCount: integer('unique_active_count').notNull().default(0),
  expiredCount: integer('expired_count').notNull().default(0),
  blockedCount: integer('blocked_count').notNull().default(0),
  missingCount: integer('missing_count').notNull().default(0),
  errorCount: integer('error_count').notNull().default(0),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

export const jobPostings = pgTable(
  'job_postings',
  {
    id: text('id').primaryKey(),
    primarySourceKey: text('primary_source_key')
      .notNull()
      .references(() => jobSources.sourceKey, { onDelete: 'restrict' }),
    canonicalUrl: text('canonical_url').notNull(),
    contentHash: text('content_hash').notNull(),
    status: text('status').$type<JobPostingStatus>().notNull(),
    title: text('title').notNull(),
    company: text('company').notNull(),
    location: text('location').notNull(),
    salaryText: text('salary_text'),
    employmentType: text('employment_type'),
    postedAt: text('posted_at'),
    validThrough: text('valid_through'),
    description: text('description').notNull(),
    quarantinedDirectives: jsonb('quarantined_directives').$type<string[]>().notNull(),
    mergedFromCount: integer('merged_from_count').notNull().default(1),
    firstSeenAt: timestamp('first_seen_at', { withTimezone: true }).notNull(),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('job_postings_canonical_url_idx').on(table.canonicalUrl),
    uniqueIndex('job_postings_source_canonical_idx').on(table.primarySourceKey, table.canonicalUrl),
  ],
);

export const jobObservations = pgTable(
  'job_observations',
  {
    id: text('id').primaryKey(),
    discoveryRunId: text('discovery_run_id')
      .notNull()
      .references(() => discoveryRuns.id, { onDelete: 'cascade' }),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    sourceKey: text('source_key')
      .notNull()
      .references(() => jobSources.sourceKey, { onDelete: 'restrict' }),
    postingId: text('posting_id').references(() => jobPostings.id, { onDelete: 'set null' }),
    queryId: text('query_id').notNull(),
    candidateId: text('candidate_id').notNull(),
    fetchedUrl: text('fetched_url').notNull(),
    canonicalUrl: text('canonical_url').notNull(),
    rawHash: text('raw_hash').notNull(),
    fetchMode: text('fetch_mode').$type<JobSourceFetchMode>().notNull(),
    outcome: text('outcome').$type<JobObservationOutcome>().notNull(),
    blockedReason: text('blocked_reason'),
    errorCode: text('error_code'),
    fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('job_observations_run_candidate_idx').on(
      table.discoveryRunId,
      table.candidateId,
    ),
    uniqueIndex('job_observations_source_fetched_run_idx').on(
      table.sourceKey,
      table.fetchedUrl,
      table.discoveryRunId,
    ),
  ],
);

export type JobSourceRow = typeof jobSources.$inferSelect;
export type NewJobSourceRow = typeof jobSources.$inferInsert;
export type DiscoveryRunRow = typeof discoveryRuns.$inferSelect;
export type NewDiscoveryRunRow = typeof discoveryRuns.$inferInsert;
export type JobPostingRow = typeof jobPostings.$inferSelect;
export type NewJobPostingRow = typeof jobPostings.$inferInsert;
export type JobObservationRow = typeof jobObservations.$inferSelect;
export type NewJobObservationRow = typeof jobObservations.$inferInsert;

export type DeletionLedgerStatus = 'in_progress' | 'reconcile_required' | 'completed';

export const accountEncryptedPayloads = pgTable(
  'account_encrypted_payloads',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    fieldName: text('field_name').notNull(),
    keyVersion: text('key_version').notNull(),
    envelope: jsonb('envelope').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('account_encrypted_payloads_account_field_idx').on(
      table.accountId,
      table.fieldName,
    ),
  ],
);

/**
 * Immutable deletion tombstone ledger. Deliberately has NO foreign-key cascade to `accounts`
 * so tombstones survive synthetic snapshot/backup restore and block resurrected accounts.
 */
export const deletionLedger = pgTable('deletion_ledger', {
  accountId: text('account_id').primaryKey(),
  accountEpoch: integer('account_epoch').notNull(),
  status: text('status').$type<DeletionLedgerStatus>().notNull(),
  reason: text('reason').notNull(),
  dbPurgedAt: timestamp('db_purged_at', { withTimezone: true }),
  storagePurgedAt: timestamp('storage_purged_at', { withTimezone: true }),
  processorPurgedAt: timestamp('processor_purged_at', { withTimezone: true }),
  reconcileErrorCode: text('reconcile_error_code'),
  requestedAt: timestamp('requested_at', { withTimezone: true }).notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export type AccountEncryptedPayloadRow = typeof accountEncryptedPayloads.$inferSelect;
export type NewAccountEncryptedPayloadRow = typeof accountEncryptedPayloads.$inferInsert;
export type DeletionLedgerRow = typeof deletionLedger.$inferSelect;
export type NewDeletionLedgerRow = typeof deletionLedger.$inferInsert;

export type DeviceBindingStatus = 'active' | 'revoked' | 'stale';
export type DevicePlatform = 'android_fcm' | 'android_synthetic';
export type NotificationOutboxStatus =
  | 'pending'
  | 'dispatched'
  | 'delivered_to_provider'
  | 'failed'
  | 'dead_letter'
  | 'skipped_revoked';

export const deviceBindings = pgTable(
  'device_bindings',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    deviceId: text('device_id').notNull(),
    installationId: text('installation_id').notNull(),
    pushToken: text('push_token').notNull(),
    platform: text('platform').$type<DevicePlatform>().notNull().default('android_synthetic'),
    status: text('status').$type<DeviceBindingStatus>().notNull().default('active'),
    accountEpoch: integer('account_epoch').notNull().default(1),
    osPermissionGranted: boolean('os_permission_granted').notNull().default(false),
    pushConsentEnabled: boolean('push_consent_enabled').notNull().default(true),
    revokedReason: text('revoked_reason'),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('device_bindings_account_device_idx').on(table.accountId, table.deviceId),
    index('device_bindings_push_token_idx').on(table.pushToken),
  ],
);

export const notifications = pgTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    jobRunId: text('job_run_id').references(() => jobRuns.id, { onDelete: 'set null' }),
    dedupKey: text('dedup_key').notNull(),
    eventType: text('event_type').notNull(),
    targetRoute: text('target_route').notNull(),
    revision: integer('revision').notNull(),
    accountEpoch: integer('account_epoch').notNull().default(1),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('notifications_account_dedup_idx').on(table.accountId, table.dedupKey),
    index('notifications_account_revision_idx').on(table.accountId, table.revision),
  ],
);

export const notificationDeliveries = pgTable(
  'notification_deliveries',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    notificationId: text('notification_id')
      .notNull()
      .references(() => notifications.id, { onDelete: 'cascade' }),
    bindingId: text('binding_id').references(() => deviceBindings.id, { onDelete: 'set null' }),
    dedupKey: text('dedup_key').notNull(),
    status: text('status').$type<NotificationOutboxStatus>().notNull().default('pending'),
    attemptCount: integer('attempt_count').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(5),
    providerMessageId: text('provider_message_id'),
    lastErrorCode: text('last_error_code'),
    nextRetryAt: timestamp('next_retry_at', { withTimezone: true }),
    dispatchedAt: timestamp('dispatched_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('notification_deliveries_account_dedup_idx').on(table.accountId, table.dedupKey),
    index('notification_deliveries_status_idx').on(table.status),
  ],
);

/**
 * Non-PII SHA-256 push token / installationId ownership claims (`P06.3`).
 * Prevents cross-account push leakage on shared devices under RLS when a prior
 * session expired or force-stopped before calling `/revoke`.
 */
export const devicePushClaims = pgTable(
  'device_push_claims',
  {
    claimHash: text('claim_hash').primaryKey(),
    ownerAccountId: text('owner_account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    ownerBindingId: text('owner_binding_id')
      .notNull()
      .references(() => deviceBindings.id, { onDelete: 'cascade' }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    index('device_push_claims_account_idx').on(table.ownerAccountId),
    index('device_push_claims_binding_idx').on(table.ownerBindingId),
  ],
);

export type DeviceBindingRow = typeof deviceBindings.$inferSelect;
export type NewDeviceBindingRow = typeof deviceBindings.$inferInsert;
export type DevicePushClaimRow = typeof devicePushClaims.$inferSelect;
export type NewDevicePushClaimRow = typeof devicePushClaims.$inferInsert;
export type NotificationRow = typeof notifications.$inferSelect;
export type NewNotificationRow = typeof notifications.$inferInsert;
export type NotificationDeliveryRow = typeof notificationDeliveries.$inferSelect;
export type NewNotificationDeliveryRow = typeof notificationDeliveries.$inferInsert;

export const accountOnboardingStates = pgTable('account_onboarding_states', {
  accountId: text('account_id')
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  currentStep: text('current_step').notNull().default('E03'),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  skippedSteps: jsonb('skipped_steps').$type<string[]>().notNull().default([]),
  careerGoal: jsonb('career_goal').$type<Record<string, unknown> | null>(),
  careerContext: jsonb('career_context').$type<Record<string, unknown> | null>(),
  agentDraft: jsonb('agent_draft').$type<Record<string, unknown> | null>(),
  notificationChoice: text('notification_choice').notNull().default('unset'),
  version: integer('version').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export type AccountOnboardingStateRow = typeof accountOnboardingStates.$inferSelect;
export type NewAccountOnboardingStateRow = typeof accountOnboardingStates.$inferInsert;

export const careerProfiles = pgTable('career_profiles', {
  accountId: text('account_id')
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  profileVersion: integer('profile_version').notNull().default(1),
  fullName: text('full_name'),
  contactEmail: text('contact_email'),
  phone: text('phone'),
  headline: text('headline'),
  location: text('location'),
  summary: text('summary'),
  education: jsonb('education').$type<Record<string, unknown>[]>().notNull().default([]),
  links: jsonb('links').$type<Record<string, unknown>[]>().notNull().default([]),
  careerGoal: jsonb('career_goal').$type<Record<string, unknown> | null>(),
  hydratedFromOnboardingAt: timestamp('hydrated_from_onboarding_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
});

export const profileSkills = pgTable(
  'profile_skills',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    proficiency: text('proficiency').notNull().default('unknown'),
    evidenceIds: jsonb('evidence_ids').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('profile_skills_account_idx').on(table.accountId)],
);

export const profileProjects = pgTable(
  'profile_projects',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    role: text('role').notNull(),
    contribution: text('contribution').notNull(),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    repoUrl: text('repo_url'),
    demoUrl: text('demo_url'),
    startDate: text('start_date'),
    endDate: text('end_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('profile_projects_account_idx').on(table.accountId)],
);

export const profileExperiences = pgTable(
  'profile_experiences',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    company: text('company').notNull(),
    title: text('title').notNull(),
    achievements: text('achievements').notNull(),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    startDate: text('start_date'),
    endDate: text('end_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('profile_experiences_account_idx').on(table.accountId)],
);

export const savedJobs = pgTable(
  'saved_jobs',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    jobPostingId: text('job_posting_id')
      .notNull()
      .references(() => jobPostings.id, { onDelete: 'cascade' }),
    savedAt: timestamp('saved_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex('saved_jobs_account_job_idx').on(table.accountId, table.jobPostingId),
  ],
);

export type CareerProfileRow = typeof careerProfiles.$inferSelect;
export type NewCareerProfileRow = typeof careerProfiles.$inferInsert;
export type ProfileSkillRow = typeof profileSkills.$inferSelect;
export type NewProfileSkillRow = typeof profileSkills.$inferInsert;
export type ProfileProjectRow = typeof profileProjects.$inferSelect;
export type NewProfileProjectRow = typeof profileProjects.$inferInsert;
export type ProfileExperienceRow = typeof profileExperiences.$inferSelect;
export type NewProfileExperienceRow = typeof profileExperiences.$inferInsert;
export type SavedJobRow = typeof savedJobs.$inferSelect;
export type NewSavedJobRow = typeof savedJobs.$inferInsert;
