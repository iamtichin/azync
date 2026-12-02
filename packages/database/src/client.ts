import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';
import { parseRuntimeDbEnv, type RuntimeDbRole } from './env.js';

export type AzyncDatabase = NodePgDatabase<typeof schema>;

export interface DbConnection {
  pool: Pool;
  db: AzyncDatabase;
  close: () => Promise<void>;
}

export function createPoolFromUrl(connectionString: string, max = 5): Pool {
  return new Pool({
    connectionString,
    max,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000,
  });
}

export function createRuntimeDbConnection(
  env: Record<string, string | undefined>,
  role: RuntimeDbRole,
): DbConnection {
  const validated = parseRuntimeDbEnv(env, role);
  const pool = createPoolFromUrl(validated.databaseUrl);
  const db = drizzle(pool, { schema });
  return {
    pool,
    db,
    close: () => pool.end(),
  };
}
