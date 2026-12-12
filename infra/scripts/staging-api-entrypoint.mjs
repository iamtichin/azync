import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function createTcpBridge({
  listenHost = '0.0.0.0',
  listenPort,
  targetHost = '127.0.0.1',
  targetPort,
  idleTimeoutMs = 30000,
}) {
  const sockets = new Set();
  const server = net.createServer((clientSocket) => {
    const upstream = net.connect({ host: targetHost, port: targetPort });
    sockets.add(clientSocket);
    sockets.add(upstream);

    clientSocket.setTimeout(idleTimeoutMs);
    upstream.setTimeout(idleTimeoutMs);

    clientSocket.pipe(upstream);
    upstream.pipe(clientSocket);

    const cleanup = () => {
      sockets.delete(clientSocket);
      sockets.delete(upstream);
      if (!clientSocket.destroyed) clientSocket.destroy();
      if (!upstream.destroyed) upstream.destroy();
    };
    clientSocket.once('error', cleanup);
    clientSocket.once('close', cleanup);
    clientSocket.once('timeout', cleanup);
    upstream.once('error', cleanup);
    upstream.once('close', cleanup);
    upstream.once('timeout', cleanup);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(listenPort, listenHost, () => {
      const addr = server.address();
      resolve({
        server,
        port: typeof addr === 'object' && addr ? addr.port : listenPort,
        close: () =>
          new Promise((res) => {
            for (const sock of sockets) {
              if (!sock.destroyed) sock.destroy();
            }
            sockets.clear();
            server.close(() => res());
          }),
      });
    });
  });
}

async function waitForPort(host, port, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await new Promise((resolve) => {
      const sock = net.connect({ host, port });
      sock.once('connect', () => {
        sock.destroy();
        resolve(true);
      });
      sock.once('error', () => {
        sock.destroy();
        resolve(false);
      });
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for API upstream ${host}:${port}`);
}

async function main() {
  const publicPort = Number(process.env.PORT ?? '3000');
  const internalPort = Number(process.env.INTERNAL_PORT ?? '3001');
  if (!Number.isInteger(publicPort) || publicPort <= 0 || publicPort > 65535) {
    throw new Error('PORT must be a valid TCP port');
  }
  if (!Number.isInteger(internalPort) || internalPort <= 0 || internalPort > 65535) {
    throw new Error('INTERNAL_PORT must be a valid TCP port');
  }

  const apiEntrypoint = existsSync('/app/dist/main.js')
    ? '/app/dist/main.js'
    : '/app/apps/api/dist/main.js';
  const child = spawn(process.execPath, [apiEntrypoint], {
    env: {
      ...process.env,
      PORT: String(internalPort),
    },
    stdio: 'inherit',
  });

  child.once('exit', (code, signal) => {
    if (signal) {
      process.exit(0);
    }
    process.exit(code ?? 1);
  });

  await waitForPort('127.0.0.1', internalPort, 20000);
  const bridge = await createTcpBridge({
    listenHost: '0.0.0.0',
    listenPort: publicPort,
    targetHost: '127.0.0.1',
    targetPort: internalPort,
  });

  const shutdown = async () => {
    child.kill('SIGTERM');
    await bridge.close();
  };
  process.once('SIGTERM', () => void shutdown());
  process.once('SIGINT', () => void shutdown());
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(`Staging API entrypoint failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
