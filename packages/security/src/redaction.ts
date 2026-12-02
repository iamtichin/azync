export const REDACTED_VALUE = '[REDACTED]';

const SENSITIVE_KEY_NAMES = new Set([
  'password',
  'passwd',
  'secret',
  'token',
  'apikey',
  'api_key',
  'authorization',
  'cookie',
  'set-cookie',
  'setcookie',
  'credential',
  'credentials',
  'privatekey',
  'private_key',
  'rawcv',
  'raw_cv',
  'cvtext',
  'cv_text',
  'chatmessage',
  'chat_message',
  'rawprompt',
  'raw_prompt',
  'prompt',
  'email',
  'phone',
  'ssn',
  'databaseurl',
  'database_url',
  'connectionstring',
  'connection_string',
  'sessiontoken',
  'session_token',
  'accesstoken',
  'access_token',
  'refreshtoken',
  'refresh_token',
]);

const STRING_SECRET_PATTERNS: Array<{ name: string; regex: RegExp; replace: (m: string) => string }> = [
  {
    name: 'canary_secret',
    regex: /\b(?:CANARY_SECRET_[A-Za-z0-9_-]+|AZYNC_CANARY_SECRET[A-Za-z0-9_-]*|SYNTH_CANARY_TOKEN_[A-Za-z0-9_-]+|canary_secret_do_not_leak)\b/g,
    replace: () => REDACTED_VALUE,
  },
  {
    name: 'postgres_url_password',
    regex: /(postgres(?:ql)?:\/\/[^:\s"']+:)([^@\s"']+)(@)/gi,
    replace: (match: string) =>
      match.replace(/(postgres(?:ql)?:\/\/[^:\s"']+:)([^@\s"']+)(@)/i, `$1${REDACTED_VALUE}$3`),
  },
  {
    name: 'bearer_token',
    regex: /\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi,
    replace: () => `Bearer ${REDACTED_VALUE}`,
  },
  {
    name: 'github_pat',
    regex: /\b(?:[g]hp_|github_pat_)[A-Za-z0-9_]{12,}\b/g,
    replace: () => REDACTED_VALUE,
  },
  {
    name: 'provider_api_key',
    regex: /\b[s]k-[A-Za-z0-9_-]{16,}\b/g,
    replace: () => REDACTED_VALUE,
  },
  {
    name: 'aws_access_key_id',
    regex: /\bAKIA[0-9A-Z]{16}\b/g,
    replace: () => REDACTED_VALUE,
  },
  {
    name: 'pem_private_key',
    regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
    replace: () => REDACTED_VALUE,
  },
  {
    name: 'email_address',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replace: () => REDACTED_VALUE,
  },
];

const UNREDACTED_CHECK_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  {
    name: 'canary_secret',
    regex: /\b(?:CANARY_SECRET_[A-Za-z0-9_-]+|AZYNC_CANARY_SECRET[A-Za-z0-9_-]*|SYNTH_CANARY_TOKEN_[A-Za-z0-9_-]+|canary_secret_do_not_leak)\b/,
  },
  {
    name: 'unredacted_postgres_url_password',
    regex: /postgres(?:ql)?:\/\/[^:\s"']+:(?!REPLACE_WITH_|CHANGE_ME_|<redacted>|\[REDACTED\]|REDACTED|\*\*\*)[^@\s"']{6,}@/i,
  },
  {
    name: 'unredacted_bearer_token',
    regex: /\bBearer\s+(?!\[REDACTED\]|REDACTED|<redacted>)[A-Za-z0-9._~+/-]{8,}=*/i,
  },
  {
    name: 'github_pat',
    regex: /\b(?:[g]hp_|github_pat_)[A-Za-z0-9_]{12,}\b/,
  },
  {
    name: 'provider_api_key',
    regex: /\b[s]k-[A-Za-z0-9_-]{16,}\b/,
  },
  {
    name: 'aws_access_key_id',
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    name: 'pem_private_key',
    regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
];

function isSensitiveKey(key: string): boolean {
  const normalized = key.trim().toLowerCase();
  if (SENSITIVE_KEY_NAMES.has(normalized)) {
    return true;
  }
  const compact = normalized.replace(/[-_]/g, '');
  return (
    SENSITIVE_KEY_NAMES.has(compact) ||
    compact.includes('password') ||
    compact.includes('secret') ||
    compact.includes('token') ||
    compact.includes('apikey') ||
    compact.includes('privatekey')
  );
}

export function redactSensitiveString(input: string): string {
  let result = input;
  for (const { regex, replace } of STRING_SECRET_PATTERNS) {
    result = result.replace(regex, replace);
  }
  return result;
}

export function redactSensitiveValue(
  value: unknown,
  seen = new WeakSet<object>(),
  depth = 0,
): unknown {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === 'string') {
    return redactSensitiveString(value);
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (depth > 8) {
    return '[MaxDepth]';
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveValue(item, seen, depth + 1));
  }
  if (typeof value === 'object') {
    if (seen.has(value)) {
      return '[Circular]';
    }
    seen.add(value);
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveKey(key)) {
        out[key] = REDACTED_VALUE;
      } else {
        out[key] = redactSensitiveValue(val, seen, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

export function allowlistObject<T extends Record<string, unknown>>(
  input: unknown,
  allowedKeys: readonly string[],
): Partial<T> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return {};
  }
  const allowSet = new Set(allowedKeys);
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
    if (!allowSet.has(key)) {
      continue;
    }
    if (isSensitiveKey(key)) {
      out[key] = REDACTED_VALUE;
    } else {
      out[key] = redactSensitiveValue(val);
    }
  }
  return out as Partial<T>;
}

export function findSecretCanaries(value: unknown): string[] {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value) ?? '';
  const found: string[] = [];
  for (const { name, regex } of UNREDACTED_CHECK_PATTERNS) {
    if (regex.test(serialized)) {
      found.push(name);
    }
  }
  return found;
}

export function assertNoSecretCanaries(value: unknown, context = 'payload'): void {
  const leaks = findSecretCanaries(value);
  if (leaks.length > 0) {
    throw new Error(`Secret canary or unredacted credential detected in ${context}: ${leaks.join(', ')}`);
  }
}

export function maskIdentifier(id: string | null | undefined): string {
  if (!id || typeof id !== 'string') {
    return '[NONE]';
  }
  const trimmed = id.trim();
  if (trimmed.length === 0) {
    return '[NONE]';
  }
  if (trimmed.length <= 4) {
    return '***';
  }
  if (trimmed.length <= 8) {
    return `${trimmed.slice(0, 2)}***${trimmed.slice(-2)}`;
  }
  return `${trimmed.slice(0, 5)}***${trimmed.slice(-2)}`;
}

export function maskAccountId(accountId: string | null | undefined): string {
  return maskIdentifier(accountId);
}
