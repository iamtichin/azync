import http from 'node:http';
import { describe, expect, it } from 'vitest';
import {
  GuardedDiscoveryFetcher,
  isForbiddenIp,
  IsolatedBrowserRunner,
  parseIpv4,
  parseIpv6,
  SandboxPolicyError,
  validateLaunchPolicy,
  validateTargetDestination,
} from '@azync/browser-sandbox';
import { computeAffected } from '../../scripts/check-affected.mjs';

describe('S00-09 Browser Sandbox Policy & Adapter Unit Tests (P08.11)', () => {
  it('blocks all denied IPv4, IPv6, and IPv4-mapped IPv6 CIDRs', () => {
    const forbiddenIps = [
      '127.0.0.1',
      '127.255.255.254',
      '10.0.0.1',
      '172.16.0.1',
      '172.31.255.254',
      '192.168.1.10',
      '169.254.169.254',
      '100.64.0.1',
      '0.0.0.0',
      '224.0.0.1',
      '240.0.0.1',
      '::1',
      '::',
      'fc00::1',
      'fd00:ec2::254',
      'fe80::1',
      'ff00::1',
      '::ffff:127.0.0.1',
      '::ffff:169.254.169.254',
      '::ffff:0a00:0001',
      '::ffff:7f00:1',
    ];

    for (const ip of forbiddenIps) {
      expect(isForbiddenIp(ip).forbidden, `expected ${ip} to be forbidden`).toBe(true);
    }

    expect(isForbiddenIp('93.184.216.34').forbidden).toBe(false);
    expect(isForbiddenIp('2606:2800:220:1:248:1893:25c8:1946').forbidden).toBe(false);
  });

  it('parses and blocks octal, hex, integer, and short IPv4 bypass forms', async () => {
    expect(parseIpv4('0177.0.0.1')).toBe(0x7f000001);
    expect(parseIpv4('0x7f000001')).toBe(0x7f000001);
    expect(parseIpv4('2130706433')).toBe(0x7f000001);
    expect(parseIpv4('127.1')).toBe(0x7f000001);
    expect(parseIpv6('[::ffff:169.254.169.254]')).not.toBeNull();

    const bypassUrls = [
      'http://0177.0.0.1/admin',
      'http://0x7f000001/admin',
      'http://2130706433/admin',
      'http://127.1/admin',
      'http://[::ffff:169.254.169.254]/latest/meta-data/',
    ];

    for (const url of bypassUrls) {
      await expect(validateTargetDestination(url)).rejects.toMatchObject({
        code: 'FORBIDDEN_DESTINATION',
      });
    }
  });

  it('rejects non-HTTP(S) protocols, embedded credentials, and internal hostnames', async () => {
    await expect(validateTargetDestination('file:///etc/passwd')).rejects.toMatchObject({
      code: 'FORBIDDEN_PROTOCOL',
    });
    await expect(validateTargetDestination('ftp://example.com/file')).rejects.toMatchObject({
      code: 'FORBIDDEN_PROTOCOL',
    });
    await expect(validateTargetDestination('data:text/html,<h1>hi</h1>')).rejects.toMatchObject({
      code: 'FORBIDDEN_PROTOCOL',
    });
    await expect(validateTargetDestination('ws://example.com/ws')).rejects.toMatchObject({
      code: 'FORBIDDEN_PROTOCOL',
    });
    await expect(validateTargetDestination('https://user:pass@example.com/')).rejects.toMatchObject({
      code: 'FORBIDDEN_CREDENTIALS',
    });

    for (const host of [
      'http://localhost/',
      'http://sub.localhost/',
      'http://printer.local/',
      'http://db.internal/',
      'http://metadata.google.internal/computeMetadata/v1/',
    ]) {
      await expect(validateTargetDestination(host)).rejects.toMatchObject({
        code: 'FORBIDDEN_HOSTNAME',
      });
    }
  });

  it('prevents DNS rebinding when any A or AAAA record resolves to a forbidden CIDR', async () => {
    await expect(
      validateTargetDestination('https://jobs.example.test/posting', {
        lookupAll: async () => [
          { address: '93.184.216.34', family: 4 },
          { address: '::ffff:169.254.169.254', family: 6 },
        ],
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN_DESTINATION' });

    const ok = await validateTargetDestination('https://jobs.example.test/posting', {
      lookupAll: async () => [{ address: '93.184.216.34', family: 4 }],
    });
    expect(ok.resolvedAddresses).toEqual(['93.184.216.34']);
  });

  it('fails closed with UNSAFE_BROWSER_DISABLED on unsafe launch policies', () => {
    const unsafeConfigs = [
      { mode: 'discovery' as const, chromiumArgs: ['--no-sandbox'], serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, chromiumArgs: ['--disable-setuid-sandbox'], serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, chromiumArgs: ['--disable-web-security'], serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, allowUnsafeFallback: true, serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, privileged: true, serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, runAsRoot: true, serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, dockerSocketMounted: true, serviceWorkers: 'block' as const },
      { mode: 'discovery' as const, serviceWorkers: 'allow' as const },
      { mode: 'pdf-renderer' as const, serviceWorkers: 'block' as const, allowOutbound: true },
    ];

    for (const cfg of unsafeConfigs) {
      expect(() => validateLaunchPolicy(cfg)).toThrowError(SandboxPolicyError);
      try {
        validateLaunchPolicy(cfg);
      } catch (err) {
        expect((err as SandboxPolicyError).code).toBe('UNSAFE_BROWSER_DISABLED');
      }
      expect(() => new IsolatedBrowserRunner(cfg)).toThrowError(SandboxPolicyError);
    }
  });

  it('blocks SSRF redirect chains and enforces maxRedirects in GuardedDiscoveryFetcher', async () => {
    let fetchCalls = 0;
    const fetcher = new GuardedDiscoveryFetcher({
      maxRedirects: 2,
      lookupAll: async () => [{ address: '93.184.216.34', family: 4 }],
      fetchImpl: async () => {
        fetchCalls += 1;
        return new Response(null, {
          status: 302,
          headers: { location: 'http://169.254.169.254/latest/meta-data/' },
        });
      },
    });

    await expect(fetcher.fetch('https://jobs.example.test/start')).rejects.toMatchObject({
      code: 'FORBIDDEN_DESTINATION',
    });
    expect(fetchCalls).toBe(1);

    const loopFetcher = new GuardedDiscoveryFetcher({
      maxRedirects: 2,
      lookupAll: async () => [{ address: '93.184.216.34', family: 4 }],
      fetchImpl: async (url) =>
        new Response(null, {
          status: 302,
          headers: { location: `${String(url)}?next=1` },
        }),
    });

    await expect(loopFetcher.fetch('https://jobs.example.test/loop')).rejects.toMatchObject({
      code: 'REDIRECT_LIMIT_EXCEEDED',
    });
  });

  it('uses pinned-IP transport without duplicate DNS lookups and enforces streaming maxBytes', async () => {
    const server = http.createServer((req, res) => {
      if (req.url === '/ok') {
        res.writeHead(200, { 'content-type': 'text/plain' });
        res.end('PINNED_OK');
        return;
      }
      if (req.url === '/stream-large') {
        res.writeHead(200, { 'content-type': 'application/octet-stream' });
        res.write(Buffer.alloc(64, 0x61));
        res.write(Buffer.alloc(64, 0x62));
        res.end();
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const address = server.address();
      if (!address || typeof address === 'string') {
        throw new Error('Failed to bind local fixture server');
      }

      let lookupAllCalls = 0;
      const fetcher = new GuardedDiscoveryFetcher({
        maxBytes: 100,
        authorizedFixtureAllowlist: [`127.0.0.1:${address.port}`],
        lookupAll: async () => {
          lookupAllCalls += 1;
          return [{ address: '127.0.0.1', family: 4 }];
        },
      });

      const okRes = await fetcher.fetch(`http://127.0.0.1:${address.port}/ok`);
      expect(okRes.status).toBe(200);
      expect(okRes.body.toString('utf8')).toBe('PINNED_OK');
      expect(lookupAllCalls).toBeLessThanOrEqual(1);

      await expect(
        fetcher.fetch(`http://127.0.0.1:${address.port}/stream-large`),
      ).rejects.toMatchObject({ code: 'RESPONSE_TOO_LARGE' });
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('aborts service-worker script requests at the network route layer even on allowlisted origins', async () => {
    const runner = new IsolatedBrowserRunner({
      mode: 'discovery',
      authorizedFixtureAllowlist: ['127.0.0.1:8080'],
    });
    const audit = {
      profileDir: '/tmp/test-profile',
      profileCleanedUp: false,
      blockedRequests: [] as Array<{ url: string; reason: string }>,
      allowedRequests: [] as string[],
    };

    const abortedWith: string[] = [];
    let continued = false;

    await runner.handleRoute(
      {
        request: () =>
          ({
            url: () => 'http://127.0.0.1:8080/sw.js',
            headers: () => ({ 'service-worker': 'script' }),
          }) as never,
        abort: async (errorCode?: string) => {
          abortedWith.push(errorCode ?? '');
        },
        continue: async () => {
          continued = true;
        },
      },
      audit,
    );

    expect(continued).toBe(false);
    expect(abortedWith).toEqual(['blockedbyclient']);
    expect(audit.blockedRequests).toEqual([
      { url: 'http://127.0.0.1:8080/sw.js', reason: 'SERVICE_WORKER_BLOCKED' },
    ]);
  });

  it('maps packages/browser-sandbox, infra/docker/, and infra/network/ in check-affected.mjs', () => {
    const pkgRes = computeAffected(['packages/browser-sandbox/src/policy.ts']);
    expect(pkgRes.affectedTargets).toEqual(
      expect.arrayContaining([
        'packages/browser-sandbox',
        'tests/unit',
        'tests/security',
        'tests/integration',
      ]),
    );

    const dockerRes = computeAffected(['infra/docker/browser-sandbox.Dockerfile']);
    expect(dockerRes.affectedTargets).toEqual(
      expect.arrayContaining([
        'infra/docker/',
        'packages/browser-sandbox',
        'tests/security',
        'tests/integration',
      ]),
    );

    const netRes = computeAffected(['infra/network/egress-policy.json']);
    expect(netRes.affectedTargets).toEqual(
      expect.arrayContaining([
        'infra/network/',
        'packages/browser-sandbox',
        'tests/security',
        'tests/integration',
      ]),
    );
  });
});
