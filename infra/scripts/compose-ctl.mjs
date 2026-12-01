import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { deriveWorktreeEnv, redactDerivedEnv, toComposeProcessEnv } from './worktree-env.mjs';

const { Pool } = pg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const cmd = argv[0] ?? 'status';
  let mode = 'dev';
  let dir = process.cwd();
  let port;
  for (let i = 1; i < argv.length; i += 1) {
    if (argv[i] === '--mode' && argv[i + 1]) {
      mode = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--dir' && argv[i + 1]) {
      dir = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--port' && argv[i + 1]) {
      port = Number(argv[i + 1]);
      i += 1;
    }
  }
  return { cmd, mode, dir, port };
}

export function runCompose(derived, composeArgs) {
  const baseFile = path.join(repoRoot, 'infra', 'docker', 'compose.base.yml');
  const modeFile = path.join(
    repoRoot,
    'infra',
    'docker',
    derived.mode === 'test' ? 'compose.test.yml' : 'compose.dev.yml',
  );
  const fullArgs = [
    'compose',
    '-p',
    derived.composeProject,
    '-f',
    baseFile,
    '-f',
    modeFile,
    ...composeArgs,
  ];
  const result = spawnSync('docker', fullArgs, {
    cwd: repoRoot,
    env: toComposeProcessEnv(derived),
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    command: `docker ${fullArgs.join(' ')}`,
  };
}

function escapeSqlLiteral(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function passwordFromUrlEnv(envValue, expectedRole, fallback) {
  if (!envValue || /change_me|placeholder|<password>/i.test(envValue)) {
    return fallback;
  }
  try {
    const parsed = new URL(envValue);
    if (decodeURIComponent(parsed.username) === expectedRole && parsed.password) {
      return decodeURIComponent(parsed.password);
    }
  } catch {
    // Ignore malformed optional override and fall back to derived synthetic password.
  }
  return fallback;
}

export async function provisionComposeRoles(derived, env = process.env) {
  const migratorPassword = passwordFromUrlEnv(
    env.MIGRATOR_DATABASE_URL,
    'migrator',
    derived.migratorPassword,
  );
  const apiRuntimePassword = passwordFromUrlEnv(
    env.API_DATABASE_URL,
    'api_runtime',
    derived.apiPassword,
  );
  const workerRuntimePassword = passwordFromUrlEnv(
    env.WORKER_DATABASE_URL,
    'worker_runtime',
    derived.workerPassword,
  );

  const pool = new Pool({ connectionString: derived.bootstrapUrl, max: 2 });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const roles = [
      { name: 'migrator', password: migratorPassword },
      { name: 'api_runtime', password: apiRuntimePassword },
      { name: 'worker_runtime', password: workerRuntimePassword },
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

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const { cmd, mode, dir, port } = parseArgs(process.argv.slice(2));
  const derived = deriveWorktreeEnv({ mode, worktreeDir: dir, port });

  if (cmd === 'print-env') {
    console.log(JSON.stringify(redactDerivedEnv(derived), null, 2));
    process.exit(0);
  }

  if (cmd === 'bootstrap-roles') {
    await provisionComposeRoles(derived);
    console.log(
      `Provisioned isolated roles (migrator, api_runtime, worker_runtime) and drizzle schema in ${derived.pgDb}.`,
    );
    process.exit(0);
  }

  let res;
  if (cmd === 'up') {
    res = runCompose(derived, ['up', '-d', '--wait']);
    if (res.status === 0) {
      await provisionComposeRoles(derived);
    }
  } else if (cmd === 'stop') {
    res = runCompose(derived, ['stop', '-t', '30']);
  } else if (cmd === 'down') {
    // Safe teardown: explicitly scoped by -p <derived.composeProject> only
    res = runCompose(derived, ['down', '-v', '--remove-orphans']);
  } else if (cmd === 'status') {
    res = runCompose(derived, ['ps', '--format', 'json']);
  } else {
    console.error(
      `Unknown command: ${cmd}. Expected: up | stop | down | status | print-env | bootstrap-roles`,
    );
    process.exit(2);
  }

  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  process.exit(res.status);
}
