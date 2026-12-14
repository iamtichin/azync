import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

export function computeSyntheticLatencyMs(rng, p50Ms, p95Ms) {
  const u = rng();
  if (u < 0.5) {
    return Math.max(5, Math.round(p50Ms * (0.6 + u * 0.8)));
  }
  if (u < 0.95) {
    const t = (u - 0.5) / 0.45;
    return Math.round(p50Ms + t * (p95Ms - p50Ms));
  }
  return Math.round(p95Ms * (1.0 + (u - 0.95) * 4));
}

export async function startFakeProvidersServer({
  host = '127.0.0.1',
  port = 0,
  seed = 20261214,
  aiP50Ms = 45,
  aiP95Ms = 140,
  aiErrorRate = 0.05,
  jobP50Ms = 30,
  jobP95Ms = 95,
  jobErrorRate = 0.02,
  allowContainerBridge = false,
} = {}) {
  if (!allowContainerBridge && host !== '127.0.0.1' && host !== '::1' && host !== 'localhost') {
    throw new Error(`Fake providers must bind to loopback only (got "${host}")`);
  }

  const rng = createSeededRng(seed);
  const stats = {
    paidProviderCalls: 0,
    aiRequests: 0,
    aiInjectedErrors: 0,
    jobRequests: 0,
    jobInjectedErrors: 0,
    otlpBatches: 0,
    otlpBytes: 0,
    syntheticInputTokens: 0,
    syntheticOutputTokens: 0,
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', `http://${host}`);
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const bodyBuf = Buffer.concat(chunks);

      if (req.method === 'GET' && url.pathname === '/health') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', paidProviderCalls: 0 }));
        return;
      }

      if (req.method === 'GET' && url.pathname === '/stats') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(stats));
        return;
      }

      if (req.method === 'POST' && url.pathname === '/v1/traces') {
        stats.otlpBatches += 1;
        stats.otlpBytes += bodyBuf.length;
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ partialSuccess: {} }));
        return;
      }

      if (req.method === 'POST' && url.pathname === '/fake-ai/generate') {
        stats.aiRequests += 1;
        const forceError = url.searchParams.get('injectError') === '1';
        const delayMs = computeSyntheticLatencyMs(rng, aiP50Ms, aiP95Ms);
        const shouldError = forceError || rng() < aiErrorRate;
        setTimeout(() => {
          if (shouldError) {
            stats.aiInjectedErrors += 1;
            res.writeHead(503, { 'content-type': 'application/json' });
            res.end(
              JSON.stringify({
                error: 'SYNTHETIC_PROVIDER_UNAVAILABLE',
                paidProviderCalls: 0,
              }),
            );
            return;
          }
          stats.syntheticInputTokens += 320;
          stats.syntheticOutputTokens += 180;
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(
            JSON.stringify({
              ok: true,
              model: 'synthetic-local-v1',
              inputTokens: 320,
              outputTokens: 180,
              paidProviderCalls: 0,
            }),
          );
        }, delayMs);
        return;
      }

      if (req.method === 'GET' && url.pathname === '/fake-jobs/feed') {
        stats.jobRequests += 1;
        const forceError = url.searchParams.get('injectError') === '1';
        const delayMs = computeSyntheticLatencyMs(rng, jobP50Ms, jobP95Ms);
        const shouldError = forceError || rng() < jobErrorRate;
        setTimeout(() => {
          if (shouldError) {
            stats.jobInjectedErrors += 1;
            res.writeHead(502, { 'content-type': 'application/json' });
            res.end(
              JSON.stringify({
                error: 'SYNTHETIC_JOB_BOARD_TIMEOUT',
                paidProviderCalls: 0,
              }),
            );
            return;
          }
          res.writeHead(200, { 'content-type': 'application/json' });
          res.end(
            JSON.stringify({
              jobs: [
                { id: 'syn-job-1', title: 'Synthetic Engineer I', source: 'local-fixture' },
                { id: 'syn-job-2', title: 'Synthetic Engineer II', source: 'local-fixture' },
              ],
              paidProviderCalls: 0,
            }),
          );
        }, delayMs);
        return;
      }

      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'NOT_FOUND' }));
    });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const addr = server.address();
      const boundPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({
        host,
        port: boundPort,
        baseUrl: `http://${host}:${boundPort}`,
        getStats: () => ({ ...stats }),
        close: () =>
          new Promise((resClose, rejClose) => {
            server.close((err) => (err ? rejClose(err) : resClose()));
          }),
      });
    });
  });
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  const args = process.argv.slice(2);
  const containerBridge = args.includes('--container-bridge');
  const portIdx = args.indexOf('--port');
  const port = portIdx >= 0 && args[portIdx + 1] ? Number.parseInt(args[portIdx + 1], 10) : 4000;
  const seedIdx = args.indexOf('--seed');
  const seed = seedIdx >= 0 && args[seedIdx + 1] ? Number.parseInt(args[seedIdx + 1], 10) : 20261214;
  startFakeProvidersServer({
    host: containerBridge ? '0.0.0.0' : '127.0.0.1',
    port,
    seed,
    allowContainerBridge: containerBridge,
  }).then((srv) => {
    console.log(`Fake providers listening on ${srv.baseUrl}`);
  });
}
