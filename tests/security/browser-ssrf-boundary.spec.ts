import { readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  GuardedDiscoveryFetcher,
  SandboxPolicyError,
  validateTargetDestination,
} from '@azync/browser-sandbox';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');

interface FixtureServer {
  server: http.Server;
  port: number;
  hits: string[];
}

async function startFixtureServer(
  handler: (req: http.IncomingMessage, res: http.ServerResponse, hits: string[]) => void,
): Promise<FixtureServer> {
  const hits: string[] = [];
  const server = http.createServer((req, res) => {
    hits.push(`${req.method ?? 'GET'} ${req.url ?? '/'}`);
    handler(req, res, hits);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind local fixture server');
  }
  return { server, port: address.port, hits };
}

describe('S00-09 Browser SSRF & Network Boundary Security Tests (P08.11, P09.4)', () => {
  let benignFixture: FixtureServer;
  let trapFixture: FixtureServer;

  beforeAll(async () => {
    trapFixture = await startFixtureServer((_req, res) => {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('SECRET_TRAP_SHOULD_NEVER_BE_REACHED');
    });

    benignFixture = await startFixtureServer((req, res) => {
      if (req.url === '/ok') {
        res.writeHead(200, { 'content-type': 'text/plain' });
        res.end('BENIGN_FIXTURE_OK');
        return;
      }
      if (req.url === '/redirect-metadata') {
        res.writeHead(302, { location: 'http://169.254.169.254/latest/meta-data/' });
        res.end();
        return;
      }
      if (req.url === '/redirect-ipv6') {
        res.writeHead(302, { location: 'http://[::1]:8080/internal' });
        res.end();
        return;
      }
      if (req.url === '/redirect-trap') {
        res.writeHead(302, { location: `http://127.0.0.1:${trapFixture.port}/secret` });
        res.end();
        return;
      }
      res.writeHead(404);
      res.end('not found');
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => benignFixture.server.close(() => resolve()));
    await new Promise<void>((resolve) => trapFixture.server.close(() => resolve()));
  });

  it('aborts redirect traps to metadata, IPv6 loopback, and non-allowlisted loopback with zero trap hits', async () => {
    const fetcher = new GuardedDiscoveryFetcher({
      authorizedFixtureAllowlist: [`127.0.0.1:${benignFixture.port}`],
    });

    const okRes = await fetcher.fetch(`http://127.0.0.1:${benignFixture.port}/ok`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.toString('utf8')).toBe('BENIGN_FIXTURE_OK');

    for (const pathName of ['/redirect-metadata', '/redirect-ipv6', '/redirect-trap']) {
      await expect(
        fetcher.fetch(`http://127.0.0.1:${benignFixture.port}${pathName}`),
      ).rejects.toBeInstanceOf(SandboxPolicyError);
    }

    expect(trapFixture.hits).toEqual([]);
  });

  it('denies all outbound requests in pdf-renderer mode', async () => {
    await expect(
      validateTargetDestination('https://example.com/font.woff2', { mode: 'pdf-renderer' }),
    ).rejects.toMatchObject({ code: 'OUTBOUND_DISABLED' });
  });

  it('enforces non-root, seccomp, cap_drop ALL, read-only, no socket/secrets, and internal renderer network in compose/seccomp', () => {
    const composeRaw = readFileSync(
      path.join(repoRoot, 'infra', 'docker', 'compose.sandbox.yml'),
      'utf8',
    );
    expect(composeRaw).toContain('user: "10001:10001"');
    expect(composeRaw).toContain('no-new-privileges:true');
    expect(composeRaw).toContain('seccomp=../network/seccomp-browser.json');
    expect(composeRaw).toContain('read_only: true');
    expect(composeRaw).toContain('internal: true');
    expect(composeRaw).not.toContain('/var/run/docker.sock');
    expect(composeRaw).not.toContain('privileged: true');

    const seccomp = JSON.parse(
      readFileSync(path.join(repoRoot, 'infra', 'network', 'seccomp-browser.json'), 'utf8'),
    ) as { defaultAction: string; syscalls: Array<{ names: string[]; action: string }> };
    expect(seccomp.defaultAction).toBe('SCMP_ACT_ERRNO');
    const denyRule = seccomp.syscalls.find((s) => s.action === 'SCMP_ACT_ERRNO');
    expect(denyRule?.names).toEqual(
      expect.arrayContaining(['kexec_load', 'init_module', 'finit_module', 'reboot', 'mount', 'ptrace']),
    );
  });
});
