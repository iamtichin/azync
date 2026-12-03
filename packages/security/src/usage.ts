export type MeasurementState = 'reported' | 'estimated' | 'unknown';

export interface RawUsageInput {
  provider: string;
  model: string;
  pricingVersion: string;
  inputTokens?: number | null;
  outputTokens?: number | null;
  totalUnits?: number | null;
  estimatedUnits?: number | null;
}

export interface NormalizedUsage {
  provider: string;
  model: string;
  pricingVersion: string;
  measurementState: MeasurementState;
  inputTokens: number | null;
  outputTokens: number | null;
  totalUnits: number | null;
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

/**
 * Normalizes provider usage without ever coercing unknown/missing usage to 0.
 */
export function normalizeUsageMeasurement(input: RawUsageInput): NormalizedUsage {
  const hasInputTokens = isNonNegativeInt(input.inputTokens);
  const hasOutputTokens = isNonNegativeInt(input.outputTokens);
  const hasTotalUnits = isNonNegativeInt(input.totalUnits);

  if (hasTotalUnits || (hasInputTokens && hasOutputTokens)) {
    const inputTokens = hasInputTokens ? input.inputTokens! : null;
    const outputTokens = hasOutputTokens ? input.outputTokens! : null;
    const totalUnits = hasTotalUnits ? input.totalUnits! : inputTokens! + outputTokens!;
    return {
      provider: input.provider,
      model: input.model,
      pricingVersion: input.pricingVersion,
      measurementState: 'reported',
      inputTokens,
      outputTokens,
      totalUnits,
    };
  }

  if (isNonNegativeInt(input.estimatedUnits)) {
    return {
      provider: input.provider,
      model: input.model,
      pricingVersion: input.pricingVersion,
      measurementState: 'estimated',
      inputTokens: null,
      outputTokens: null,
      totalUnits: input.estimatedUnits,
    };
  }

  return {
    provider: input.provider,
    model: input.model,
    pricingVersion: input.pricingVersion,
    measurementState: 'unknown',
    inputTokens: null,
    outputTokens: null,
    totalUnits: null,
  };
}
