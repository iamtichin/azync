import http from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { createTcpBridge } from '../../infra/scripts/staging-api-entrypoint.mjs';
import { buildStagingEnv } from '../../infra/scripts/staging-smoke-rollback.mjs';

const closers: Array<() => Promise<void>> = [];

afterEach(async () => {
  while (closers.length > 0) {
    const close = closers.pop();
    if (close) await close();
  }
});

describe('S00-17 staging bridge and isolated environment integration', () => {
  it('bridges 0.0.0.0 public container port to 127.0.0.1 internal API port and closes keep-alive sockets in <200ms', async () => {
    const upstream = http.createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, url: req.url }));
    });
    await new Promise<void>((resolve) => upstream.listen(0, '127.0.0.1', () => resolve()));
    closers.push(() => new Promise<void>((resolve) => upstream.close(() => resolve())));

    const addr = upstream.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Expected TCP address for upstream test server');
    }

    const bridge = await createTcpBridge({
      listenHost: '127.0.0.1',
      listenPort: 0,
      targetHost: '127.0.0.1',
      targetPort: addr.port,
    });

    const res = await fetch(`http://127.0.0.1:${bridge.port}/`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; url: string };
    expect(body).toEqual({ ok: true, url: '/' });

    const start = Date.now();
    await bridge.close();
    const elapsedMs = Date.now() - start;
    expect(elapsedMs).toBeLessThan(200);
  });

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
