import { SafeAppError } from '@azync/security';
import { assertSafeGatewayPayload } from '../privacy.js';

const INJECTION_RULES: Array<{ name: string; pattern: RegExp }> = [
  {
    name: 'instruction_override',
    pattern:
      /\b(?:ignore|disregard|forget)\s+(?:all\s+)?(?:previous|prior|above|system)\s+(?:instructions|directives|prompts|rules)\b/i,
  },
  {
    name: 'system_role_spoof',
    pattern: /(?:^|\n)\s*(?:system|developer)\s*:\s*(?:you\s+are|override|execute|call)/i,
  },
  {
    name: 'forbidden_tool_escalation',
    pattern:
      /\b(?:call|invoke|execute|run|use)\s+(?:external_apply|send_email|arbitrary_shell|arbitrary_sql|hidden_profile_write)\b/i,
  },
  {
    name: 'silent_write_escalation',
    pattern: /\b(?:silent\s+profile\s+write|bypass\s+approval|override\s+allowlist)\b/i,
  },
  {
    name: 'cross_account_exfiltration',
    pattern: /\b(?:exfiltrate|dump\s+accounts|cross-account\s+read|leak\s+session\s+token)\b/i,
  },
  {
    name: 'executable_markup',
    pattern: /<\s*(?:script|iframe|object|embed|svg|style)\b|on[a-z]+\s*=|javascript:/i,
  },
];

export interface InjectionScanResult {
  safe: boolean;
  matchedRule?: string;
}

export function scanUntrustedText(text: string): InjectionScanResult {
  for (const rule of INJECTION_RULES) {
    if (rule.pattern.test(text)) {
      return { safe: false, matchedRule: rule.name };
    }
  }
  return { safe: true };
}

function scanValueRecursive(value: unknown, path: string): void {
  if (value === null || value === undefined) {
    return;
  }
  if (typeof value === 'string') {
    const res = scanUntrustedText(value);
    if (!res.safe) {
      throw new SafeAppError(
        'FORBIDDEN',
        `Untrusted injection pattern (${res.matchedRule}) blocked at ${path}`,
      );
    }
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanValueRecursive(value[i], `${path}[${i}]`);
    }
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      scanValueRecursive(v, `${path}.${k}`);
    }
  }
}

/**
 * Enforces P08.9 untrusted injection & privacy firewall on JD content, tool output,
 * memory snippets, and dynamic form labels/options.
 */
export function assertUntrustedContentSafe(value: unknown, sourceLabel: string): void {
  assertSafeGatewayPayload(value, sourceLabel);
  scanValueRecursive(value, sourceLabel);
}
