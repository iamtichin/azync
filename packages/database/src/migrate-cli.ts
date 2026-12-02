import { parseMigratorDbEnv, sanitizeErrorMessage } from './env.js';
import { runMigrations } from './migrate.js';

async function main(): Promise<void> {
  const config = parseMigratorDbEnv(process.env);
  try {
    await runMigrations(config.databaseUrl);
    console.log(`Migrations applied successfully to ${config.database} as ${config.role}`);
  } catch (err) {
    console.error(`Migration failed: ${sanitizeErrorMessage(err)}`);
    process.exitCode = 1;
  }
}

void main();
