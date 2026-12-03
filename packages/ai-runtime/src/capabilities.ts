import { SafeAppError } from '@azync/security';
import type { ModelAliasEntry, ProviderCapabilities, ProviderClaimVsEvidence } from './types.js';

const DEFAULT_CAPABILITIES: ProviderCapabilities = {
  contextWindowTokens: 16_384,
  maxOutputTokens: 2_048,
  supportsTools: true,
  supportsStructuredOutput: true,
  supportsStreaming: true,
  supportsDynamicForm: true,
};

export const MODEL_ALIAS_REGISTRY: Readonly<Record<string, ModelAliasEntry>> = {
  'candidate-sonnet-synth': {
    alias: 'candidate-sonnet-synth',
    canonicalModel: 'synth-anthropic-sonnet-v1',
    provider: 'synthetic-anthropic-gateway',
    protocol: 'anthropic_messages',
    apiVersion: '2023-06-01',
    pricingVersion: 'synth-2026-12-03',
    capabilities: { ...DEFAULT_CAPABILITIES },
    claimVsEvidence: {
      claimed: { ...DEFAULT_CAPABILITIES },
      observed: { ...DEFAULT_CAPABILITIES },
      mismatches: [],
    },
  },
  'candidate-haiku-synth': {
    alias: 'candidate-haiku-synth',
    canonicalModel: 'synth-anthropic-haiku-v1',
    provider: 'synthetic-anthropic-gateway',
    protocol: 'anthropic_messages',
    apiVersion: '2023-06-01',
    pricingVersion: 'synth-2026-12-03',
    capabilities: { ...DEFAULT_CAPABILITIES, contextWindowTokens: 8_192, maxOutputTokens: 1_024 },
    claimVsEvidence: {
      claimed: { ...DEFAULT_CAPABILITIES, contextWindowTokens: 8_192, maxOutputTokens: 1_024 },
      observed: { ...DEFAULT_CAPABILITIES, contextWindowTokens: 8_192, maxOutputTokens: 1_024 },
      mismatches: [],
    },
  },
  'fallback-gpt-synth': {
    alias: 'fallback-gpt-synth',
    canonicalModel: 'synth-openai-compat-v1',
    provider: 'synthetic-openai-gateway',
    protocol: 'openai_compatible',
    apiVersion: 'v1',
    pricingVersion: 'synth-2026-12-03',
    capabilities: { ...DEFAULT_CAPABILITIES },
    claimVsEvidence: {
      claimed: { ...DEFAULT_CAPABILITIES },
      observed: { ...DEFAULT_CAPABILITIES },
      mismatches: [],
    },
  },
  'claim-mismatch-synth': {
    alias: 'claim-mismatch-synth',
    canonicalModel: 'synth-claim-mismatch-v1',
    provider: 'synthetic-anthropic-gateway',
    protocol: 'anthropic_messages',
    apiVersion: '2023-06-01',
    pricingVersion: 'synth-2026-12-03',
    capabilities: {
      contextWindowTokens: 200_000,
      maxOutputTokens: 4_096,
      supportsTools: true,
      supportsStructuredOutput: true,
      supportsStreaming: true,
      supportsDynamicForm: true,
    },
    claimVsEvidence: {
      claimed: {
        contextWindowTokens: 200_000,
        maxOutputTokens: 4_096,
        supportsTools: true,
        supportsStructuredOutput: true,
        supportsStreaming: true,
        supportsDynamicForm: true,
      },
      observed: {
        contextWindowTokens: 16_384,
        maxOutputTokens: 1_024,
        supportsTools: true,
        supportsStructuredOutput: false,
        supportsStreaming: true,
        supportsDynamicForm: false,
      },
      mismatches: [
        'contextWindowTokens claimed 200000 vs observed 16384',
        'supportsStructuredOutput claimed true vs observed false',
      ],
    },
  },
};

/**
 * Resolves a model alias to its canonical model and capability record.
 * Never infers user identity, tenant role, or account entitlement from a model alias (GW09).
 */
export function resolveModelAlias(
  alias: string,
  customRegistry?: Readonly<Record<string, ModelAliasEntry>>,
): ModelAliasEntry {
  const trimmed = alias.trim();
  if (!trimmed) {
    throw new SafeAppError('VALIDATION_FAILED', 'Model alias must be a non-empty string');
  }
  const entry = customRegistry?.[trimmed] ?? MODEL_ALIAS_REGISTRY[trimmed];
  if (!entry) {
    throw new SafeAppError('VALIDATION_FAILED', `Unknown model alias: ${trimmed}`);
  }
  return {
    ...entry,
    capabilities: { ...entry.capabilities },
    claimVsEvidence: {
      claimed: { ...entry.claimVsEvidence.claimed },
      observed: { ...entry.claimVsEvidence.observed },
      mismatches: [...entry.claimVsEvidence.mismatches],
    },
  };
}

export function evaluateClaimVsEvidence(
  claimed: ProviderCapabilities,
  observed: Partial<ProviderCapabilities>,
): ProviderClaimVsEvidence {
  const mismatches: string[] = [];
  if (
    observed.contextWindowTokens !== undefined &&
    observed.contextWindowTokens !== claimed.contextWindowTokens
  ) {
    mismatches.push(
      `contextWindowTokens claimed ${claimed.contextWindowTokens} vs observed ${observed.contextWindowTokens}`,
    );
  }
  if (
    observed.maxOutputTokens !== undefined &&
    observed.maxOutputTokens !== claimed.maxOutputTokens
  ) {
    mismatches.push(
      `maxOutputTokens claimed ${claimed.maxOutputTokens} vs observed ${observed.maxOutputTokens}`,
    );
  }
  if (observed.supportsTools !== undefined && observed.supportsTools !== claimed.supportsTools) {
    mismatches.push(`supportsTools claimed ${claimed.supportsTools} vs observed ${observed.supportsTools}`);
  }
  if (
    observed.supportsStructuredOutput !== undefined &&
    observed.supportsStructuredOutput !== claimed.supportsStructuredOutput
  ) {
    mismatches.push(
      `supportsStructuredOutput claimed ${claimed.supportsStructuredOutput} vs observed ${observed.supportsStructuredOutput}`,
    );
  }
  if (
    observed.supportsStreaming !== undefined &&
    observed.supportsStreaming !== claimed.supportsStreaming
  ) {
    mismatches.push(
      `supportsStreaming claimed ${claimed.supportsStreaming} vs observed ${observed.supportsStreaming}`,
    );
  }
  if (
    observed.supportsDynamicForm !== undefined &&
    observed.supportsDynamicForm !== claimed.supportsDynamicForm
  ) {
    mismatches.push(
      `supportsDynamicForm claimed ${claimed.supportsDynamicForm} vs observed ${observed.supportsDynamicForm}`,
    );
  }
  return {
    claimed: { ...claimed },
    observed: { ...observed },
    mismatches,
  };
}
