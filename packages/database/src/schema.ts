import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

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

export type AccountRow = typeof accounts.$inferSelect;
export type NewAccountRow = typeof accounts.$inferInsert;
export type SyntheticItemRow = typeof syntheticItems.$inferSelect;
export type NewSyntheticItemRow = typeof syntheticItems.$inferInsert;
