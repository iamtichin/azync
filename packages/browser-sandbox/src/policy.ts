import dns from 'node:dns/promises';

export type SandboxMode = 'discovery' | 'pdf-renderer';

export type SandboxErrorCode =
  | 'FORBIDDEN_PROTOCOL'
  | 'FORBIDDEN_CREDENTIALS'
  | 'FORBIDDEN_HOSTNAME'
  | 'FORBIDDEN_DESTINATION'
  | 'DNS_RESOLUTION_FAILED'
  | 'UNSAFE_BROWSER_DISABLED'
  | 'REDIRECT_LIMIT_EXCEEDED'
  | 'RESPONSE_TOO_LARGE'
  | 'CONCURRENCY_LIMIT_TIMEOUT'
  | 'OUTBOUND_DISABLED';

export class SandboxPolicyError extends Error {
  readonly code: SandboxErrorCode;
  readonly details: Record<string, unknown> | undefined;

  constructor(code: SandboxErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = 'SandboxPolicyError';
    this.code = code;
    this.details = details;
  }
}

export const DENIED_IPV4_CIDRS = [
  '127.0.0.0/8',
  '10.0.0.0/8',
  '172.16.0.0/12',
  '192.168.0.0/16',
  '169.254.0.0/16',
  '100.64.0.0/10',
  '0.0.0.0/8',
  '224.0.0.0/4',
  '240.0.0.0/4',
] as const;

export const DENIED_IPV6_CIDRS = [
  '::1/128',
  '::/128',
  'fc00::/7',
  'fe80::/10',
  'ff00::/8',
  'fd00:ec2::254/128',
] as const;

export const DENIED_HOST_SUFFIXES = [
  '.local',
  '.internal',
  '.localhost',
  'metadata.google.internal',
] as const;

export const DENIED_EXACT_HOSTS = ['localhost', 'metadata.google.internal'] as const;

const UNSAFE_CHROMIUM_FLAGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-web-security',
];

export interface LookupRecord {
  address: string;
  family: 4 | 6;
}

export type LookupAllFn = (hostname: string) => Promise<LookupRecord[]>;

export interface DestinationValidationOptions {
  mode?: SandboxMode;
  allowedProtocols?: string[];
  authorizedFixtureAllowlist?: string[];
  lookupAll?: LookupAllFn;
}

export interface ValidatedDestination {
  url: URL;
  href: string;
  hostname: string;
  port: string;
  resolvedAddresses: string[];
}

export interface BrowserLaunchPolicyConfig {
  mode: SandboxMode;
  chromiumArgs?: string[];
  allowUnsafeFallback?: boolean;
  privileged?: boolean;
  runAsRoot?: boolean;
  dockerSocketMounted?: boolean;
  serviceWorkers?: 'allow' | 'block';
  allowOutbound?: boolean;
}

function parseIpv4Part(part: string): number | null {
  if (!part) return null;
  let value: number;
  if (/^0x[0-9a-f]+$/i.test(part)) {
    value = Number.parseInt(part, 16);
  } else if (/^0[0-7]+$/.test(part)) {
    value = Number.parseInt(part, 8);
  } else if (/^(0|[1-9][0-9]*)$/.test(part)) {
    value = Number.parseInt(part, 10);
  } else {
    return null;
  }
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/**
 * Parses an IPv4 address (dotted-quad, short, octal, hex, or integer form)
 * into an unsigned 32-bit integer, or returns null if invalid.
 */
export function parseIpv4(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('.');
  if (parts.length < 1 || parts.length > 4) return null;

  const nums: number[] = [];
  for (const part of parts) {
    const parsed = parseIpv4Part(part);
    if (parsed === null) return null;
    nums.push(parsed);
  }

  if (nums.length === 1) {
    const n = nums[0]!;
    return n <= 0xffffffff ? n >>> 0 : null;
  }
  if (nums.length === 2) {
    const [a, b] = nums as [number, number];
    if (a > 0xff || b > 0xffffff) return null;
    return (((a << 24) | b) >>> 0);
  }
  if (nums.length === 3) {
    const [a, b, c] = nums as [number, number, number];
    if (a > 0xff || b > 0xff || c > 0xffff) return null;
    return (((a << 24) | (b << 16) | c) >>> 0);
  }
  const [a, b, c, d] = nums as [number, number, number, number];
  if (a > 0xff || b > 0xff || c > 0xff || d > 0xff) return null;
  return (((a << 24) | (b << 16) | (c << 8) | d) >>> 0);
}

/**
 * Parses an IPv6 address (with optional brackets, zone ID, :: compression,
 * or embedded IPv4 suffix) into a 128-bit bigint, or returns null if invalid.
 */
export function parseIpv6(input: string): bigint | null {
  let cleaned = input.trim();
  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    cleaned = cleaned.slice(1, -1);
  }
  const zoneIdx = cleaned.indexOf('%');
  if (zoneIdx !== -1) {
    cleaned = cleaned.slice(0, zoneIdx);
  }
  if (!cleaned || !cleaned.includes(':')) return null;

  const doubleColonParts = cleaned.split('::');
  if (doubleColonParts.length > 2) return null;

  const expandSide = (side: string): number[] | null => {
    if (!side) return [];
    const tokens = side.split(':');
    const groups: number[] = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i]!;
      if (!token) return null;
      if (token.includes('.')) {
        if (i !== tokens.length - 1) return null;
        const ipv4 = parseIpv4(token);
        if (ipv4 === null) return null;
        groups.push((ipv4 >>> 16) & 0xffff, ipv4 & 0xffff);
      } else {
        if (!/^[0-9a-f]{1,4}$/i.test(token)) return null;
        groups.push(Number.parseInt(token, 16));
      }
    }
    return groups;
  };

  let fullGroups: number[];
  if (doubleColonParts.length === 2) {
    const left = expandSide(doubleColonParts[0]!);
    const right = expandSide(doubleColonParts[1]!);
    if (!left || !right) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    fullGroups = [...left, ...new Array<number>(missing).fill(0), ...right];
  } else {
    const side = expandSide(doubleColonParts[0]!);
    if (!side || side.length !== 8) return null;
    fullGroups = side;
  }

  let result = 0n;
  for (const g of fullGroups) {
    result = (result << 16n) | BigInt(g);
  }
  return result;
}

function matchIpv4Cidr(ipNum: number, cidr: string): boolean {
  const [netStr, prefixStr] = cidr.split('/');
  if (!netStr || prefixStr === undefined) return false;
  const netNum = parseIpv4(netStr);
  const prefix = Number.parseInt(prefixStr, 10);
  if (netNum === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    return false;
  }
  if (prefix === 0) return true;
  const mask = (~0 << (32 - prefix)) >>> 0;
  return (ipNum & mask) === (netNum & mask);
}

function matchIpv6Cidr(ipBig: bigint, cidr: string): boolean {
  const [netStr, prefixStr] = cidr.split('/');
  if (!netStr || prefixStr === undefined) return false;
  const netBig = parseIpv6(netStr);
  const prefix = Number.parseInt(prefixStr, 10);
  if (netBig === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 128) {
    return false;
  }
  if (prefix === 0) return true;
  const shift = BigInt(128 - prefix);
  return (ipBig >> shift) === (netBig >> shift);
}

/**
 * Checks whether an IPv4 or IPv6 address (including IPv4-mapped IPv6 such as
 * ::ffff:127.0.0.1 or ::ffff:169.254.169.254) falls within any denied CIDR.
 */
export function isForbiddenIp(
  ip: string,
  extraDeniedCidrs: string[] = [],
): { forbidden: boolean; matchedCidr?: string } {
  const ipv4 = parseIpv4(ip);
  if (ipv4 !== null) {
    for (const cidr of [...DENIED_IPV4_CIDRS, ...extraDeniedCidrs]) {
      if (!cidr.includes(':') && matchIpv4Cidr(ipv4, cidr)) {
        return { forbidden: true, matchedCidr: cidr };
      }
    }
    return { forbidden: false };
  }

  const ipv6 = parseIpv6(ip);
  if (ipv6 !== null) {
    for (const cidr of [...DENIED_IPV6_CIDRS, ...extraDeniedCidrs]) {
      if (cidr.includes(':') && matchIpv6Cidr(ipv6, cidr)) {
        return { forbidden: true, matchedCidr: cidr };
      }
    }

    // Check IPv4-mapped IPv6 (::ffff:0:0/96) and IPv4-compatible IPv6 (::/96)
    const upper96 = ipv6 >> 32n;
    if (upper96 === 0xffffn || (upper96 === 0n && ipv6 > 1n)) {
      const embeddedIpv4 = Number(ipv6 & 0xffffffffn) >>> 0;
      for (const cidr of [...DENIED_IPV4_CIDRS, ...extraDeniedCidrs]) {
        if (!cidr.includes(':') && matchIpv4Cidr(embeddedIpv4, cidr)) {
          return { forbidden: true, matchedCidr: `ipv4-mapped:${cidr}` };
        }
      }
    }
    return { forbidden: false };
  }

  return { forbidden: false };
}

export async function defaultLookupAll(hostname: string): Promise<LookupRecord[]> {
  const records = await dns.lookup(hostname, { all: true, verbatim: true });
  return records.map((r) => ({
    address: r.address,
    family: r.family === 6 ? 6 : 4,
  }));
}

function getEffectivePort(url: URL): string {
  if (url.port) return url.port;
  if (url.protocol === 'https:') return '443';
  if (url.protocol === 'http:') return '80';
  return '';
}

function isExplicitlyAllowlisted(url: URL, hostname: string, allowlist?: string[]): boolean {
  if (!allowlist || allowlist.length === 0) return false;
  const effectivePort = getEffectivePort(url);
  const normalizedHost = url.hostname.toLowerCase();
  const candidates = new Set([
    `${hostname}:${effectivePort}`,
    `${normalizedHost}:${effectivePort}`,
    url.host.toLowerCase(),
  ]);
  return allowlist.some((entry) => candidates.has(entry.trim().toLowerCase()));
}

/**
 * Validates an untrusted target URL before any network connection is opened:
 * enforces protocol, rejects credentials, checks hostname/suffixes, and resolves
 * all DNS A/AAAA records to verify every destination IP against denied CIDRs.
 */
export async function validateTargetDestination(
  rawUrl: string,
  options: DestinationValidationOptions = {},
): Promise<ValidatedDestination> {
  const mode = options.mode ?? 'discovery';
  const allowedProtocols =
    options.allowedProtocols ?? (mode === 'pdf-renderer' ? [] : ['http:', 'https:']);

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new SandboxPolicyError('FORBIDDEN_DESTINATION', `Invalid target URL: ${rawUrl}`);
  }

  if (mode === 'pdf-renderer' && allowedProtocols.length === 0) {
    throw new SandboxPolicyError(
      'OUTBOUND_DISABLED',
      `Outbound network access is disabled in pdf-renderer mode: ${url.href}`,
      { protocol: url.protocol },
    );
  }

  if (!allowedProtocols.includes(url.protocol)) {
    throw new SandboxPolicyError(
      'FORBIDDEN_PROTOCOL',
      `Protocol "${url.protocol}" is not allowed in ${mode} mode`,
      { protocol: url.protocol },
    );
  }

  if (url.username !== '' || url.password !== '') {
    throw new SandboxPolicyError(
      'FORBIDDEN_CREDENTIALS',
      'Embedded URL credentials (user:pass@host) are forbidden',
    );
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!hostname) {
    throw new SandboxPolicyError('FORBIDDEN_HOSTNAME', 'Target URL is missing a hostname');
  }

  const effectivePort = getEffectivePort(url);

  if (isExplicitlyAllowlisted(url, hostname, options.authorizedFixtureAllowlist)) {
    return {
      url,
      href: url.href,
      hostname,
      port: effectivePort,
      resolvedAddresses: [hostname],
    };
  }

  if (
    DENIED_EXACT_HOSTS.includes(hostname as (typeof DENIED_EXACT_HOSTS)[number]) ||
    DENIED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    throw new SandboxPolicyError(
      'FORBIDDEN_HOSTNAME',
      `Hostname "${hostname}" is forbidden by egress policy`,
      { hostname },
    );
  }

  const literalCheck = isForbiddenIp(hostname);
  if (literalCheck.forbidden) {
    throw new SandboxPolicyError(
      'FORBIDDEN_DESTINATION',
      `Target IP "${hostname}" is in forbidden CIDR ${literalCheck.matchedCidr}`,
      { hostname, matchedCidr: literalCheck.matchedCidr },
    );
  }

  // If hostname is already an IP literal (not forbidden), skip DNS lookup
  if (parseIpv4(hostname) !== null || parseIpv6(hostname) !== null) {
    return {
      url,
      href: url.href,
      hostname,
      port: effectivePort,
      resolvedAddresses: [hostname],
    };
  }

  const lookupAll = options.lookupAll ?? defaultLookupAll;
  let records: LookupRecord[];
  try {
    records = await lookupAll(hostname);
  } catch (err) {
    throw new SandboxPolicyError(
      'DNS_RESOLUTION_FAILED',
      `DNS lookup failed for "${hostname}": ${err instanceof Error ? err.message : String(err)}`,
      { hostname },
    );
  }

  if (!records || records.length === 0) {
    throw new SandboxPolicyError(
      'DNS_RESOLUTION_FAILED',
      `DNS lookup returned zero records for "${hostname}"`,
      { hostname },
    );
  }

  const resolvedAddresses: string[] = [];
  for (const record of records) {
    const ipCheck = isForbiddenIp(record.address);
    if (ipCheck.forbidden) {
      throw new SandboxPolicyError(
        'FORBIDDEN_DESTINATION',
        `Resolved IP "${record.address}" for "${hostname}" is in forbidden CIDR ${ipCheck.matchedCidr}`,
        { hostname, address: record.address, matchedCidr: ipCheck.matchedCidr },
      );
    }
    resolvedAddresses.push(record.address);
  }

  return {
    url,
    href: url.href,
    hostname,
    port: effectivePort,
    resolvedAddresses,
  };
}

/**
 * Fails closed (`UNSAFE_BROWSER_DISABLED`) if any Chromium or container launch
 * setting attempts to disable the Chromium sandbox, run as root/privileged,
 * mount Docker socket, enable service workers, or allow outbound in pdf-renderer.
 */
export function validateLaunchPolicy(config: BrowserLaunchPolicyConfig): void {
  const args = (config.chromiumArgs ?? []).map((a) => a.trim().toLowerCase());
  for (const unsafeFlag of UNSAFE_CHROMIUM_FLAGS) {
    if (args.some((arg) => arg === unsafeFlag || arg.startsWith(`${unsafeFlag}=`))) {
      throw new SandboxPolicyError(
        'UNSAFE_BROWSER_DISABLED',
        `Unsafe Chromium flag "${unsafeFlag}" is forbidden; disabling unsafe browser`,
        { flag: unsafeFlag },
      );
    }
  }

  if (config.allowUnsafeFallback === true) {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'allowUnsafeFallback=true is forbidden; disabling unsafe browser',
    );
  }

  if (config.privileged === true) {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'privileged=true is forbidden; disabling unsafe browser',
    );
  }

  if (config.runAsRoot === true) {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'runAsRoot=true is forbidden; disabling unsafe browser',
    );
  }

  if (config.dockerSocketMounted === true) {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'dockerSocketMounted=true is forbidden; disabling unsafe browser',
    );
  }

  if (config.serviceWorkers !== 'block') {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'serviceWorkers must be set to "block"; disabling unsafe browser',
      { serviceWorkers: config.serviceWorkers ?? null },
    );
  }

  if (config.mode === 'pdf-renderer' && config.allowOutbound === true) {
    throw new SandboxPolicyError(
      'UNSAFE_BROWSER_DISABLED',
      'allowOutbound=true is forbidden in pdf-renderer mode; disabling unsafe browser',
    );
  }
}
