import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { test } from 'node:test';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const DEFAULT_SMOKE_TIMEOUT_MS = Number(process.env.AZYNC_SMOKE_TIMEOUT_MS ?? 30_000);
const MAX_STDERR_BYTES = 8 * 1024;

function start(app, env = {}, entrypoint = 'dist/main.js') {
  const cwd = resolve(root, 'apps', app);
  const child = spawn(process.execPath, [entrypoint], {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderrBytes = 0;
  const stderrChunks = [];
  child.stdout.resume();
  child.stderr.on('data', (chunk) => {
    if (stderrBytes >= MAX_STDERR_BYTES) return;
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    const remaining = MAX_STDERR_BYTES - stderrBytes;
    const slice = buf.length > remaining ? buf.subarray(0, remaining) : buf;
    stderrChunks.push(slice);
    stderrBytes += slice.length;
  });
  child.getStderr = () => Buffer.concat(stderrChunks).toString('utf8').trim();
  return child;
}

async function exitWithin(child, milliseconds = DEFAULT_SMOKE_TIMEOUT_MS) {
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill();
  }, milliseconds);
  try {
    const [code, signal] = await once(child, 'exit');
    return { code, signal, timedOut };
  } finally {
    clearTimeout(timer);
  }
}

async function freePort() {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  server.close();
  await once(server, 'close');
  return port;
}

test('compiled worker starts and exits after closing its Nest context', async () => {
  const child = start('worker');
  const result = await exitWithin(child);
  assert.deepEqual(
    { code: result.code, signal: result.signal },
    { code: 0, signal: null },
    `worker failed (timedOut=${result.timedOut}): ${child.getStderr()}`,
  );
});

test('compiled API closes its Express server and exits', async () => {
  const child = start('api', {}, 'smoke-built.mjs');
  const result = await exitWithin(child);
  assert.deepEqual(
    { code: result.code, signal: result.signal },
    { code: 0, signal: null },
    `api smoke-built failed (timedOut=${result.timedOut}): ${child.getStderr()}`,
  );
});

test('compiled API serves GET / on configured port and handles SIGINT', async () => {
  const port = await freePort();
  const child = start('api', { PORT: String(port) });
  try {
    const deadline = Date.now() + DEFAULT_SMOKE_TIMEOUT_MS;
    let response;
    while (Date.now() < deadline && child.exitCode === null) {
      try {
        response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(500) });
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
    assert.ok(
      response,
      `API did not start within ${DEFAULT_SMOKE_TIMEOUT_MS}ms; stderr: ${child.getStderr()}`,
    );
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'api');
    child.kill('SIGINT');
    const result = await exitWithin(child);
    assert.deepEqual(
      { code: result.code, signal: result.signal },
      { code: null, signal: 'SIGINT' },
      `api SIGINT exit failed (timedOut=${result.timedOut}): ${child.getStderr()}`,
    );
  } finally {
    if (child.exitCode === null) child.kill();
  }
});

test('compiled API rejects an invalid PORT', async () => {
  const child = start('api', { PORT: 'invalid' });
  const result = await exitWithin(child);
  assert.notEqual(
    result.code,
    0,
    `expected non-zero exit for invalid PORT; stderr: ${child.getStderr()}`,
  );
});
