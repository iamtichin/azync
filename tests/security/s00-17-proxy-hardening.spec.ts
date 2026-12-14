import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveApiHost } from '../../apps/api/src/host.js';
import {
  assertBootstrapDbUrl,
  assertStagingRolePassword,
} from '../../infra/scripts/staging-migrator-entrypoint.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
});

describe('S00-17 staging proxy and container hardening security boundaries', () => {
  it('enforces drop-all capabilities, non-root user, and no-new-privileges across staging services', () => {
    const compose = readFileSync(path.join(repoRoot, 'infra/docker/compose.staging.yml'), 'utf8');
    const capDropMatches = compose.match(/cap_drop:\s*\r?\n\s*-\s*ALL/g) ?? [];
    const noNewPrivMatches = compose.match(/no-new-privileges:true/g) ?? [];
    const nonRootMatches = compose.match(/user:\s*"10001:10001"/g) ?? [];
    expect(capDropMatches.length).toBeGreaterThanOrEqual(4);
    expect(noNewPrivMatches.length).toBeGreaterThanOrEqual(4);
    expect(nonRootMatches.length).toBeGreaterThanOrEqual(4);
    expect(compose).not.toMatch(/syn_[a-z0-9_]+/i);
  });

  it('sets defensive response headers, strips Server, and strips spoofable client-IP headers in Caddyfile', () => {
    const caddyfile = readFileSync(path.join(repoRoot, 'infra/proxy/Caddyfile'), 'utf8');
    expect(caddyfile).toContain('X-Content-Type-Options "nosniff"');
    expect(caddyfile).toContain('X-Frame-Options "DENY"');
    expect(caddyfile).toContain('Referrer-Policy "no-referrer"');
    expect(caddyfile).toContain('-Server');
    expect(caddyfile).toContain('header_up -X-Client-IP');
    expect(caddyfile).toContain('header_up -CF-Connecting-IP');
    expect(caddyfile).toContain('header_up -True-Client-IP');
    expect(caddyfile).toContain('header_up -Fastly-Client-Ip');
    expect(caddyfile).toContain('header_up -Forwarded');
    expect(caddyfile).toContain('header_up X-Forwarded-For {remote_host}');
    expect(caddyfile).toContain('header_up X-Real-IP {remote_host}');
  });

  it('rejects empty, placeholder, and syn_ passwords and invalid BOOTSTRAP_DATABASE_URL in production mode', () => {
    process.env.NODE_ENV = 'production';
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', '')).toThrow(/required/);
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', 'change_me_123')).toThrow(/placeholder/);
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', 'syn_api_1234')).toThrow(/synthetic/);
    expect(assertStagingRolePassword('API_RUNTIME_PASSWORD', 'stg_api_strong_pass')).toBe('stg_api_strong_pass');

    expect(() => assertBootstrapDbUrl('', 'production')).toThrow(/required/);
    expect(() =>
      assertBootstrapDbUrl('postgres://azync_bootstrap:change_me_123@postgres:5432/db', 'production'),
    ).toThrow(/placeholder/);
    expect(() =>
      assertBootstrapDbUrl('postgres://azync_bootstrap:syn_boot_123@postgres:5432/db', 'production'),
    ).toThrow(/synthetic/);
    expect(() =>
      assertBootstrapDbUrl('postgres://azync_bootstrap:stg_boot_123@postgres:5432/db?sslmode=disable', 'production'),
    ).toThrow(/SSL/);
    expect(
      assertBootstrapDbUrl('postgres://azync_bootstrap:stg_boot_123@postgres:5432/db', 'production'),
    ).toBe('postgres://azync_bootstrap:stg_boot_123@postgres:5432/db');
  });

  it('pins Caddy base image by sha256 digest, sets expiry dates in .trivyignore, and rejects non-allowlisted HOST values', () => {
    const proxyDockerfile = readFileSync(path.join(repoRoot, 'infra/docker/proxy.Dockerfile'), 'utf8');
    expect(proxyDockerfile).toMatch(/^FROM caddy:2-alpine@sha256:[0-9a-f]{64}/m);

    const trivyignore = readFileSync(path.join(repoRoot, 'infra/docker/.trivyignore'), 'utf8');
    expect(trivyignore).toMatch(/CVE-2026-78661\s+exp:\d{4}-\d{2}-\d{2}/);
    expect(trivyignore).toMatch(/CVE-2026-116591\s+exp:\d{4}-\d{2}-\d{2}/);

    expect(resolveApiHost(undefined)).toBe('127.0.0.1');
    expect(() => resolveApiHost('10.0.0.1')).toThrow(/HOST must be one of/);
    expect(() => resolveApiHost('0.0.0.0:3000')).toThrow(/HOST must be one of/);
  });
});
