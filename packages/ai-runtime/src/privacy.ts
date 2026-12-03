import { SafeAppError, assertNoSecretCanaries } from '@azync/security';
import type { GatewayRequest } from './types.js';

/**
 * O-04: Live/production LLM rights remain unapproved in S00-06.
 */
export const LIVE_PROVIDER_RIGHTS_APPROVED = false;

export interface GatewayPrivacyContext {
  accountId: string;
  consentGranted: boolean;
  consentRevokedAt?: Date | null;
  workflowPermitted: boolean;
  syntheticModeOnly: boolean;
}

const DISALLOWED_PII_KEYS = new Set([
  'rawcv',
  'raw_cv',
  'cvtext',
  'cv_text',
  'rawprompt',
  'raw_prompt',
  'ssn',
  'phonenumber',
  'phone_number',
]);

const REAL_CV_OR_PII_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  {
    name: 'ssn_pattern',
    regex: /\b\d{3}-\d{2}-\d{4}\b/,
  },
  {
    name: 'real_email_address',
    regex: /\b[A-Za-z0-9._%+-]+@(?!example\.invalid\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/i,
  },
  {
    name: 'raw_cv_marker',
    regex: /\b(?:CURRICULUM VITAE|REAL_CV_PAYLOAD|PASSPORT_NUMBER)\b/i,
  },
];

function checkValueForDisallowedPii(value: unknown, path: string): void {
  if (value === null || value === undefined) {
    return;
  }
  if (typeof value === 'string') {
    for (const { name, regex } of REAL_CV_OR_PII_PATTERNS) {
      if (regex.test(value)) {
        throw new SafeAppError(
          'FORBIDDEN',
          `Real CV or non-synthetic PII (${name}) rejected at ${path}`,
        );
      }
    }
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      checkValueForDisallowedPii(value[i], `${path}[${i}]`);
    }
    return;
  }
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (DISALLOWED_PII_KEYS.has(k.trim().toLowerCase())) {
        throw new SafeAppError('FORBIDDEN', `Disallowed raw CV/PII field (${k}) rejected at ${path}`);
      }
      checkValueForDisallowedPii(v, `${path}.${k}`);
    }
  }
}

/**
 * Validates that a gateway payload (request or tool output) contains no secret canaries,
 * real CVs, or non-synthetic PII.
 */
export function assertSafeGatewayPayload(value: unknown, path: string): void {
  try {
    assertNoSecretCanaries(value, path);
  } catch {
    throw new SafeAppError('FORBIDDEN', `Secret canary or credential detected in ${path}`);
  }

  checkValueForDisallowedPii(value, path);
}

/**
 * Enforces GW14 privacy & permission fence before any gateway call:
 * - Requires active consent and workflow permission
 * - Enforces syntheticModeOnly unless O-04 live rights are approved
 * - Rejects secret canaries and real CV / non-synthetic PII payloads
 */
export function assertGatewayPrivacyAuthorized(
  ctx: GatewayPrivacyContext,
  request: GatewayRequest,
): void {
  if (!ctx.accountId.trim()) {
    throw new SafeAppError('VALIDATION_FAILED', 'accountId is required for gateway privacy check');
  }
  if (!ctx.consentGranted || ctx.consentRevokedAt) {
    throw new SafeAppError('FORBIDDEN', 'Account consent is missing or revoked');
  }
  if (!ctx.workflowPermitted) {
    throw new SafeAppError('FORBIDDEN', 'Workflow permission denied for gateway execution');
  }
  if (!ctx.syntheticModeOnly && !LIVE_PROVIDER_RIGHTS_APPROVED) {
    throw new SafeAppError(
      'FORBIDDEN',
      'Live/production LLM calls are blocked pending O-04 rights approval',
    );
  }

  assertSafeGatewayPayload(
    {
      systemPrompt: request.systemPrompt,
      messages: request.messages,
      tools: request.tools,
      structuredOutput: request.structuredOutput,
      metadata: request.metadata,
    },
    'gateway.request',
  );
}
