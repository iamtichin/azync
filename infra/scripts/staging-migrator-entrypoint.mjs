import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createPoolFromUrl,
  parseMigratorDbEnv,
  provisionDatabaseRoles,
  runMigrations,
  sanitizeErrorMessage,
} from '@azync/database';
import { initializePgbossAsMigrator } from '@azync/jobs';

const PLACEHOLDER_PATTERNS = [/change_me/i, /placeholder/i, /\btodo\b/i, /<password>/i, /your_password/i];

export function assertStagingRolePassword(name, value, nodeEnv = process.env.NODE_ENV) {
  if (!value || !value.trim()) {
    throw new Error(`${name} is required and cannot be empty`);
  }
  if (PLACEHOLDER_PATTERNS.some((p) => p.test(value))) {
    throw new Error(`${name} contains a placeholder credential and was rejected`);
  }
  if (nodeEnv === 'production' && value.startsWith('syn_')) {
    throw new Error(`${name} cannot use a synthetic syn_ password in production mode`);
  }
  return value;
}

export function assertBootstrapDbUrl(rawUrl, nodeEnv = process.env.NODE_ENV) {
  if (!rawUrl || !rawUrl.trim()) {
    throw new Error('BOOTSTRAP_DATABASE_URL is required and cannot be empty');
  }
  if (PLACEHOLDER_PATTERNS.some((p) => p.test(rawUrl))) {
    throw new Error('BOOTSTRAP_DATABASE_URL contains a placeholder credential and was rejected');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('BOOTSTRAP_DATABASE_URL is not a valid PostgreSQL URL');
  }
  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('BOOTSTRAP_DATABASE_URL must use postgres:// or postgresql:// scheme');
  }
  if (!parsed.username || !parsed.password || !parsed.pathname || parsed.pathname === '/') {
    throw new Error('BOOTSTRAP_DATABASE_URL must include username, password, and database');
  }
  if (nodeEnv === 'production') {
    if (parsed.searchParams.get('sslmode') === 'disable') {
      throw new Error('BOOTSTRAP_DATABASE_URL cannot disable SSL in production mode');
    }
    if (decodeURIComponent(parsed.password).startsWith('syn_')) {
      throw new Error('BOOTSTRAP_DATABASE_URL cannot use a synthetic password in production mode');
    }
  }
  return rawUrl;
}

export async function runStagingMigration(env = process.env) {
  const migratorConfig = parseMigratorDbEnv(env);
  const bootstrapUrl = env.BOOTSTRAP_DATABASE_URL?.trim();

  if (bootstrapUrl) {
    assertBootstrapDbUrl(bootstrapUrl, env.NODE_ENV);
    const parsedMigrator = new URL(migratorConfig.databaseUrl);
    const migratorPassword = decodeURIComponent(parsedMigrator.password);
    const apiRuntimePassword = assertStagingRolePassword(
      'API_RUNTIME_PASSWORD',
      env.API_RUNTIME_PASSWORD,
      env.NODE_ENV,
    );
    const workerRuntimePassword = assertStagingRolePassword(
      'WORKER_RUNTIME_PASSWORD',
      env.WORKER_RUNTIME_PASSWORD,
      env.NODE_ENV,
    );
    const bootstrapPool = createPoolFromUrl(bootstrapUrl, 2);
    try {
      await provisionDatabaseRoles(bootstrapPool, {
        migratorPassword,
        apiRuntimePassword,
        workerRuntimePassword,
      });
    } finally {
      await bootstrapPool.end();
    }
  }

  await runMigrations(migratorConfig.databaseUrl);
  await initializePgbossAsMigrator(migratorConfig.databaseUrl);

  if (env.AZYNC_SIMULATE_EXPAND_V2 === '1') {
    const pool = createPoolFromUrl(migratorConfig.databaseUrl, 1);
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
      const extraSecrets = [
        process.env.BOOTSTRAP_DATABASE_URL,
        process.env.API_RUNTIME_PASSWORD,
        process.env.WORKER_RUNTIME_PASSWORD,
      ].filter(Boolean);
      console.error(`Staging migration failed: ${sanitizeErrorMessage(err, extraSecrets)}`);
      process.exitCode = 1;
    });
}
