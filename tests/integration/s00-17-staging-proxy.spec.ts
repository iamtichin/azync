import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { buildStagingEnv } from '../../infra/scripts/staging-smoke-rollback.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const apiDistMain = path.join(repoRoot, 'apps/api/dist/main.js');
const activeChildren: Array<() => Promise<void>> = [];

afterEach(async () => {
  while (activeChildren.length > 0) {
    const stop = activeChildren.pop();
    if (stop) await stop();
  }
});

async function runCompiledApiAndWaitForLog(envOverrides: Record<string, string | undefined>) {
  if (!existsSync(apiDistMain)) {
    throw new Error(`Compiled API entrypoint missing at ${apiDistMain}; run pnpm build:ts first.`);
  }

  const childEnv: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: 'test',
    PORT: '0',
    API_DATABASE_URL: '',
  };
  for (const [k, v] of Object.entries(envOverrides)) {
    if (v === undefined) {
      delete childEnv[k];
    } else {
      childEnv[k] = v;
    }
  }

  const child = spawn(process.execPath, [apiDistMain], {
    cwd: repoRoot,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  activeChildren.push(
    () =>
      new Promise<void>((resolve) => {
        if (child.exitCode !== null || child.killed) {
          resolve();
          return;
        }
        child.once('exit', () => resolve());
        child.kill('SIGTERM');
        setTimeout(() => {
          if (child.exitCode === null) child.kill('SIGKILL');
          resolve();
        }, 3000);
      }),
  );

  let stdout = '';
  let stderr = '';
  child.stdout?.on('data', (chunk) => {
    stdout += chunk.toString('utf8');
  });
  child.stderr?.on('data', (chunk) => {
    stderr += chunk.toString('utf8');
  });

  return { child, getOutput: () => ({ stdout, stderr }) };
}

describe('S00-17 API HOST binding and isolated staging environment integration', () => {
  it('rejects non-allowlisted HOST values with non-zero exit in compiled API entrypoint', async () => {
    const { child, getOutput } = await runCompiledApiAndWaitForLog({ HOST: '192.168.1.50' });
    const exitCode = await new Promise<number | null>((resolve) => {
      child.once('exit', (code) => resolve(code));
    });
    expect(exitCode).not.toBe(0);
    const { stderr } = getOutput();
    expect(stderr).toContain('HOST must be one of');
  }, 45_000);

  it('binds compiled API to default 127.0.0.1 and explicit HOST=0.0.0.0', async () => {
    for (const [hostEnv, expectedHost] of [
      [undefined, '127.0.0.1'],
      ['0.0.0.0', '0.0.0.0'],
    ] as const) {
      const { child, getOutput } = await runCompiledApiAndWaitForLog({ HOST: hostEnv });
      const deadline = Date.now() + 60_000;
      let started = false;
      while (Date.now() < deadline) {
        const { stdout } = getOutput();
        if (stdout.includes('"event":"api.listening"') && stdout.includes(`"host":"${expectedHost}"`)) {
          started = true;
          break;
        }
        if (child.exitCode !== null) {
          break;
        }
        await new Promise((r) => setTimeout(r, 100));
      }
      expect(started, `Expected api.listening with host=${expectedHost}; got ${JSON.stringify(getOutput())}`).toBe(true);
    }
  }, 150_000);

  it('derives isolated non-syn_ staging environment variables aligned to 127.0.0.1 AUTH_BASE_URL', () => {
    const env = buildStagingEnv();
    expect(env.COMPOSE_PROJECT_NAME).toMatch(/^azync_stg_[0-9a-f]{8}$/);
    expect(env.POSTGRES_PASSWORD).toMatch(/^stg_boot_/);
    expect(env.MIGRATOR_DATABASE_URL).toContain('postgres://migrator:stg_migr_');
    expect(env.API_DATABASE_URL).toContain('postgres://api_runtime:stg_api_');
    expect(env.WORKER_DATABASE_URL).toContain('postgres://worker_runtime:stg_work_');
    expect(env.MIGRATOR_DATABASE_URL).not.toContain('sslmode=disable');
    expect(env.AUTH_BASE_URL).toBe(`https://127.0.0.1:${env.AZYNC_STAGING_HTTPS_PORT}`);
  });
});
