import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { createPoolFromUrl, provisionDatabaseRoles, runMigrations } from '@azync/database';

export const PINNED_POSTGRES_IMAGE = 'postgres:18.7';

export interface IsolatedPostgresHarness {
  container: StartedPostgreSqlContainer;
  image: string;
  host: string;
  port: number;
  database: string;
  urls: {
    bootstrap: string;
    migrator: string;
    apiRuntime: string;
    workerRuntime: string;
  };
  stop: () => Promise<void>;
}

/**
 * Start an isolated PostgreSQL 18.7 Testcontainer, provision non-superuser roles,
 * and apply Drizzle Kit migrations as `migrator`.
 */
export async function startIsolatedPostgres(): Promise<IsolatedPostgresHarness> {
  const container = await new PostgreSqlContainer(PINNED_POSTGRES_IMAGE)
    .withDatabase('azync_tc_test')
    .withUsername('azync_bootstrap')
    .withPassword('syn_tc_bootstrap_pw')
    .start();

  const host = container.getHost();
  const port = container.getPort();
  const database = container.getDatabase();
  const bootstrapUrl = container.getConnectionUri();

  const creds = {
    migratorPassword: 'syn_tc_migrator_pw',
    apiRuntimePassword: 'syn_tc_api_pw',
    workerRuntimePassword: 'syn_tc_worker_pw',
  };

  const bootstrapPool = createPoolFromUrl(bootstrapUrl, 2);
  try {
    await provisionDatabaseRoles(bootstrapPool, creds);
  } finally {
    await bootstrapPool.end();
  }

  const migratorUrl = `postgres://migrator:${creds.migratorPassword}@${host}:${port}/${database}`;
  const apiRuntimeUrl = `postgres://api_runtime:${creds.apiRuntimePassword}@${host}:${port}/${database}`;
  const workerRuntimeUrl = `postgres://worker_runtime:${creds.workerRuntimePassword}@${host}:${port}/${database}`;

  await runMigrations(migratorUrl);

  return {
    container,
    image: PINNED_POSTGRES_IMAGE,
    host,
    port,
    database,
    urls: {
      bootstrap: bootstrapUrl,
      migrator: migratorUrl,
      apiRuntime: apiRuntimeUrl,
      workerRuntime: workerRuntimeUrl,
    },
    stop: async () => {
      await container.stop();
    },
  };
}
