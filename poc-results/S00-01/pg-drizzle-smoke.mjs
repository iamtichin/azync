import assert from 'node:assert/strict';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

const items = pgTable('s00_01_smoke_items', {
  id: integer('id').primaryKey(),
  label: text('label').notNull(),
});

const pool = new Pool({ connectionTimeoutMillis: 5000 });
try {
  const db = drizzle({ client: pool });
  const version = await pool.query('SHOW server_version');
  assert.match(version.rows[0].server_version, /^18\.7\b/);
  await pool.query('CREATE TABLE s00_01_smoke_items (id integer PRIMARY KEY, label text NOT NULL)');

  await assert.rejects(db.transaction(async (tx) => {
    await tx.insert(items).values({ id: 1, label: 'rollback' });
    tx.rollback();
  }), /Rollback/);
  assert.deepEqual(await db.select().from(items), []);

  await db.transaction(async (tx) => {
    await tx.insert(items).values({ id: 2, label: 'commit' });
  });
  assert.deepEqual(await db.select().from(items), [{ id: 2, label: 'commit' }]);
  console.log('PASS PostgreSQL 18.7 + pg + Drizzle: connect, rollback, commit, typed read');
} finally {
  await pool.end();
}
