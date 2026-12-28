import { describe, expect, it } from 'vitest';
import {
  DateRangeAnswerSchema,
  FORM_FIELD_TYPES,
  IsoCalendarDateSchema,
} from '@azync/contracts';
import {
  UnsupportedFormError,
  validateDynamicFormAnswers,
  validateDynamicFormSchema,
} from '@azync/ai-runtime';
import { SafeAppError } from '@azync/security';

describe('S01 Task 3: Cross-stack date & date_range dynamic form parity', () => {
  it('exports date and date_range in FORM_FIELD_TYPES and validates Gregorian ISO dates', () => {
    expect(FORM_FIELD_TYPES).toContain('date');
    expect(FORM_FIELD_TYPES).toContain('date_range');

    expect(IsoCalendarDateSchema.safeParse('2026-09-15').success).toBe(true);
    expect(IsoCalendarDateSchema.safeParse('2024-02-29').success).toBe(true);
    expect(IsoCalendarDateSchema.safeParse('2026-02-30').success).toBe(false);
    expect(IsoCalendarDateSchema.safeParse('2025-02-29').success).toBe(false);
    expect(IsoCalendarDateSchema.safeParse('15/09/2026').success).toBe(false);

    expect(
      DateRangeAnswerSchema.safeParse({ start: '2024-01-01', end: '2025-06-30' }).success,
    ).toBe(true);
    expect(
      DateRangeAnswerSchema.safeParse({ start: '2025-01-01', end: null }).success,
    ).toBe(true);
    expect(
      DateRangeAnswerSchema.safeParse({ start: '2026-06-10', end: '2026-05-01' }).success,
    ).toBe(false);
  });

  it('validates date and date_range schemas and answers, failing closed on invalid inputs', () => {
    const schema = validateDynamicFormSchema({
      schemaVersion: '1.0',
      formId: 'cv_dates_form',
      revision: 1,
      title: 'Thời gian học tập & kinh nghiệm',
      fields: [
        {
          fieldId: 'grad_date',
          type: 'date',
          label: 'Ngày tốt nghiệp dự kiến',
          required: true,
        },
        {
          fieldId: 'intern_period',
          type: 'date_range',
          label: 'Thời gian thực tập',
          required: true,
        },
      ],
    });

    const valid = validateDynamicFormAnswers(schema, {
      grad_date: '2026-09-15',
      intern_period: { start: '2024-01-01', end: '2025-06-30' },
    });
    expect(valid).toEqual({
      grad_date: '2026-09-15',
      intern_period: { start: '2024-01-01', end: '2025-06-30' },
    });

    const openEnded = validateDynamicFormAnswers(schema, {
      grad_date: '2026-09-15',
      intern_period: { start: '2025-01-01', end: null },
    });
    expect(openEnded.intern_period).toEqual({ start: '2025-01-01', end: null });

    for (const badAnswers of [
      { grad_date: '2026-02-30', intern_period: { start: '2025-01-01', end: null } },
      { grad_date: '15/09/2026', intern_period: { start: '2025-01-01', end: null } },
      { grad_date: '<script>alert(1)</script>', intern_period: { start: '2025-01-01', end: null } },
      { grad_date: '2026-09-15', intern_period: { start: '2026-06-10', end: '2026-05-01' } },
      { grad_date: '2026-09-15', intern_period: { start: '2026-02-30', end: '2026-05-01' } },
    ]) {
      expect(() => validateDynamicFormAnswers(schema, badAnswers)).toThrow(SafeAppError);
      try {
        validateDynamicFormAnswers(schema, badAnswers);
      } catch (err) {
        expect((err as SafeAppError).code).toBe('VALIDATION_FAILED');
      }
    }

    expect(() =>
      validateDynamicFormSchema({
        schemaVersion: '1.0',
        formId: 'bad',
        revision: 1,
        title: 'Bad',
        fields: [{ fieldId: 'x', type: 'unknown_widget', label: 'X', required: true }],
      }),
    ).toThrow(UnsupportedFormError);
  });
});
