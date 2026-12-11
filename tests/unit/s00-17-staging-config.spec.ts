import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

describe('S00-17 staging proxy and immutable build configuration', () => {
  it('configures Caddy v2 with tls internal, timeouts, body cap, private route denial, and SSE exclusion', () => {
    const caddyfile = readFileSync(path.join(repoRoot, 'infra/proxy/Caddyfile'), 'utf8');
    expect(caddyfile).toContain('admin off');
    expect(caddyfile).toContain('tls internal');
    expect(caddyfile).toContain('read_body 10s');
    expect(caddyfile).toContain('read_header 5s');
    expect(caddyfile).toContain('write 15s');
    expect(caddyfile).toContain('max_size 1MB');
    expect(caddyfile).toContain('/ops');
    expect(caddyfile).toContain('/internal');
    expect(caddyfile).toContain('/metrics');
    expect(caddyfile).toContain('respond @private_routes 403');
    expect(caddyfile).toContain('/events');
    expect(caddyfile).toContain('/api/events');
    expect(caddyfile).toContain('/sse');
    expect(caddyfile).toContain('respond @sse_excluded 404');
    expect(caddyfile).toContain('reverse_proxy {$AZYNC_API_UPSTREAM:api:3000}');
  });

  it('builds non-root production backend stages without dev secrets', () => {
    const dockerfile = readFileSync(path.join(repoRoot, 'infra/docker/backend.Dockerfile'), 'utf8');
    expect(dockerfile).toContain('FROM node:24.18.0-bookworm-slim AS builder');
    expect(dockerfile).toContain('ENV NODE_ENV=production');
    expect(dockerfile).toContain('USER 10001:10001');
    expect(dockerfile).toContain('AS migrator');
    expect(dockerfile).toContain('AS api');
    expect(dockerfile).toContain('AS worker');
    expect(dockerfile).not.toContain('.env');
    expect(dockerfile).not.toContain('tests/');

    const proxyDockerfile = readFileSync(path.join(repoRoot, 'infra/docker/proxy.Dockerfile'), 'utf8');
    expect(proxyDockerfile).toContain('FROM caddy:2-alpine');
    expect(proxyDockerfile).toContain('caddy validate --config /etc/caddy/Caddyfile');
  });

  it('isolates staging Compose networks with proxy as sole public ingress and one-shot migrator', () => {
    const compose = readFileSync(path.join(repoRoot, 'infra/docker/compose.staging.yml'), 'utf8');
    expect(compose).toContain('internal: true');
    expect(compose).toContain('127.0.0.1:${AZYNC_STAGING_HTTPS_PORT:-18443}:8443');
    expect(compose).toContain('condition: service_completed_successfully');
    expect(compose).toContain('restart: "no"');
    expect(compose).toContain('AZYNC_SIMULATE_EXPAND_V2');
  });

  it('includes SHA-pinned staging image build and Trivy scan proof in security.yml without GHCR push', () => {
    const workflow = readFileSync(path.join(repoRoot, '.github/workflows/security.yml'), 'utf8');
    expect(workflow).toContain('staging-image-proof:');
    expect(workflow).toContain('scan-type: "image"');
    expect(workflow).toContain('aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25');
    expect(workflow).not.toContain('docker push');
    expect(workflow).not.toContain('ghcr.io');
  });
});
