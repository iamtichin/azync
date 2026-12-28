import { z } from 'zod';

export const FORM_FIELD_TYPES = [
  'text',
  'textarea',
  'select',
  'multiselect',
  'boolean',
  'number',
  'date',
  'date_range',
] as const;

export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];
export const FormFieldTypeSchema = z.enum(FORM_FIELD_TYPES);

const ISO_CALENDAR_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidIsoCalendarDate(value: string): boolean {
  const match = ISO_CALENDAR_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export const IsoCalendarDateSchema = z
  .string()
  .refine(isValidIsoCalendarDate, {
    message: 'Expected a valid Gregorian YYYY-MM-DD date',
  });

export const DateRangeAnswerSchema = z
  .object({
    start: IsoCalendarDateSchema,
    end: IsoCalendarDateSchema.nullable().optional(),
  })
  .strict()
  .refine((val) => val.end == null || val.end >= val.start, {
    message: 'Date range end must be on or after start',
  });

export type DateRangeAnswer = z.infer<typeof DateRangeAnswerSchema>;

export const AdaptiveFormFieldContractSchema = z
  .object({
    fieldId: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
    type: FormFieldTypeSchema,
    label: z.string().min(1).max(200),
    required: z.boolean(),
    options: z.array(z.string().min(1).max(120)).min(1).max(50).optional(),
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(1).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
    skippable: z.boolean().optional(),
    factKey: z.string().min(1).max(128).optional(),
  })
  .strict();

export type AdaptiveFormFieldContract = z.infer<typeof AdaptiveFormFieldContractSchema>;

export const AdaptiveFormSchemaContract = z
  .object({
    schemaVersion: z.literal('1.0'),
    formId: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
    revision: z.number().int().min(1),
    title: z.string().min(1).max(200),
    fields: z.array(AdaptiveFormFieldContractSchema).min(1).max(30),
  })
  .strict();

export type AdaptiveFormSchemaContractType = z.infer<typeof AdaptiveFormSchemaContract>;

export const ADAPTIVE_FORM_CHECKPOINT_STATUSES = [
  'waiting_input',
  'answered',
  'stale',
  'unsupported_fallback',
] as const;

export type AdaptiveFormCheckpointStatus = (typeof ADAPTIVE_FORM_CHECKPOINT_STATUSES)[number];
export const AdaptiveFormCheckpointStatusSchema = z.enum(ADAPTIVE_FORM_CHECKPOINT_STATUSES);

export const ADAPTIVE_FORM_ACTIONS = ['answer', 'skip', 'edit'] as const;
export type AdaptiveFormAction = (typeof ADAPTIVE_FORM_ACTIONS)[number];
export const AdaptiveFormActionSchema = z.enum(ADAPTIVE_FORM_ACTIONS);

export const AdaptiveFormSubmissionSchema = z
  .object({
    formId: z.string().min(1).max(64),
    expectedRevision: z.number().int().min(1),
    expectedProfileVersion: z.number().int().min(1),
    expectedApprovalVersion: z.number().int().min(0).optional(),
    expectedConsentVersion: z.number().int().min(1).optional(),
    action: AdaptiveFormActionSchema,
    answers: z.record(z.string(), z.unknown()).default({}),
    skippedFieldIds: z.array(z.string().min(1).max(64)).default([]),
  })
  .strict();

export type AdaptiveFormSubmission = z.infer<typeof AdaptiveFormSubmissionSchema>;
