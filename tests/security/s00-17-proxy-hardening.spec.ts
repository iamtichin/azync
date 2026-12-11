import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { assertStagingRolePassword } from '../../infra/scripts/staging-migrator-entrypoint.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
});

describe('S00-17 staging proxy and container hardening security boundaries', () => {
  it('enforces drop-all capabilities and no-new-privileges across staging services', () => {
    const compose = readFileSync(path.join(repoRoot, 'infra/docker/compose.staging.yml'), 'utf8');
    const capDropMatches = compose.match(/cap_drop:\s*\r?\n\s*-\s*ALL/g) ?? [];
    const noNewPrivMatches = compose.match(/no-new-privileges:true/g) ?? [];
    expect(capDropMatches.length).toBeGreaterThanOrEqual(4);
    expect(noNewPrivMatches.length).toBeGreaterThanOrEqual(4);
    expect(compose).not.toMatch(/syn_[a-z0-9_]+/i);
  });

  it('sets defensive response headers and strips Server header in Caddyfile', () => {
    const caddyfile = readFileSync(path.join(repoRoot, 'infra/proxy/Caddyfile'), 'utf8');
    expect(caddyfile).toContain('X-Content-Type-Options "nosniff"');
    expect(caddyfile).toContain('X-Frame-Options "DENY"');
    expect(caddyfile).toContain('Referrer-Policy "no-referrer"');
    expect(caddyfile).toContain('-Server');
  });

  it('rejects empty, placeholder, and syn_ passwords in production mode', () => {
    process.env.NODE_ENV = 'production';
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', '')).toThrow(/required/);
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', 'change_me_123')).toThrow(/placeholder/);
    expect(() => assertStagingRolePassword('API_RUNTIME_PASSWORD', 'syn_api_1234')).toThrow(/synthetic/);
    expect(assertStagingRolePassword('API_RUNTIME_PASSWORD', 'stg_api_strong_pass')).toBe('stg_api_strong_pass');
  });
});
