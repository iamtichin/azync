import {
  DateRangeAnswerSchema,
  FORM_FIELD_TYPES,
  IsoCalendarDateSchema,
} from '@azync/contracts';
import { SafeAppError, redactSensitiveValue } from '@azync/security';
import { z } from 'zod';
import type {
  DynamicFormField,
  DynamicFormSchema,
  JsonSchemaDefinition,
  StructuredOutputSpec,
} from './types.js';

const EXECUTABLE_HTML_PATTERN = /<\s*(?:script|iframe|object|embed|svg|style)\b|on[a-z]+\s*=|javascript:/i;

const dynamicFormFieldSchema = z
  .object({
    fieldId: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
    type: z.enum(FORM_FIELD_TYPES),
    label: z.string().min(1).max(200),
    required: z.boolean(),
    options: z.array(z.string().min(1).max(120)).min(1).max(50).optional(),
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(1).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    skippable: z.boolean().optional(),
  })
  .strict();

const dynamicFormSchemaValidator = z
  .object({
    schemaVersion: z.literal('1.0'),
    formId: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
    revision: z.number().int().min(1),
    title: z.string().min(1).max(200),
    fields: z.array(dynamicFormFieldSchema).min(1).max(30),
  })
  .strict();

export class UnsupportedFormError extends SafeAppError {
  public readonly preservedPriorAnswers: Record<string, unknown>;

  constructor(message: string, preservedPriorAnswers: Record<string, unknown> = {}) {
    super('UNSUPPORTED_FORM', message);
    this.name = 'UnsupportedFormError';
    this.preservedPriorAnswers = redactSensitiveValue(preservedPriorAnswers) as Record<
      string,
      unknown
    >;
  }
}

function validateAgainstJsonSchema(
  value: unknown,
  schema: JsonSchemaDefinition,
  path: string,
): void {
  switch (schema.type) {
    case 'object': {
      if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be an object`);
      }
      const record = value as Record<string, unknown>;
      for (const reqKey of schema.required ?? []) {
        if (!(reqKey in record) || record[reqKey] === undefined) {
          throw new SafeAppError(
            'VALIDATION_FAILED',
            `Structured output missing required field ${path}.${reqKey}`,
          );
        }
      }
      if (schema.properties) {
        for (const [k, val] of Object.entries(record)) {
          const propSchema = schema.properties[k];
          if (!propSchema) {
            if (schema.additionalProperties === false) {
              throw new SafeAppError(
                'VALIDATION_FAILED',
                `Structured output unexpected field ${path}.${k}`,
              );
            }
            continue;
          }
          validateAgainstJsonSchema(val, propSchema, `${path}.${k}`);
        }
      }
      break;
    }
    case 'array': {
      if (!Array.isArray(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be an array`);
      }
      if (schema.items) {
        for (let i = 0; i < value.length; i += 1) {
          validateAgainstJsonSchema(value[i], schema.items, `${path}[${i}]`);
        }
      }
      break;
    }
    case 'string':
      if (typeof value !== 'string') {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be a string`);
      }
      break;
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be a number`);
      }
      break;
    case 'integer':
      if (typeof value !== 'number' || !Number.isInteger(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be an integer`);
      }
      break;
    case 'boolean':
      if (typeof value !== 'boolean') {
        throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} must be a boolean`);
      }
      break;
  }

  if (schema.enum && !schema.enum.includes(value as string | number | boolean)) {
    throw new SafeAppError('VALIDATION_FAILED', `Structured output at ${path} not in allowed enum`);
  }
}

export function validateStructuredOutput(rawText: string, spec: StructuredOutputSpec): unknown {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new SafeAppError('VALIDATION_FAILED', `Structured output ${spec.schemaName} is invalid JSON`);
  }

  if (spec.validator) {
    const res = spec.validator.safeParse(parsed);
    if (!res.success) {
      throw new SafeAppError(
        'VALIDATION_FAILED',
        `Structured output ${spec.schemaName} failed schema validation`,
      );
    }
    return res.data;
  }

  validateAgainstJsonSchema(parsed, spec.jsonSchema, '$');
  return parsed;
}

function containsExecutableMarkup(value: string): boolean {
  return EXECUTABLE_HTML_PATTERN.test(value);
}

/**
 * Validates DynamicFormSchema fail-closed: rejects unknown field types or executable HTML
 * with UnsupportedFormError while preserving sanitized prior answers (GW06).
 */
export function validateDynamicFormSchema(
  rawSchema: unknown,
  priorAnswers: Record<string, unknown> = {},
): DynamicFormSchema {
  const serialized = typeof rawSchema === 'string' ? rawSchema : JSON.stringify(rawSchema) ?? '';
  if (containsExecutableMarkup(serialized)) {
    throw new UnsupportedFormError(
      'Dynamic form contains forbidden executable HTML or script markup',
      priorAnswers,
    );
  }

  const parsed = dynamicFormSchemaValidator.safeParse(rawSchema);
  if (!parsed.success) {
    throw new UnsupportedFormError(
      'Dynamic form schema failed validation or uses unsupported field types',
      priorAnswers,
    );
  }

  const seenFieldIds = new Set<string>();
  for (const field of parsed.data.fields) {
    if (seenFieldIds.has(field.fieldId)) {
      throw new UnsupportedFormError(`Duplicate fieldId in dynamic form: ${field.fieldId}`, priorAnswers);
    }
    seenFieldIds.add(field.fieldId);

    if ((field.type === 'select' || field.type === 'multiselect') && (!field.options || field.options.length === 0)) {
      throw new UnsupportedFormError(
        `Select field ${field.fieldId} must declare non-empty options`,
        priorAnswers,
      );
    }
  }

  return parsed.data;
}

function validateSingleFieldAnswer(field: DynamicFormField, value: unknown): unknown {
  switch (field.type) {
    case 'text':
    case 'textarea': {
      if (typeof value !== 'string') {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} expects a string`);
      }
      if (containsExecutableMarkup(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} contains forbidden markup`);
      }
      if (field.minLength !== undefined && value.length < field.minLength) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} is shorter than minLength`);
      }
      if (field.maxLength !== undefined && value.length > field.maxLength) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} exceeds maxLength`);
      }
      return value;
    }
    case 'select': {
      if (typeof value !== 'string' || !field.options?.includes(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} must match an allowed option`);
      }
      return value;
    }
    case 'multiselect': {
      if (!Array.isArray(value) || value.some((v) => typeof v !== 'string' || !field.options?.includes(v))) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} contains invalid selection`);
      }
      return value;
    }
    case 'boolean': {
      if (typeof value !== 'boolean') {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} expects a boolean`);
      }
      return value;
    }
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} expects a finite number`);
      }
      if (field.min !== undefined && value < field.min) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} is below minimum`);
      }
      if (field.max !== undefined && value > field.max) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} exceeds maximum`);
      }
      return value;
    }
    case 'date': {
      if (typeof value !== 'string') {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} expects a YYYY-MM-DD date string`);
      }
      if (containsExecutableMarkup(value)) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} contains forbidden markup`);
      }
      const parsed = IsoCalendarDateSchema.safeParse(value);
      if (!parsed.success) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} is not a valid Gregorian YYYY-MM-DD date`);
      }
      return parsed.data;
    }
    case 'date_range': {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value) ?? '';
      if (containsExecutableMarkup(serialized)) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} contains forbidden markup`);
      }
      const parsed = DateRangeAnswerSchema.safeParse(value);
      if (!parsed.success) {
        throw new SafeAppError('VALIDATION_FAILED', `Field ${field.fieldId} must be a valid { start, end? } date range`);
      }
      return parsed.data;
    }
  }
}

export function validateDynamicFormAnswers(
  schema: DynamicFormSchema,
  answers: Record<string, unknown>,
  options: { skippedFieldIds?: string[] } = {},
): Record<string, unknown> {
  const skipped = new Set(options.skippedFieldIds ?? []);
  const fieldMap = new Map(schema.fields.map((f) => [f.fieldId, f]));

  for (const key of Object.keys(answers)) {
    if (!fieldMap.has(key)) {
      throw new SafeAppError('VALIDATION_FAILED', `Unknown dynamic form answer field: ${key}`);
    }
  }

  const validated: Record<string, unknown> = {};
  for (const field of schema.fields) {
    if (skipped.has(field.fieldId)) {
      if (field.required && field.skippable !== true) {
        throw new SafeAppError('VALIDATION_FAILED', `Required field ${field.fieldId} is not skippable`);
      }
      continue;
    }
    const rawValue = answers[field.fieldId];
    if (rawValue === undefined || rawValue === null) {
      if (field.required) {
        throw new SafeAppError('VALIDATION_FAILED', `Missing required field ${field.fieldId}`);
      }
      continue;
    }
    validated[field.fieldId] = validateSingleFieldAnswer(field, rawValue);
  }

  return validated;
}
