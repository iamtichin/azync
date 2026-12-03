import type { Pool } from 'pg';
import { createPoolFromUrl } from './client.js';

export interface RoleCredentials {
  migratorPassword: string;
  apiRuntimePassword: string;
  workerRuntimePassword: string;
}

function escapeSqlLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

/**
 * Provision isolated PostgreSQL roles using a bootstrap/superuser pool:
 * - `migrator`: schema owner, NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
 * - `api_runtime`: non-owner DML-only role, NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
 * - `worker_runtime`: non-owner DML-only role, NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
 */
export async function provisionDatabaseRoles(
  bootstrapPool: Pool,
  creds: RoleCredentials,
): Promise<void> {
  const client = await bootstrapPool.connect();
  try {
    await client.query('BEGIN');

    const roles: Array<{ name: string; password: string }> = [
      { name: 'migrator', password: creds.migratorPassword },
      { name: 'api_runtime', password: creds.apiRuntimePassword },
      { name: 'worker_runtime', password: creds.workerRuntimePassword },
    ];

    for (const role of roles) {
      const pw = escapeSqlLiteral(role.password);
      await client.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${role.name}') THEN
            CREATE ROLE ${role.name} WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${pw};
          ELSE
            ALTER ROLE ${role.name} WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${pw};
          END IF;
        END
        $$;
      `);
    }

    // Lock down public schema: only migrator owns and can create objects; runtime roles get USAGE only.
    await client.query(`REVOKE ALL ON SCHEMA public FROM PUBLIC;`);
    await client.query(`ALTER SCHEMA public OWNER TO migrator;`);
    await client.query(`GRANT ALL ON SCHEMA public TO migrator;`);
    await client.query(`
      DO $$
      BEGIN
        EXECUTE format('GRANT CREATE ON DATABASE %I TO migrator', current_database());
      END
      $$;
    `);
    await client.query(`CREATE SCHEMA IF NOT EXISTS drizzle AUTHORIZATION migrator;`);
    await client.query(`CREATE SCHEMA IF NOT EXISTS pgboss AUTHORIZATION migrator;`);
    await client.query(`GRANT USAGE ON SCHEMA public TO api_runtime, worker_runtime;`);
    await client.query(`GRANT USAGE ON SCHEMA pgboss TO api_runtime, worker_runtime;`);

    // Allow runtime roles to perform DML on current and future tables created by migrator.
    await client.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO api_runtime, worker_runtime;`,
    );
    await client.query(
      `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO api_runtime, worker_runtime;`,
    );
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO api_runtime, worker_runtime;
    `);
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA public
      GRANT USAGE, SELECT ON SEQUENCES TO api_runtime, worker_runtime;
    `);
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA pgboss
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO api_runtime, worker_runtime;
    `);
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA pgboss
      GRANT USAGE, SELECT ON SEQUENCES TO api_runtime, worker_runtime;
    `);

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

function assertSafeIdentifier(schemaName: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(schemaName)) {
    throw new Error(`Invalid PostgreSQL schema identifier: ${schemaName}`);
  }
  return schemaName;
}

/**
 * Grant DML-only runtime privileges on all existing tables/sequences in the `pgboss` schema.
 * Must be executed by the `migrator` role after `pg-boss` schema initialization/migration.
 */
export async function grantPgbossRuntimePrivileges(
  migratorPool: Pool,
  schemaName = 'pgboss',
): Promise<void> {
  const safeSchema = assertSafeIdentifier(schemaName);
  const client = await migratorPool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`GRANT USAGE ON SCHEMA ${safeSchema} TO api_runtime, worker_runtime;`);
    await client.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${safeSchema} TO api_runtime, worker_runtime;`,
    );
    await client.query(
      `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${safeSchema} TO api_runtime, worker_runtime;`,
    );
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA ${safeSchema}
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO api_runtime, worker_runtime;
    `);
    await client.query(`
      ALTER DEFAULT PRIVILEGES FOR ROLE migrator IN SCHEMA ${safeSchema}
      GRANT USAGE, SELECT ON SEQUENCES TO api_runtime, worker_runtime;
    `);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Enforce that ONLY the `migrator` role initializes/migrates the `pgboss` schema,
 * then grant runtime DML privileges to `api_runtime` and `worker_runtime`.
 */
export async function migratePgbossSchema(
  migratorUrl: string,
  runMigration: (migratorUrl: string, schemaName: string) => Promise<void>,
  schemaName = 'pgboss',
): Promise<void> {
  const parsed = new URL(migratorUrl);
  if (decodeURIComponent(parsed.username) !== 'migrator') {
    throw new Error(`migratePgbossSchema requires the "migrator" role, got "${parsed.username}"`);
  }
  const safeSchema = assertSafeIdentifier(schemaName);
  await runMigration(migratorUrl, safeSchema);
  const pool = createPoolFromUrl(migratorUrl, 2);
  try {
    await grantPgbossRuntimePrivileges(pool, safeSchema);
  } finally {
    await pool.end();
  }
}
