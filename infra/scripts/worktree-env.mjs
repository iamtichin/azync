import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function sanitizeSlug(name) {
  const cleaned = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return (cleaned || 'worktree').slice(0, 16);
}

/**
 * Derive deterministic, isolated Compose and PostgreSQL identifiers for a worktree.
 */
export function deriveWorktreeEnv(options = {}) {
  const mode = options.mode === 'test' ? 'test' : 'dev';
  const rawDir = options.worktreeDir ? path.resolve(options.worktreeDir) : process.cwd();
  const canonicalDir = process.platform === 'win32' ? rawDir.toLowerCase() : rawDir;
  const hash = createHash('sha256')
    .update(`${canonicalDir}::${mode}`)
    .digest('hex')
    .slice(0, 8);

  const slug = sanitizeSlug(path.basename(rawDir));
  const prefix = `azync_${mode}_${hash}`;
  const defaultPort = 15432 + (Number.parseInt(hash, 16) % 10000);
  const pgPort = options.port ? Number(options.port) : defaultPort;

  const bootstrapUser = 'azync_bootstrap';
  const bootstrapPass = options.bootstrapPassword ?? `syn_boot_${hash}`;
  const migratorPass = options.migratorPassword ?? `syn_migr_${hash}`;
  const apiPass = options.apiPassword ?? `syn_api_${hash}`;
  const workerPass = options.workerPassword ?? `syn_work_${hash}`;
  const bindHost = options.bindHost ?? '127.0.0.1';

  return {
    mode,
    worktreeDir: rawDir,
    worktreeId: `${slug}_${hash}`,
    composeProject: prefix,
    pgBindHost: bindHost,
    pgPort,
    pgDb: prefix,
    pgVolume: `${prefix}_pgdata`,
    networkName: `${prefix}_net`,
    bootstrapUser,
    bootstrapPassword: bootstrapPass,
    migratorPassword: migratorPass,
    apiPassword: apiPass,
    workerPassword: workerPass,
    bootstrapUrl: `postgres://${bootstrapUser}:${bootstrapPass}@${bindHost}:${pgPort}/${prefix}`,
    migratorUrl: `postgres://migrator:${migratorPass}@${bindHost}:${pgPort}/${prefix}`,
    apiUrl: `postgres://api_runtime:${apiPass}@${bindHost}:${pgPort}/${prefix}`,
    workerUrl: `postgres://worker_runtime:${workerPass}@${bindHost}:${pgPort}/${prefix}`,
  };
}

export function toComposeProcessEnv(derived, baseEnv = process.env) {
  return {
    ...baseEnv,
    COMPOSE_PROJECT_NAME: derived.composeProject,
    AZYNC_WORKTREE_ID: derived.worktreeId,
    AZYNC_MODE: derived.mode,
    AZYNC_PG_BIND_HOST: derived.pgBindHost,
    AZYNC_PG_PORT: String(derived.pgPort),
    AZYNC_PG_DB: derived.pgDb,
    AZYNC_PG_VOLUME: derived.pgVolume,
    AZYNC_NETWORK_NAME: derived.networkName,
    POSTGRES_USER: derived.bootstrapUser,
    POSTGRES_PASSWORD: derived.bootstrapPassword,
    POSTGRES_DB: derived.pgDb,
  };
}

export function redactDerivedEnv(derived) {
  return {
    mode: derived.mode,
    worktreeDir: derived.worktreeDir,
    worktreeId: derived.worktreeId,
    composeProject: derived.composeProject,
    pgBindHost: derived.pgBindHost,
    pgPort: derived.pgPort,
    pgDb: derived.pgDb,
    pgVolume: derived.pgVolume,
    networkName: derived.networkName,
    bootstrapUser: derived.bootstrapUser,
    credentials: '[REDACTED]',
  };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const args = process.argv.slice(2);
  const modeIdx = args.indexOf('--mode');
  const dirIdx = args.indexOf('--dir');
  const mode = modeIdx >= 0 ? args[modeIdx + 1] : 'dev';
  const worktreeDir = dirIdx >= 0 ? args[dirIdx + 1] : process.cwd();
  const derived = deriveWorktreeEnv({ mode, worktreeDir });
  console.log(JSON.stringify(redactDerivedEnv(derived), null, 2));
}
