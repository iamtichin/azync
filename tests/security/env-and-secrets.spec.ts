import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  parseMigratorDbEnv,
  parseRuntimeDbEnv,
  redactDatabaseUrl,
  sanitizeErrorMessage,
} from '@azync/database';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

describe('Environment guards and secret canary isolation (P08.6)', () => {
  it('accepts valid role-scoped synthetic runtime and migrator URLs', () => {
    const apiCfg = parseRuntimeDbEnv(
      {
        NODE_ENV: 'test',
        API_DATABASE_URL: 'postgres://api_runtime:syn_api_1234@127.0.0.1:15432/azync_test_db',
      },
      'api_runtime',
    );
    expect(apiCfg.role).toBe('api_runtime');
    expect(apiCfg.database).toBe('azync_test_db');

    const workerCfg = parseRuntimeDbEnv(
      {
        NODE_ENV: 'development',
        WORKER_DATABASE_URL:
          'postgres://worker_runtime:syn_worker_1234@127.0.0.1:15432/azync_dev_db',
      },
      'worker_runtime',
    );
    expect(workerCfg.role).toBe('worker_runtime');

    const migratorCfg = parseMigratorDbEnv({
      NODE_ENV: 'test',
      MIGRATOR_DATABASE_URL: 'postgres://migrator:syn_migr_1234@127.0.0.1:15432/azync_test_db',
    });
    expect(migratorCfg.role).toBe('migrator');
  });

  it('rejects missing, placeholder, prod-like, and superuser/migrator credentials in runtime contexts', () => {
    expect(() => parseRuntimeDbEnv({ NODE_ENV: 'test' }, 'api_runtime')).toThrow(/required/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'development',
          API_DATABASE_URL:
            'postgres://api_runtime:CHANGE_ME_LOCAL_SYNTHETIC_API@127.0.0.1:15432/azync_dev',
        },
        'api_runtime',
      ),
    ).toThrow(/placeholder/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'test',
          API_DATABASE_URL: 'postgres://postgres:syn_boot_1234@127.0.0.1:15432/azync_test',
        },
        'api_runtime',
      ),
    ).toThrow(/rejected privileged or migrator role/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'test',
          API_DATABASE_URL: 'postgres://migrator:syn_migr_1234@127.0.0.1:15432/azync_test',
        },
        'api_runtime',
      ),
    ).toThrow(/rejected privileged or migrator role/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'test',
          API_DATABASE_URL: 'postgres://worker_runtime:syn_work_1234@127.0.0.1:15432/azync_test',
        },
        'api_runtime',
      ),
    ).toThrow(/role mismatch/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'development',
          API_DATABASE_URL:
            'postgres://api_runtime:syn_1234@db.internal.rds.amazonaws.com:5432/azync_prod',
        },
        'api_runtime',
      ),
    ).toThrow(/production host/);

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'production',
          API_DATABASE_URL:
            'postgres://api_runtime:syn_prod_pw@127.0.0.1:5432/azync_prod?sslmode=disable',
        },
        'api_runtime',
      ),
    ).toThrow(/disable SSL/);
  });

  it('rejects superuser or runtime roles in migrator env', () => {
    expect(() =>
      parseMigratorDbEnv({
        NODE_ENV: 'test',
        MIGRATOR_DATABASE_URL: 'postgres://postgres:syn_boot@127.0.0.1:15432/azync_test',
      }),
    ).toThrow(/must use the "migrator" role/);
  });

  it('never leaks synthetic canary secrets in errors or redacted logs', () => {
    const canary = 'syn_canary_secret_9f8e7d6c5b4a';
    const rawUrl = `postgres://postgres:${canary}@127.0.0.1:15432/azync_test`;

    expect(redactDatabaseUrl(rawUrl)).toBe(
      'postgres://postgres:[REDACTED]@127.0.0.1:15432/azync_test',
    );
    expect(redactDatabaseUrl(rawUrl)).not.toContain(canary);

    let capturedError = '';
    try {
      parseRuntimeDbEnv({ NODE_ENV: 'test', API_DATABASE_URL: rawUrl }, 'api_runtime');
    } catch (err) {
      capturedError = sanitizeErrorMessage(err, [canary]);
    }
    expect(capturedError).not.toBe('');
    expect(capturedError).not.toContain(canary);

    const syntheticError = new Error(`Connection failed for ${rawUrl} with token ${canary}`);
    const sanitized = sanitizeErrorMessage(syntheticError, [canary]);
    expect(sanitized).not.toContain(canary);
    expect(sanitized).toContain('[REDACTED]');
  });

  it('keeps .env.example strictly placeholder-only', () => {
    const envExample = readFileSync(path.join(repoRoot, '.env.example'), 'utf8');
    expect(envExample).toContain('CHANGE_ME_LOCAL_SYNTHETIC_BOOTSTRAP');
    expect(envExample).toContain('CHANGE_ME_LOCAL_SYNTHETIC_MIGRATOR');
    expect(envExample).toContain('CHANGE_ME_LOCAL_SYNTHETIC_API');
    expect(envExample).toContain('CHANGE_ME_LOCAL_SYNTHETIC_WORKER');
    expect(envExample).not.toContain('syn_canary_secret_9f8e7d6c5b4a');
    expect(envExample).not.toMatch(/sk_live_/i);
  });
});
