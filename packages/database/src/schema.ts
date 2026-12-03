import { integer, jsonb, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  displayName: text('display_name').notNull(),
  email: text('email').notNull().unique(),
  status: text('status').notNull().default('active'),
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
