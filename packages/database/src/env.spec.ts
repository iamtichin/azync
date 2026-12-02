import { describe, expect, it } from 'vitest';
import {
  parseMigratorDbEnv,
  parseRuntimeDbEnv,
  redactDatabaseUrl,
  sanitizeErrorMessage,
} from './env.js';

describe('@azync/database env guards', () => {
  it('validates role-scoped runtime URLs and rejects privileged roles', () => {
    const ok = parseRuntimeDbEnv(
      {
        NODE_ENV: 'test',
        API_DATABASE_URL: 'postgres://api_runtime:syn_api_unit@127.0.0.1:15432/azync_test',
      },
      'api_runtime',
    );
    expect(ok.role).toBe('api_runtime');

    expect(() =>
      parseRuntimeDbEnv(
        {
          NODE_ENV: 'test',
          API_DATABASE_URL: 'postgres://azync_bootstrap:syn_boot@127.0.0.1:15432/azync_test',
        },
        'api_runtime',
      ),
    ).toThrow(/rejected privileged or migrator role/);
  });

  it('validates migrator URLs and redacts credentials in error messages', () => {
    const mig = parseMigratorDbEnv({
      NODE_ENV: 'test',
      MIGRATOR_DATABASE_URL: 'postgres://migrator:syn_mig_unit@127.0.0.1:15432/azync_test',
    });
    expect(mig.role).toBe('migrator');

    const canary = 'syn_unit_canary_secret';
    const redacted = redactDatabaseUrl(`postgres://migrator:${canary}@127.0.0.1:15432/db`);
    expect(redacted).not.toContain(canary);
    expect(sanitizeErrorMessage(new Error(`boom ${canary}`), [canary])).toBe('boom [REDACTED]');
  });
});
