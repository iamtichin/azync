import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import {
  accounts,
  createPoolFromUrl,
  createRuntimeDbConnection,
  runMigrations,
  syntheticItems,
  withAccountRls,
  type DbConnection,
} from '@azync/database';
import { loadSyntheticAccountsFixture } from '../fixtures/index.js';
import { ControlledClock } from '../support/clock.js';
import { startIsolatedPostgres, type IsolatedPostgresHarness } from '../support/pg-testcontainer.js';
import { seedSyntheticAccounts } from '../support/seed.js';

describe('PostgreSQL 18.7 Testcontainers harness (P10.2, P10.6, P08.3)', () => {
  let harness: IsolatedPostgresHarness;
  let apiConn: DbConnection;
  let workerConn: DbConnection;

  beforeAll(async () => {
    harness = await startIsolatedPostgres();
    apiConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', API_DATABASE_URL: harness.urls.apiRuntime },
      'api_runtime',
    );
    workerConn = createRuntimeDbConnection(
      { NODE_ENV: 'test', WORKER_DATABASE_URL: harness.urls.workerRuntime },
      'worker_runtime',
    );
  }, 120_000);

  afterAll(async () => {
    await apiConn?.close();
    await workerConn?.close();
    await harness?.stop();
  }, 60_000);

  it('runs PostgreSQL 18.7 and applies Drizzle Kit migrations idempotently', async () => {
    const versionRes = await apiConn.pool.query<{ server_version: string }>('SHOW server_version');
    expect(versionRes.rows[0]?.server_version).toMatch(/^18\.7\b/);

    const migratorPool = createPoolFromUrl(harness.urls.migrator, 1);
    try {
      const migrationsBefore = await migratorPool.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM drizzle.__drizzle_migrations',
      );
      expect(Number(migrationsBefore.rows[0]?.count)).toBeGreaterThanOrEqual(1);

      await expect(runMigrations(harness.urls.migrator)).resolves.toBeUndefined();

      const migrationsAfter = await migratorPool.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM drizzle.__drizzle_migrations',
      );
      expect(migrationsAfter.rows[0]?.count).toBe(migrationsBefore.rows[0]?.count);
    } finally {
      await migratorPool.end();
    }

    // Negative: runMigrations MUST reject non-migrator URLs
    await expect(runMigrations(harness.urls.apiRuntime)).rejects.toThrow(
      /requires the "migrator" role/,
    );
    await expect(runMigrations(harness.urls.workerRuntime)).rejects.toThrow(
      /requires the "migrator" role/,
    );
  });

  it('seeds versioned two-account synthetic fixtures idempotently with a controlled clock', async () => {
    const { fixture, sha256 } = loadSyntheticAccountsFixture();
    expect(fixture.version).toBe('1.0.0');
    expect(fixture.seed).toBe(20261202);
    expect(sha256).toMatch(/^[a-f0-9]{64}$/);

    // Negative ControlledClock inputs must fail closed
    expect(() => new ControlledClock('not-an-iso-date')).toThrow(/Invalid initial clock timestamp/);
    const clock = new ControlledClock('2026-12-02T00:00:00.000Z');
    expect(() => clock.advanceByMs(-1)).toThrow(/non-negative finite number/);
    expect(() => clock.advanceByMs(Number.NaN)).toThrow(/non-negative finite number/);
    expect(() => clock.setNow('invalid-date')).toThrow(/Invalid clock timestamp/);

    const first = await seedSyntheticAccounts(apiConn.db, clock);
    const second = await seedSyntheticAccounts(apiConn.db, clock);

    expect(first.fixtureSha256).toBe(sha256);
    expect(second.accountCount).toBe(2);
    expect(second.itemCount).toBe(4);

    const allAccounts = await apiConn.db.select().from(accounts);
    const alphaItems = await withAccountRls(apiConn.db, 'acct_alpha', (tx) =>
      tx.select().from(syntheticItems),
    );
    const betaItems = await withAccountRls(apiConn.db, 'acct_beta', (tx) =>
      tx.select().from(syntheticItems),
    );
    expect(allAccounts.map((a) => a.id).sort()).toEqual(['acct_alpha', 'acct_beta']);
    expect([...alphaItems, ...betaItems]).toHaveLength(4);

    const alphaBefore = allAccounts.find((a) => a.id === 'acct_alpha');
    const betaBefore = allAccounts.find((a) => a.id === 'acct_beta');
    expect(alphaBefore?.createdAt.toISOString()).toBe('2026-12-02T00:00:00.000Z');
    expect(alphaBefore?.updatedAt.toISOString()).toBe('2026-12-02T00:00:00.000Z');
    expect(betaBefore?.createdAt.toISOString()).toBe('2026-12-02T00:00:01.000Z');
    expect(betaBefore?.updatedAt.toISOString()).toBe('2026-12-02T00:00:01.000Z');

    clock.advanceByMs(60_000);
    expect(clock.toIso()).toBe('2026-12-02T00:01:00.000Z');

    await seedSyntheticAccounts(apiConn.db, clock);
    const [alphaAfter] = await apiConn.db
      .select()
      .from(accounts)
      .where(eq(accounts.id, 'acct_alpha'));
    expect(alphaAfter?.createdAt.toISOString()).toBe('2026-12-02T00:00:00.000Z');
    expect(alphaAfter?.updatedAt.toISOString()).toBe('2026-12-02T00:01:00.000Z');
  });

  it('persists zero rows on transaction rollback using non-owner runtime role', async () => {
    await expect(
      apiConn.db.transaction(async (tx) => {
        await tx.insert(accounts).values({
          id: 'acct_rollback_only',
          slug: 'rollback-only',
          displayName: 'Rollback Only',
          email: 'rollback.only@example.invalid',
          status: 'active',
          fixtureVersion: '1.0.0',
          createdAt: new Date('2026-12-02T00:00:00.000Z'),
          updatedAt: new Date('2026-12-02T00:00:00.000Z'),
        });
        tx.rollback();
      }),
    ).rejects.toThrow(/Rollback/);

    const found = await apiConn.db
      .select()
      .from(accounts)
      .where(eq(accounts.id, 'acct_rollback_only'));
    expect(found).toHaveLength(0);
  });

  it('enforces database role isolation: migrator owns tables, runtime roles allow DML and deny DDL/escalation', async () => {
    const roleRows = await apiConn.pool.query<{
      rolname: string;
      rolsuper: boolean;
      rolcreatedb: boolean;
      rolcreaterole: boolean;
      rolbypassrls: boolean;
    }>(
      `SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls
       FROM pg_roles
       WHERE rolname IN ('migrator', 'api_runtime', 'worker_runtime')
       ORDER BY rolname`,
    );

    expect(roleRows.rows).toEqual([
      {
        rolname: 'api_runtime',
        rolsuper: false,
        rolcreatedb: false,
        rolcreaterole: false,
        rolbypassrls: false,
      },
      {
        rolname: 'migrator',
        rolsuper: false,
        rolcreatedb: false,
        rolcreaterole: false,
        rolbypassrls: false,
      },
      {
        rolname: 'worker_runtime',
        rolsuper: false,
        rolcreatedb: false,
        rolcreaterole: false,
        rolbypassrls: false,
      },
    ]);

    const ownerRows = await apiConn.pool.query<{ tablename: string; tableowner: string }>(
      `SELECT tablename, tableowner FROM pg_tables
       WHERE schemaname = 'public' AND tablename IN ('accounts', 'synthetic_items')
       ORDER BY tablename`,
    );
    expect(ownerRows.rows).toEqual([
      { tablename: 'accounts', tableowner: 'migrator' },
      { tablename: 'synthetic_items', tableowner: 'migrator' },
    ]);

    // Worker runtime can perform DML on app tables under transaction-scoped RLS
    await withAccountRls(workerConn.db, 'acct_beta', async (tx) => {
      await tx.insert(syntheticItems).values({
        id: 'item_worker_dml_test',
        accountId: 'acct_beta',
        sequence: 99,
        label: 'Worker DML test',
        fixtureVersion: '1.0.0',
        createdAt: new Date('2026-12-02T00:00:00.000Z'),
      });
      const inserted = await tx
        .select()
        .from(syntheticItems)
        .where(eq(syntheticItems.id, 'item_worker_dml_test'));
      expect(inserted).toHaveLength(1);
      await tx
        .delete(syntheticItems)
        .where(eq(syntheticItems.id, 'item_worker_dml_test'));
    });

    // Runtime roles MUST NOT execute DDL, privilege escalation, or access drizzle schema/table
    for (const pool of [apiConn.pool, workerConn.pool]) {
      const schemaPriv = await pool.query<{ has_usage: boolean }>(
        `SELECT has_schema_privilege(current_user, 'drizzle', 'USAGE') AS has_usage`,
      );
      expect(schemaPriv.rows[0]?.has_usage).toBe(false);
      await expect(pool.query('SELECT * FROM drizzle.__drizzle_migrations')).rejects.toThrow();
      await expect(
        pool.query(`INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ('rogue', 0)`),
      ).rejects.toThrow();
      await expect(pool.query('DELETE FROM drizzle.__drizzle_migrations')).rejects.toThrow();
      await expect(pool.query('CREATE TABLE public.forbidden_ddl (id int)')).rejects.toThrow();
      await expect(
        pool.query('ALTER TABLE public.accounts ADD COLUMN forbidden text'),
      ).rejects.toThrow();
      await expect(pool.query('DROP TABLE public.synthetic_items')).rejects.toThrow();
      await expect(pool.query('CREATE ROLE rogue_user')).rejects.toThrow();
      await expect(pool.query('ALTER ROLE api_runtime WITH SUPERUSER')).rejects.toThrow();
    }
  });
});
