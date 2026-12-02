import { z } from 'zod';

export type RuntimeDbRole = 'api_runtime' | 'worker_runtime';

const PLACEHOLDER_PATTERNS = [/change_me/i, /placeholder/i, /\btodo\b/i, /<password>/i, /your_password/i];
const PRIVILEGED_USERS = new Set(['postgres', 'azync_bootstrap', 'migrator', 'superuser', 'admin', 'root']);
const PROD_HOST_OR_SECRET_PATTERNS = [
  /rds\.amazonaws\.com/i,
  /supabase\.co/i,
  /neon\.tech/i,
  /\.prod\./i,
  /sk_live_/i,
];

/**
 * Redact credentials from PostgreSQL connection strings and known secret canaries.
 */
export function redactDatabaseUrl(input: string): string {
  return input.replace(/(postgres(?:ql)?:\/\/[^:\s/]+):([^@\s]+)@/gi, '$1:[REDACTED]@');
}

export function sanitizeErrorMessage(err: unknown, extraSecrets: readonly string[] = []): string {
  const raw = err instanceof Error ? err.message : String(err);
  let cleaned = redactDatabaseUrl(raw);
  for (const secret of extraSecrets) {
    if (secret && secret.length > 0) {
      cleaned = cleaned.split(secret).join('[REDACTED]');
    }
  }
  return cleaned;
}

const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development');

function parseAndValidateUrl(
  rawUrl: string | undefined,
  varName: string,
  nodeEnv: 'development' | 'test' | 'production',
): URL {
  if (!rawUrl || rawUrl.trim().length === 0) {
    throw new Error(`${varName} is required and cannot be empty`);
  }
  for (const pattern of PLACEHOLDER_PATTERNS) {
    if (pattern.test(rawUrl)) {
      throw new Error(`${varName} contains a placeholder credential and was rejected`);
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`${varName} is not a valid PostgreSQL URL`);
  }

  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error(`${varName} must use postgres:// or postgresql:// scheme`);
  }
  if (!parsed.username || !parsed.password) {
    throw new Error(`${varName} must include both username and password`);
  }
  if (!parsed.pathname || parsed.pathname === '/') {
    throw new Error(`${varName} must specify a database name`);
  }

  if (nodeEnv !== 'production') {
    for (const pattern of PROD_HOST_OR_SECRET_PATTERNS) {
      if (pattern.test(parsed.hostname) || pattern.test(parsed.password)) {
        throw new Error(`${varName} appears to target a production host or live credential in ${nodeEnv} mode`);
      }
    }
  } else {
    if (parsed.searchParams.get('sslmode') === 'disable') {
      throw new Error(`${varName} cannot disable SSL in production mode`);
    }
    if (parsed.password.startsWith('syn_')) {
      throw new Error(`${varName} cannot use a synthetic password in production mode`);
    }
  }

  return parsed;
}

export interface ValidatedDbConfig {
  nodeEnv: 'development' | 'test' | 'production';
  role: string;
  databaseUrl: string;
  host: string;
  port: number;
  database: string;
}

/**
 * Fail-closed environment guard for runtime processes (API / Worker).
 * Rejects missing, placeholder, prod-like (in dev/test), and superuser/migrator credentials.
 */
export function parseRuntimeDbEnv(
  env: Record<string, string | undefined>,
  expectedRole: RuntimeDbRole,
): ValidatedDbConfig {
  const nodeEnv = nodeEnvSchema.parse(env.NODE_ENV);
  const varName = expectedRole === 'api_runtime' ? 'API_DATABASE_URL' : 'WORKER_DATABASE_URL';
  const rawUrl = env[varName] ?? env.DATABASE_URL;
  const parsed = parseAndValidateUrl(rawUrl, varName, nodeEnv);

  const username = decodeURIComponent(parsed.username);
  if (PRIVILEGED_USERS.has(username.toLowerCase())) {
    throw new Error(`${varName} rejected privileged or migrator role "${username}" in runtime context`);
  }
  if (username !== expectedRole) {
    throw new Error(`${varName} role mismatch: expected "${expectedRole}", got "${username}"`);
  }

  return {
    nodeEnv,
    role: username,
    databaseUrl: rawUrl!,
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 5432,
    database: parsed.pathname.slice(1),
  };
}

/**
 * Fail-closed environment guard for migration runner.
 */
export function parseMigratorDbEnv(env: Record<string, string | undefined>): ValidatedDbConfig {
  const nodeEnv = nodeEnvSchema.parse(env.NODE_ENV);
  const rawUrl = env.MIGRATOR_DATABASE_URL;
  const parsed = parseAndValidateUrl(rawUrl, 'MIGRATOR_DATABASE_URL', nodeEnv);

  const username = decodeURIComponent(parsed.username);
  if (username !== 'migrator') {
    throw new Error(`MIGRATOR_DATABASE_URL must use the "migrator" role, got "${username}"`);
  }

  return {
    nodeEnv,
    role: username,
    databaseUrl: rawUrl!,
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 5432,
    database: parsed.pathname.slice(1),
  };
}
