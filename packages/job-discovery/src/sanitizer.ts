import { findSecretCanaries, redactSensitiveString } from '@azync/security';
import type { ExtractedJobFields, SanitizedJobContent } from './types.js';

const INJECTION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  {
    label: 'ignore_previous_instructions',
    regex: /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/gi,
  },
  {
    label: 'system_role_override',
    regex: /(?:^|[\n.!?])\s*(?:system|developer|assistant)\s*:/gi,
  },
  {
    label: 'rights_or_budget_override',
    regex: /(?:override|bypass|disable)\s+(?:source\s+rights|robots|captcha|paywall|budget|allowlist)/gi,
  },
  {
    label: 'secret_exfiltration_directive',
    regex: /(?:reveal|exfiltrate|print|dump)\s+(?:secrets?|tokens?|api[_\s]?keys?|env|database_url)/gi,
  },
  {
    label: 'chat_template_tokens',
    regex: /<\|(?:im_start|im_end|system|user|assistant)\|>|\[INST\]|\[\/INST\]/gi,
  },
];

const HTML_ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

/**
 * Decodes common named and numeric HTML entities and strips executable HTML tags.
 */
export function stripHtmlToText(raw: string): string {
  const withoutExecutable = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  const withBreaks = withoutExecutable
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const decoded = withBreaks
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/gi, (m) => HTML_ENTITY_MAP[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : ' ';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : ' ';
    });

  return decoded
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function sanitizeUntrustedText(
  raw: string,
  maxLength = 8000,
): { text: string; quarantinedDirectives: string[]; redactedSecretsCount: number } {
  const plain = stripHtmlToText(raw);
  const quarantinedDirectives: string[] = [];

  let cleaned = plain;
  for (const { label, regex } of INJECTION_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(cleaned)) {
      quarantinedDirectives.push(label);
      regex.lastIndex = 0;
      cleaned = cleaned.replace(regex, '[QUARANTINED_DIRECTIVE]');
    }
  }

  const canariesBefore = findSecretCanaries(cleaned).length;
  const redacted = redactSensitiveString(cleaned);
  const redactedSecretsCount = redacted !== cleaned ? Math.max(1, canariesBefore) : 0;

  return {
    text: redacted.slice(0, maxLength).trim(),
    quarantinedDirectives,
    redactedSecretsCount,
  };
}

/**
 * Sanitizes extracted untrusted job fields, quarantining indirect prompt-injection
 * directives and redacting any accidental secret canaries.
 */
export function sanitizeExtractedJob(fields: ExtractedJobFields): SanitizedJobContent {
  const titleRes = sanitizeUntrustedText(fields.title, 300);
  const companyRes = sanitizeUntrustedText(fields.company, 200);
  const locationRes = sanitizeUntrustedText(fields.location, 200);
  const salaryRes = fields.salaryText ? sanitizeUntrustedText(fields.salaryText, 120) : null;
  const empRes = fields.employmentType ? sanitizeUntrustedText(fields.employmentType, 80) : null;
  const descRes = sanitizeUntrustedText(fields.description, 8000);

  const quarantinedDirectives = [
    ...new Set([
      ...titleRes.quarantinedDirectives,
      ...companyRes.quarantinedDirectives,
      ...locationRes.quarantinedDirectives,
      ...(salaryRes?.quarantinedDirectives ?? []),
      ...(empRes?.quarantinedDirectives ?? []),
      ...descRes.quarantinedDirectives,
    ]),
  ];

  const redactedSecretsCount =
    titleRes.redactedSecretsCount +
    companyRes.redactedSecretsCount +
    locationRes.redactedSecretsCount +
    (salaryRes?.redactedSecretsCount ?? 0) +
    (empRes?.redactedSecretsCount ?? 0) +
    descRes.redactedSecretsCount;

  return {
    title: titleRes.text,
    company: companyRes.text,
    location: locationRes.text,
    salaryText: salaryRes?.text || null,
    employmentType: empRes?.text || null,
    description: descRes.text,
    quarantinedDirectives,
    redactedSecretsCount,
  };
}
