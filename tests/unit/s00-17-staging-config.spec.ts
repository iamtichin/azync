import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ALLOWED_API_HOSTS, resolveApiHost } from '../../apps/api/src/host.js';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

describe('S00-17 staging proxy and immutable build configuration', () => {
  it('configures Caddy v2 with tls internal, timeouts, body cap, case-insensitive private route denial, and SSE exclusion', () => {
    const caddyfile = readFileSync(path.join(repoRoot, 'infra/proxy/Caddyfile'), 'utf8');
    expect(caddyfile).toContain('admin off');
    expect(caddyfile).toContain('auto_https disable_redirects');
    expect(caddyfile).toContain('skip_install_trust');
    expect(caddyfile).toContain('tls internal');
    expect(caddyfile).toContain('read_body 10s');
    expect(caddyfile).toContain('read_header 5s');
    expect(caddyfile).toContain('write 15s');
    expect(caddyfile).toContain('max_size 1MB');
    expect(caddyfile).toContain('path_regexp private (?i)^/(ops|internal|metrics)(/|$)');
    expect(caddyfile).toContain('respond @private_routes 403');
    expect(caddyfile).toContain('path_regexp sse (?i)^/(events|api/events|sse)(/|$)');
    expect(caddyfile).toContain('respond @sse_excluded 404');
    expect(caddyfile).toContain('reverse_proxy {$AZYNC_API_UPSTREAM:api:3000}');
  });

  it('builds non-root 10001:10001 production backend and proxy stages without dev secrets', () => {
    const dockerfile = readFileSync(path.join(repoRoot, 'infra/docker/backend.Dockerfile'), 'utf8');
    expect(dockerfile).toContain('FROM node:24.18.0-bookworm-slim AS builder');
    expect(dockerfile).toContain('ENV NODE_ENV=production');
    expect(dockerfile).toContain('USER 10001:10001');
    expect(dockerfile).toContain('AS migrator');
    expect(dockerfile).toContain('AS api');
    expect(dockerfile).toContain('AS worker');
    expect(dockerfile).toContain('CMD ["node", "/app/dist/main.js"]');
    expect(dockerfile).not.toContain('staging-api-entrypoint.mjs');
    expect(dockerfile).not.toContain('ln -sf ./.pnpm/node_modules/drizzle-orm');
    expect(dockerfile).not.toContain('.env');
    expect(dockerfile).not.toContain('tests/');

    const proxyDockerfile = readFileSync(path.join(repoRoot, 'infra/docker/proxy.Dockerfile'), 'utf8');
    expect(proxyDockerfile).toContain('FROM caddy:2-alpine@sha256:');
    expect(proxyDockerfile).toContain('USER 10001:10001');
    expect(proxyDockerfile).toContain('caddy validate --config /etc/caddy/Caddyfile');
  });

  it('isolates staging Compose networks with non-root proxy, resource caps, and one-shot migrator', () => {
    const compose = readFileSync(path.join(repoRoot, 'infra/docker/compose.staging.yml'), 'utf8');
    expect(compose).toContain('internal: true');
    expect(compose).toContain('HOST: "0.0.0.0"');
    expect(compose).not.toContain('INTERNAL_PORT');
    expect(compose).toContain('127.0.0.1:${AZYNC_STAGING_HTTPS_PORT:-18443}:8443');
    expect(compose).toContain('condition: service_completed_successfully');
    expect(compose).toContain('restart: "no"');
    expect(compose).toContain('AZYNC_SIMULATE_EXPAND_V2');
    expect(compose).toContain('https://127.0.0.1:18443');
    expect(compose).not.toContain('cap_add');
    expect(compose).toContain('pids_limit:');
    expect(compose).toContain('mem_limit:');
  });

  it('includes SHA-pinned staging image build, non-root check, and CRITICAL,HIGH Trivy scan in security.yml without GHCR push', () => {
    const workflow = readFileSync(path.join(repoRoot, '.github/workflows/security.yml'), 'utf8');
    expect(workflow).toContain('staging-image-proof:');
    expect(workflow).toContain('scan-type: "image"');
    expect(workflow).toContain('severity: "CRITICAL,HIGH"');
    expect(workflow).toContain('trivyignores: "infra/docker/.trivyignore"');
    expect(workflow).toContain('aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25');
    expect(workflow).not.toContain('docker push');
    expect(workflow).not.toContain('ghcr.io');
  });

  it('defaults API HOST to 127.0.0.1 and enforces strict allowlist', () => {
    expect(ALLOWED_API_HOSTS).toEqual(['127.0.0.1', '0.0.0.0', '::1']);
    expect(resolveApiHost(undefined)).toBe('127.0.0.1');
    expect(resolveApiHost('   ')).toBe('127.0.0.1');
    expect(resolveApiHost('0.0.0.0')).toBe('0.0.0.0');
    expect(resolveApiHost('::1')).toBe('::1');
    expect(() => resolveApiHost('192.168.1.10')).toThrow(/HOST must be one of/);
    expect(() => resolveApiHost('localhost')).toThrow(/HOST must be one of/);
  });
});
