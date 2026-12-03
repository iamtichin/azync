import type { LookupAddress, LookupOptions } from 'node:dns';
import { accessSync, constants, mkdtempSync, rmSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { chromium, type BrowserContext, type Page, type Route } from 'playwright-core';
import {
  SandboxPolicyError,
  validateLaunchPolicy,
  validateTargetDestination,
  type LookupAllFn,
  type SandboxMode,
  type ValidatedDestination,
} from './policy.js';

export interface GuardedDiscoveryFetcherOptions {
  maxRedirects?: number;
  maxBytes?: number;
  timeoutMs?: number;
  authorizedFixtureAllowlist?: string[];
  lookupAll?: LookupAllFn;
  fetchImpl?: typeof fetch;
}

export interface GuardedFetchResult {
  status: number;
  headers: Headers;
  body: Buffer;
  finalUrl: string;
  redirectChain: string[];
}

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

interface TransportResponse {
  status: number;
  headers: Headers;
  body: Buffer;
}

function toWebHeaders(rawHeaders: http.IncomingHttpHeaders): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(rawHeaders)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        headers.append(key, item);
      }
    } else if (typeof value === 'string') {
      headers.set(key, value);
    }
  }
  return headers;
}

function createPinnedLookup(pinnedIp: string): net.LookupFunction {
  const family: 4 | 6 = net.isIP(pinnedIp) === 6 ? 6 : 4;
  return (_hostname, options, callback) => {
    if (typeof options === 'function') {
      (options as (err: NodeJS.ErrnoException | null, address: string, family: number) => void)(
        null,
        pinnedIp,
        family,
      );
      return;
    }
    const opts = options as LookupOptions | undefined;
    if (opts && opts.all) {
      (callback as unknown as (err: NodeJS.ErrnoException | null, addresses: LookupAddress[]) => void)(
        null,
        [{ address: pinnedIp, family }],
      );
      return;
    }
    callback(null, pinnedIp, family);
  };
}

async function pinnedHttpRequest(
  validated: ValidatedDestination,
  timeoutMs: number,
  maxBytes: number,
): Promise<TransportResponse> {
  const pinnedIp = validated.resolvedAddresses[0];
  if (!pinnedIp) {
    throw new SandboxPolicyError(
      'DNS_RESOLUTION_FAILED',
      `No resolved IP address available for ${validated.hostname}`,
    );
  }

  const transport = validated.url.protocol === 'https:' ? https : http;
  const port = validated.port ? Number.parseInt(validated.port, 10) : undefined;

  return new Promise<TransportResponse>((resolve, reject) => {
    let settled = false;
    let resRef: http.IncomingMessage | undefined;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resRef?.destroy();
      req.destroy();
      reject(err);
    };

    const succeed = (result: TransportResponse) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const req = transport.request(
      {
        protocol: validated.url.protocol,
        hostname: validated.hostname,
        ...(port !== undefined && Number.isFinite(port) ? { port } : {}),
        path: `${validated.url.pathname}${validated.url.search}`,
        method: 'GET',
        lookup: createPinnedLookup(pinnedIp),
      },
      (res) => {
        resRef = res;
        const status = res.statusCode ?? 0;
        const headers = toWebHeaders(res.headers);

        if (REDIRECT_STATUSES.has(status)) {
          res.destroy();
          succeed({ status, headers, body: Buffer.alloc(0) });
          return;
        }

        const contentLengthHeader = headers.get('content-length');
        if (contentLengthHeader) {
          const declared = Number.parseInt(contentLengthHeader, 10);
          if (Number.isFinite(declared) && declared > maxBytes) {
            fail(
              new SandboxPolicyError(
                'RESPONSE_TOO_LARGE',
                `Declared response size ${declared} exceeds limit ${maxBytes}`,
              ),
            );
            return;
          }
        }

        const chunks: Buffer[] = [];
        let totalBytes = 0;

        res.on('data', (chunk: Buffer | string) => {
          const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
          totalBytes += buf.byteLength;
          if (totalBytes > maxBytes) {
            fail(
              new SandboxPolicyError(
                'RESPONSE_TOO_LARGE',
                `Response size ${totalBytes} exceeds limit ${maxBytes}`,
              ),
            );
            return;
          }
          chunks.push(buf);
        });

        res.on('end', () => {
          succeed({ status, headers, body: Buffer.concat(chunks) });
        });

        res.on('error', (err) => {
          fail(err);
        });
      },
    );

    const timer = setTimeout(() => {
      fail(new Error(`Pinned HTTP request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    req.on('error', (err) => {
      fail(err);
    });

    req.end();
  });
}

export class GuardedDiscoveryFetcher {
  private readonly maxRedirects: number;
  private readonly maxBytes: number;
  private readonly timeoutMs: number;
  private readonly authorizedFixtureAllowlist: string[] | undefined;
  private readonly lookupAll: LookupAllFn | undefined;
  private readonly fetchImpl: typeof fetch | undefined;

  constructor(options: GuardedDiscoveryFetcherOptions = {}) {
    this.maxRedirects = options.maxRedirects ?? 3;
    this.maxBytes = options.maxBytes ?? 2 * 1024 * 1024;
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.authorizedFixtureAllowlist = options.authorizedFixtureAllowlist;
    this.lookupAll = options.lookupAll;
    this.fetchImpl = options.fetchImpl;
  }

  async fetch(rawUrl: string): Promise<GuardedFetchResult> {
    let currentUrl = rawUrl;
    const redirectChain: string[] = [];

    for (let hop = 0; hop <= this.maxRedirects; hop += 1) {
      const validated = await validateTargetDestination(currentUrl, {
        mode: 'discovery',
        authorizedFixtureAllowlist: this.authorizedFixtureAllowlist,
        lookupAll: this.lookupAll,
      });

      const response = this.fetchImpl
        ? await this.fetchWithOverride(this.fetchImpl, validated.href)
        : await pinnedHttpRequest(validated, this.timeoutMs, this.maxBytes);

      if (REDIRECT_STATUSES.has(response.status)) {
        const location = response.headers.get('location');
        if (!location) {
          throw new SandboxPolicyError(
            'FORBIDDEN_DESTINATION',
            `Redirect status ${response.status} missing Location header`,
          );
        }
        if (hop >= this.maxRedirects) {
          throw new SandboxPolicyError(
            'REDIRECT_LIMIT_EXCEEDED',
            `Exceeded maximum redirects (${this.maxRedirects})`,
            { redirectChain },
          );
        }
        const nextUrl = new URL(location, validated.href).href;
        redirectChain.push(nextUrl);
        currentUrl = nextUrl;
        continue;
      }

      return {
        status: response.status,
        headers: response.headers,
        body: response.body,
        finalUrl: validated.href,
        redirectChain,
      };
    }

    throw new SandboxPolicyError(
      'REDIRECT_LIMIT_EXCEEDED',
      `Exceeded maximum redirects (${this.maxRedirects})`,
    );
  }

  private async fetchWithOverride(fetchImpl: typeof fetch, href: string): Promise<TransportResponse> {
    const response = await fetchImpl(href, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (REDIRECT_STATUSES.has(response.status)) {
      return {
        status: response.status,
        headers: response.headers,
        body: Buffer.alloc(0),
      };
    }

    const contentLengthHeader = response.headers.get('content-length');
    if (contentLengthHeader) {
      const declared = Number.parseInt(contentLengthHeader, 10);
      if (Number.isFinite(declared) && declared > this.maxBytes) {
        throw new SandboxPolicyError(
          'RESPONSE_TOO_LARGE',
          `Declared response size ${declared} exceeds limit ${this.maxBytes}`,
        );
      }
    }

    const arrayBuffer = await response.arrayBuffer();
    const body = Buffer.from(arrayBuffer);
    if (body.byteLength > this.maxBytes) {
      throw new SandboxPolicyError(
        'RESPONSE_TOO_LARGE',
        `Response size ${body.byteLength} exceeds limit ${this.maxBytes}`,
      );
    }

    return {
      status: response.status,
      headers: response.headers,
      body,
    };
  }
}

export interface IsolatedBrowserRunnerOptions {
  mode: SandboxMode;
  executablePath?: string;
  chromiumArgs?: string[];
  maxConcurrentSessions?: number;
  sessionTimeoutMs?: number;
  acquireTimeoutMs?: number;
  profileBaseDir?: string;
  authorizedFixtureAllowlist?: string[];
  lookupAll?: LookupAllFn;
  allowUnsafeFallback?: boolean;
  privileged?: boolean;
  runAsRoot?: boolean;
  dockerSocketMounted?: boolean;
  serviceWorkers?: 'allow' | 'block';
  allowOutbound?: boolean;
}

export interface BrowserSessionAudit {
  profileDir: string;
  profileCleanedUp: boolean;
  blockedRequests: Array<{ url: string; reason: string }>;
  allowedRequests: string[];
}

function resolveWritableProfileBase(preferred?: string): string {
  if (preferred) return preferred;
  const containerDir = '/run/browser-profiles';
  try {
    accessSync(containerDir, constants.W_OK);
    return containerDir;
  } catch {
    return os.tmpdir();
  }
}

export class IsolatedBrowserRunner {
  private readonly options: IsolatedBrowserRunnerOptions;
  private readonly maxConcurrentSessions: number;
  private activeSessions = 0;
  private peakConcurrentSessions = 0;
  private readonly waitQueue: Array<() => void> = [];

  constructor(options: IsolatedBrowserRunnerOptions) {
    this.options = options;
    this.maxConcurrentSessions = Math.max(1, options.maxConcurrentSessions ?? 2);
    this.assertLaunchPolicy();
  }

  assertLaunchPolicy(): void {
    validateLaunchPolicy({
      mode: this.options.mode,
      chromiumArgs: this.options.chromiumArgs ?? [],
      allowUnsafeFallback: this.options.allowUnsafeFallback ?? false,
      privileged: this.options.privileged ?? false,
      runAsRoot: this.options.runAsRoot ?? false,
      dockerSocketMounted: this.options.dockerSocketMounted ?? false,
      serviceWorkers: this.options.serviceWorkers ?? 'block',
      allowOutbound: this.options.allowOutbound ?? this.options.mode === 'discovery',
    });
  }

  getConcurrencyMetrics(): {
    activeSessions: number;
    peakConcurrentSessions: number;
    maxConcurrentSessions: number;
  } {
    return {
      activeSessions: this.activeSessions,
      peakConcurrentSessions: this.peakConcurrentSessions,
      maxConcurrentSessions: this.maxConcurrentSessions,
    };
  }

  private async acquireSlot(): Promise<void> {
    if (this.activeSessions < this.maxConcurrentSessions) {
      this.activeSessions += 1;
      this.peakConcurrentSessions = Math.max(this.peakConcurrentSessions, this.activeSessions);
      return;
    }

    const acquireTimeoutMs = this.options.acquireTimeoutMs ?? 15_000;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = this.waitQueue.indexOf(grant);
        if (idx !== -1) this.waitQueue.splice(idx, 1);
        reject(
          new SandboxPolicyError(
            'CONCURRENCY_LIMIT_TIMEOUT',
            `Timed out waiting for browser session slot (max=${this.maxConcurrentSessions})`,
          ),
        );
      }, acquireTimeoutMs);

      const grant = () => {
        clearTimeout(timer);
        this.activeSessions += 1;
        this.peakConcurrentSessions = Math.max(this.peakConcurrentSessions, this.activeSessions);
        resolve();
      };

      this.waitQueue.push(grant);
    });
  }

  private releaseSlot(): void {
    this.activeSessions = Math.max(0, this.activeSessions - 1);
    const next = this.waitQueue.shift();
    if (next) next();
  }

  async runSession<T>(
    fn: (page: Page, context: BrowserContext, audit: BrowserSessionAudit) => Promise<T>,
  ): Promise<{ result: T; audit: BrowserSessionAudit }> {
    this.assertLaunchPolicy();
    await this.acquireSlot();

    const baseDir = resolveWritableProfileBase(this.options.profileBaseDir);
    const profileDir = mkdtempSync(path.join(baseDir, 'azync-browser-'));
    const audit: BrowserSessionAudit = {
      profileDir,
      profileCleanedUp: false,
      blockedRequests: [],
      allowedRequests: [],
    };

    let context: BrowserContext | undefined;
    try {
      const executablePath =
        this.options.executablePath ?? process.env.CHROMIUM_EXECUTABLE_PATH ?? undefined;

      context = await chromium.launchPersistentContext(profileDir, {
        ...(executablePath ? { executablePath } : {}),
        headless: true,
        serviceWorkers: 'block',
        args: [...(this.options.chromiumArgs ?? [])],
        timeout: this.options.sessionTimeoutMs ?? 15_000,
      });

      await context.addInitScript(() => {
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker) {
          Object.defineProperty(navigator.serviceWorker, 'register', {
            value: () =>
              Promise.reject(
                new DOMException('Service workers are blocked by Azync sandbox policy', 'SecurityError'),
              ),
            configurable: false,
          });
        }
      });

      await context.route('**/*', (route) => this.handleRoute(route, audit));

      const page = context.pages()[0] ?? (await context.newPage());
      page.setDefaultTimeout(this.options.sessionTimeoutMs ?? 15_000);
      const result = await fn(page, context, audit);
      return { result, audit };
    } finally {
      if (context) {
        await context.close().catch(() => {});
      }
      rmSync(profileDir, { recursive: true, force: true });
      audit.profileCleanedUp = true;
      this.releaseSlot();
    }
  }

  async handleRoute(
    route: Pick<Route, 'request' | 'continue' | 'abort'>,
    audit: BrowserSessionAudit,
  ): Promise<void> {
    const req = route.request();
    const reqUrl = req.url();

    if (reqUrl === 'about:blank') {
      await route.continue();
      return;
    }

    const swHeader = req.headers()['service-worker'];
    if (swHeader?.toLowerCase() === 'script') {
      audit.blockedRequests.push({ url: reqUrl, reason: 'SERVICE_WORKER_BLOCKED' });
      await route.abort('blockedbyclient');
      return;
    }

    if (this.options.mode === 'pdf-renderer') {
      if (reqUrl.startsWith('data:')) {
        await route.continue();
        return;
      }
      audit.blockedRequests.push({ url: reqUrl, reason: 'OUTBOUND_DISABLED' });
      await route.abort('blockedbyclient');
      return;
    }

    try {
      await validateTargetDestination(reqUrl, {
        mode: 'discovery',
        authorizedFixtureAllowlist: this.options.authorizedFixtureAllowlist,
        lookupAll: this.options.lookupAll,
      });
      audit.allowedRequests.push(reqUrl);
      await route.continue();
    } catch (err) {
      const reason = err instanceof SandboxPolicyError ? err.code : 'FORBIDDEN_DESTINATION';
      audit.blockedRequests.push({ url: reqUrl, reason });
      await route.abort('blockedbyclient');
    }
  }
}
