const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

const ATTR_ESCAPE_MAP: Record<string, string> = {
  ...HTML_ESCAPE_MAP,
  '/': '&#47;',
  '=': '&#61;',
};

/**
 * Escapes untrusted text for safe insertion into HTML element bodies.
 */
export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'`]/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Escapes untrusted text for safe insertion into HTML attribute values.
 */
export function escapeHtmlAttr(input: string): string {
  return input.replace(/[&<>"'`/=]/g, (ch) => ATTR_ESCAPE_MAP[ch] ?? ch);
}

/**
 * Strips or neutralizes dangerous CSS constructs (`url(...)`, `expression(...)`,
 * `@import`, `javascript:`, `data:`, `vbscript:`, braces/semicolons/angle brackets)
 * so untrusted strings cannot inject CSS rules or trigger outbound requests.
 */
export function sanitizeCssText(input: string): string {
  return input
    .replace(/url\s*\(/gi, 'url-blocked(')
    .replace(/expression\s*\(/gi, 'expr-blocked(')
    .replace(/@import/gi, '@import-blocked')
    .replace(/(?:javascript|vbscript|data)\s*:/gi, 'scheme-blocked:')
    .replace(/[<>{};\\]/g, '');
}

/**
 * Detects whether a string contains common active-content or SSRF-like patterns
 * (used for audit/telemetry diagnostics; all text is still escaped unconditionally).
 */
export function containsHostileMarkupOrScheme(input: string): boolean {
  return (
    /<\s*(?:script|iframe|object|embed|svg|style|link|meta)\b/i.test(input) ||
    /\bon[a-z]+\s*=/i.test(input) ||
    /(?:javascript|vbscript|data)\s*:/i.test(input) ||
    /url\s*\(\s*['"]?\s*(?:https?:|file:|ftp:|\/\/)/i.test(input)
  );
}
