import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { parseMigratorDbEnv, runMigrations, sanitizeErrorMessage } from '@azync/database';
import { initializePgbossAsMigrator } from '@azync/jobs';

const { Pool } = pg;

function escapeSqlLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

export function assertStagingRolePassword(name, value) {
  if (!value || !value.trim()) {
    throw new Error(`${name} is required and cannot be empty`);
  }
  if (/change_me|placeholder|<password>|your_password/i.test(value)) {
    throw new Error(`${name} contains a placeholder credential and was rejected`);
  }
  if (process.env.NODE_ENV === 'production' && value.startsWith('syn_')) {
    throw new Error(`${name} cannot use a synthetic syn_ password in production mode`);
  }
  return value;
}

export async function provisionStagingRoles({
  bootstrapUrl,
  migratorPassword,
  apiPassword,
  workerPassword,
}) {
  const pool = new Pool({ connectionString: bootstrapUrl, max: 2 });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const roles = [
      { name: 'migrator', password: migratorPassword },
      { name: 'api_runtime', password: apiPassword },
      { name: 'worker_runtime', password: workerPassword },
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

    await client.query('REVOKE ALL ON SCHEMA public FROM PUBLIC;');
    await client.query('ALTER SCHEMA public OWNER TO migrator;');
    await client.query('GRANT ALL ON SCHEMA public TO migrator;');
    await client.query(`
      DO $$
      BEGIN
        EXECUTE format('GRANT CREATE ON DATABASE %I TO migrator', current_database());
      END
      $$;
    `);
    await client.query('CREATE SCHEMA IF NOT EXISTS drizzle AUTHORIZATION migrator;');
    await client.query('GRANT USAGE ON SCHEMA public TO api_runtime, worker_runtime;');
    await client.query(
      'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO api_runtime, worker_runtime;',
    );
    await client.query(
      'GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO api_runtime, worker_runtime;',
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
    await pool.end();
  }
}

export async function runStagingMigration(env = process.env) {
  const migratorConfig = parseMigratorDbEnv(env);
  const bootstrapUrl = env.BOOTSTRAP_DATABASE_URL?.trim();

  if (bootstrapUrl) {
    const parsedMigrator = new URL(migratorConfig.databaseUrl);
    const migratorPassword = decodeURIComponent(parsedMigrator.password);
    const apiPassword = assertStagingRolePassword('API_RUNTIME_PASSWORD', env.API_RUNTIME_PASSWORD);
    const workerPassword = assertStagingRolePassword(
      'WORKER_RUNTIME_PASSWORD',
      env.WORKER_RUNTIME_PASSWORD,
    );
    await provisionStagingRoles({
      bootstrapUrl,
      migratorPassword,
      apiPassword,
      workerPassword,
    });
  }

  await runMigrations(migratorConfig.databaseUrl);
  await initializePgbossAsMigrator(migratorConfig.databaseUrl);

  if (env.AZYNC_SIMULATE_EXPAND_V2 === '1') {
    const pool = new Pool({ connectionString: migratorConfig.databaseUrl, max: 1 });
    try {
      await pool.query('ALTER TABLE job_runs ADD COLUMN IF NOT EXISTS staging_v2_note text;');
    } finally {
      await pool.end();
    }
  }

  return {
    database: migratorConfig.database,
    role: migratorConfig.role,
    expandedV2: env.AZYNC_SIMULATE_EXPAND_V2 === '1',
  };
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  runStagingMigration()
    .then((res) => {
      console.log(
        JSON.stringify({
          event: 'migrator.completed',
          database: res.database,
          role: res.role,
          expandedV2: res.expandedV2,
        }),
      );
    })
    .catch((err) => {
      console.error(`Staging migration failed: ${sanitizeErrorMessage(err)}`);
      process.exitCode = 1;
    });
}
