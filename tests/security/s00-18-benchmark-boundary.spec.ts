import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { startFakeProvidersServer } from '../../infra/scripts/benchmark-fake-providers.mjs';
import { sanitizeBenchmarkText } from '../../infra/scripts/benchmark-helpers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

describe('S00-18 benchmark security & fail-closed boundaries', () => {
  it('refuses to bind fake provider server to non-loopback interfaces', async () => {
    await expect(startFakeProvidersServer({ host: '0.0.0.0' })).rejects.toThrow(
      /loopback only/i,
    );
  });

  it('redacts database credentials and API tokens from benchmark logs', () => {
    const raw =
      'error postgres://api_runtime:SuperSecretPass123@postgres:5432/db token=ghp_123456789012345678901234';
    const clean = sanitizeBenchmarkText(raw);
    expect(clean).not.toContain('SuperSecretPass123');
    expect(clean).not.toContain('ghp_123456789012345678901234');
    expect(clean).toContain('[REDACTED]');
  });

  it('keeps k6 negative threshold test configured with an impossible threshold to fail closed', () => {
    const negScript = readFileSync(
      path.join(repoRoot, 'tests', 'performance', 'k6-negative-threshold.js'),
      'utf8',
    );
    expect(negScript).toContain("http_req_duration: ['p(95)<0.001']");
  });
});
