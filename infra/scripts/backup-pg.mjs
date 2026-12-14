import { spawnSync } from 'node:child_process';
import { RLS_ENABLED_TABLES } from '@azync/database';
import { SafeAppError } from '@azync/security';

const REQUIRED_RUNTIME_ROLES = ['migrator', 'api_runtime', 'worker_runtime'];

/**
 * Run pg_dump inside an isolated postgres:18.7 container (no host pg_dump binary required).
 * Captures custom-format dump (-Fc) in memory.
 */
export function dumpPostgresInContainer({ containerId, username, database }) {
  const res = spawnSync(
    'docker',
    ['exec', containerId, 'pg_dump', '-Fc', '-U', username, '-d', database],
    {
      encoding: null,
      maxBuffer: 128 * 1024 * 1024,
    },
  );
  if (res.status !== 0 || !Buffer.isBuffer(res.stdout) || res.stdout.byteLength === 0) {
    const stderr = Buffer.isBuffer(res.stderr) ? res.stderr.toString('utf8') : String(res.stderr ?? '');
    throw new SafeAppError('PROVIDER_UNAVAILABLE', `pg_dump failed in container: ${stderr.slice(0, 240)}`);
  }
  return res.stdout;
}

/**
 * Run pg_dumpall --roles-only inside an isolated postgres:18.7 container.
 */
export function dumpRolesInContainer({ containerId, username }) {
  const res = spawnSync(
    'docker',
    ['exec', containerId, 'pg_dumpall', '--roles-only', '-U', username],
    {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    },
  );
  if (res.status !== 0 || typeof res.stdout !== 'string' || res.stdout.trim().length === 0) {
    throw new SafeAppError(
      'PROVIDER_UNAVAILABLE',
      `pg_dumpall --roles-only failed: ${String(res.stderr ?? '').slice(0, 240)}`,
    );
  }
  return res.stdout;
}

/**
 * Restore a custom-format pg_dump buffer into a target postgres:18.7 container.
 * Uses --no-owner --role=migrator so all restored tables/schemas are owned by `migrator`
 * while preserving RLS policies, FORCE ROW LEVEL SECURITY, and runtime GRANTs.
 */
export function restorePostgresInContainer({
  containerId,
  username,
  database,
  dumpBuffer,
  role = 'migrator',
}) {
  if (!Buffer.isBuffer(dumpBuffer) || dumpBuffer.byteLength === 0) {
    throw new SafeAppError('VALIDATION_FAILED', 'pg_restore requires a non-empty dump buffer');
  }
  const res = spawnSync(
    'docker',
    [
      'exec',
      '-i',
      containerId,
      'pg_restore',
      '--clean',
      '--if-exists',
      '--no-owner',
      `--role=${role}`,
      '--exit-on-error',
      '-U',
      username,
      '-d',
      database,
    ],
    {
      input: dumpBuffer,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  if (res.status !== 0) {
    throw new SafeAppError(
      'PROVIDER_UNAVAILABLE',
      `pg_restore failed in container: ${String(res.stderr ?? '').slice(0, 300)}`,
    );
  }
}

/**
 * Verify restored roles have NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS
 * and all RLS_ENABLED_TABLES have relrowsecurity = true AND relforcerowsecurity = true.
 */
export async function verifyRestoredRolesAndRls(pool) {
  const roleRes = await pool.query(
    `SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls, rolcanlogin
     FROM pg_roles
     WHERE rolname = ANY($1::text[])
     ORDER BY rolname`,
    [REQUIRED_RUNTIME_ROLES],
  );
  if (roleRes.rows.length !== REQUIRED_RUNTIME_ROLES.length) {
    throw new SafeAppError('FORBIDDEN', 'Restored database is missing required runtime roles');
  }
  for (const row of roleRes.rows) {
    if (row.rolsuper || row.rolcreatedb || row.rolcreaterole || row.rolbypassrls || !row.rolcanlogin) {
      throw new SafeAppError(
        'FORBIDDEN',
        `Restored role "${row.rolname}" violates least-privilege NOBYPASSRLS invariant`,
      );
    }
  }

  const rlsRes = await pool.query(
    `SELECT relname, relrowsecurity, relforcerowsecurity
     FROM pg_class
     WHERE relnamespace = 'public'::regnamespace
       AND relname = ANY($1::text[])
     ORDER BY relname`,
    [RLS_ENABLED_TABLES],
  );
  if (rlsRes.rows.length !== RLS_ENABLED_TABLES.length) {
    throw new SafeAppError('FORBIDDEN', 'Restored database is missing RLS-protected tables');
  }
  for (const row of rlsRes.rows) {
    if (!row.relrowsecurity || !row.relforcerowsecurity) {
      throw new SafeAppError(
        'FORBIDDEN',
        `Restored table "${row.relname}" is missing ENABLE/FORCE ROW LEVEL SECURITY`,
      );
    }
  }

  return {
    verifiedRoles: roleRes.rows.map((r) => r.rolname),
    verifiedRlsTables: rlsRes.rows.length,
  };
}
