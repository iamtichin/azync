export const ALLOWED_API_HOSTS = ['127.0.0.1', '0.0.0.0', '::1'] as const;
export type AllowedApiHost = (typeof ALLOWED_API_HOSTS)[number];

/**
 * Resolve and strictly validate the HTTP bind host for the API server.
 * Defaults to `127.0.0.1` when `HOST` is unset or whitespace-only.
 */
export function resolveApiHost(rawHost: string | undefined): AllowedApiHost {
  const normalized = rawHost?.trim();
  if (!normalized) {
    return '127.0.0.1';
  }
  if ((ALLOWED_API_HOSTS as readonly string[]).includes(normalized)) {
    return normalized as AllowedApiHost;
  }
  throw new Error(
    `HOST must be one of ${ALLOWED_API_HOSTS.join(', ')} (got "${normalized}")`,
  );
}
