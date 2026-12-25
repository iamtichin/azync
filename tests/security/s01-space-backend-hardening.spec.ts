import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SafeBoundaryErrorResponseSchema } from '@azync/contracts';
import { createDefaultMetricsRegistry, createSafeLogger } from '@azync/observability';
import { startAzyncApiServer } from '../../apps/api/src/auth/index.js';

describe('S01 Space Backend Edge Hardening (Headers, Bounded Rate Limiter & /devices Route Group)', () => {
  const logger = createSafeLogger({
    service: 'api-s01-space-hardening-test',
    sink: { write: () => undefined },
  });
  const metricsRegistry = createDefaultMetricsRegistry();

  let baseUrl = '';
  let closeServer: () => Promise<void> = async () => undefined;

  beforeAll(async () => {
    const server = await startAzyncApiServer({
      logger,
      metricsRegistry,
      rateLimit: {
        windowMs: 60_000,
        maxRequests: 3,
        maxTrackedKeys: 8,
      },
    });
    baseUrl = server.baseUrl;
    closeServer = server.close;
  });

  afterAll(async () => {
    await closeServer();
  });

  it('sets all 7 standard security headers and strips x-powered-by on health and API routes', async () => {
    for (const path of ['/health/live', '/me']) {
      const res = await fetch(`${baseUrl}${path}`);
      expect(res.headers.get('x-powered-by')).toBeNull();
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      expect(res.headers.get('referrer-policy')).toBe('no-referrer');
      expect(res.headers.get('cross-origin-opener-policy')).toBe('same-origin');
      expect(res.headers.get('cross-origin-resource-policy')).toBe('same-origin');
      expect(res.headers.get('permissions-policy')).toBe(
        'camera=(), microphone=(), geolocation=()',
      );
      expect(res.headers.get('content-security-policy')).toBe(
        "default-src 'none'; frame-ancestors 'none'",
      );
    }
  });

  it('enforces bounded sliding-window rate limits with Retry-After and exempts /health/live & /health/ready', async () => {
    // Use a dedicated Bearer token so this test has its own bucket
    const headers = { authorization: 'Bearer synthetic-rate-limit-token-01' };

    for (let i = 0; i < 3; i += 1) {
      const res = await fetch(`${baseUrl}/me`, { headers });
      expect(res.status).toBe(401);
    }

    const limitedRes = await fetch(`${baseUrl}/me`, { headers });
    expect(limitedRes.status).toBe(429);
    const retryAfter = limitedRes.headers.get('retry-after');
    expect(retryAfter).toBeTruthy();
    expect(Number(retryAfter)).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(Number(retryAfter))).toBe(true);

    const parsed = SafeBoundaryErrorResponseSchema.parse(await limitedRes.json());
    expect(parsed.errorCode).toBe('RATE_LIMITED');
    expect(parsed.statusCode).toBe(429);
    expect(parsed.retryable).toBe(true);

    // Health probes remain exempt from rate limiting even after bucket exhaustion
    for (let i = 0; i < 5; i += 1) {
      const liveRes = await fetch(`${baseUrl}/health/live`);
      expect(liveRes.status).toBe(200);
      const readyRes = await fetch(`${baseUrl}/health/ready`);
      expect(readyRes.status).toBe(200);
    }
  });

  it('ignores spoofed X-Forwarded-For headers and bounds tracked keys to maxTrackedKeys', async () => {
    // Exhaust the socket-IP bucket with 3 requests, then send 50 distinct X-Forwarded-For headers.
    // None of the spoofed IPs may bypass the socket rate limit.
    for (let i = 0; i < 50; i += 1) {
      const res = await fetch(`${baseUrl}/me`, {
        headers: {
          'x-forwarded-for': `203.0.113.${(i % 250) + 1}`,
        },
      });
      if (i >= 3) {
        expect(res.status).toBe(429);
      }
    }

    // Verify bounded eviction at maxTrackedKeys = 8 using distinct Bearer tokens:
    // Exhaust token-A (3 requests -> 4th would be 429), then send 9 other distinct tokens.
    // Because maxTrackedKeys = 8, token-A's bucket must be evicted so a subsequent request gets 401.
    const tokenA = 'Bearer synthetic-evict-token-00';
    for (let i = 0; i < 3; i += 1) {
      const res = await fetch(`${baseUrl}/me`, { headers: { authorization: tokenA } });
      expect(res.status).toBe(401);
    }
    const blocked = await fetch(`${baseUrl}/me`, { headers: { authorization: tokenA } });
    expect(blocked.status).toBe(429);

    for (let k = 1; k <= 9; k += 1) {
      const res = await fetch(`${baseUrl}/me`, {
        headers: { authorization: `Bearer synthetic-evict-token-${k}` },
      });
      expect(res.status).toBe(401);
    }

    const afterEviction = await fetch(`${baseUrl}/me`, { headers: { authorization: tokenA } });
    expect(afterEviction.status).toBe(401);
  });

  it('maps /devices and /devices/* to route_group="devices" in HTTP metrics', async () => {
    await fetch(`${baseUrl}/devices/inst_route_group_check`, {
      method: 'PUT',
      headers: {
        authorization: 'Bearer synthetic-metrics-device-token',
        'content-type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    const rendered = metricsRegistry.renderPrometheusText();
    expect(rendered).toContain('route_group="devices"');
  });
});
