import type { Pool } from 'pg';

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
    await client.query(`GRANT USAGE ON SCHEMA public TO api_runtime, worker_runtime;`);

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

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
