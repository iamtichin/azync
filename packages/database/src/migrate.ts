import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createPoolFromUrl } from './client.js';
import * as schema from './schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_MIGRATIONS_FOLDER = path.resolve(__dirname, '..', 'drizzle');

/**
 * Run Drizzle Kit SQL migrations using the `migrator` role.
 */
export async function runMigrations(
  migratorUrl: string,
  migrationsFolder: string = DEFAULT_MIGRATIONS_FOLDER,
): Promise<void> {
  const parsed = new URL(migratorUrl);
  if (decodeURIComponent(parsed.username) !== 'migrator') {
    throw new Error(`runMigrations requires the "migrator" role, got "${parsed.username}"`);
  }

  const pool = createPoolFromUrl(migratorUrl, 2);
  try {
    const db = drizzle(pool, { schema });
    await migrate(db, { migrationsFolder });
  } finally {
    await pool.end();
  }
}
