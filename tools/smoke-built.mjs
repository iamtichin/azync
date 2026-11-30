import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { test } from 'node:test';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

function start(app, env = {}, entrypoint = 'dist/main.js') {
  const cwd = resolve(root, 'apps', app);
  const child = spawn(process.execPath, [entrypoint], {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.resume();
  child.stderr.resume();
  return child;
}

async function exitWithin(child, milliseconds = 15000) {
  const timer = setTimeout(() => child.kill(), milliseconds);
  try {
    const [code, signal] = await once(child, 'exit');
    return { code, signal };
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
  assert.deepEqual(await exitWithin(child), { code: 0, signal: null });
});

test('compiled API closes its Express server and exits', async () => {
  const child = start('api', {}, 'smoke-built.mjs');
  assert.deepEqual(await exitWithin(child), { code: 0, signal: null });
});

test('compiled API serves GET / on configured port and handles SIGINT', async () => {
  const port = await freePort();
  const child = start('api', { PORT: String(port) });
  try {
    const deadline = Date.now() + 15000;
    let response;
    while (Date.now() < deadline && child.exitCode === null) {
      try {
        response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(500) });
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }
    assert.ok(response, 'API did not start within 15 seconds');
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'api');
    child.kill('SIGINT');
    const result = await exitWithin(child);
    if (process.platform === 'win32') {
      assert.deepEqual(result, { code: null, signal: 'SIGINT' });
    } else {
      assert.deepEqual(result, { code: 0, signal: null });
    }
  } finally {
    if (child.exitCode === null) child.kill();
  }
});

test('compiled API rejects an invalid PORT', async () => {
  const child = start('api', { PORT: 'invalid' });
  const result = await exitWithin(child);
  assert.notEqual(result.code, 0);
});
