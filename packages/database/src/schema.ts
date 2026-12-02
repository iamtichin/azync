import { integer, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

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
