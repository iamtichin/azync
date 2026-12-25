import { describe, expect, it } from 'vitest';
import {
  AdaptiveFormSchemaContract,
  AdaptiveFormSubmissionSchema,
  CANONICAL_ERROR_CODES,
  ClaimWithCitationsSchema,
  DEFAULT_WORKFLOW_TOOL_MANIFESTS,
  EvalCaseSchema,
  EvalSemanticRubricEntrySchema,
  FORBIDDEN_AGENT_TOOLS,
  NotificationInboxListResponseSchema,
  NotificationPreferencesViewSchema,
  NotificationUnreadCountResponseSchema,
  ORCHESTRATION_TASK_STATES,
  SafeBoundaryErrorResponseSchema,
  UpsertInstallationDeviceInputSchema,
} from './index.js';

describe('@azync/contracts', () => {
  it('exposes canonical boundary error codes and lifecycle states', () => {
    expect(CANONICAL_ERROR_CODES).toContain('UNSUPPORTED_FORM');
    expect(CANONICAL_ERROR_CODES).toContain('VERSION_CONFLICT');
    expect(ORCHESTRATION_TASK_STATES).toEqual([
      'queued',
      'running',
      'waiting_input',
      'waiting_approval',
      'succeeded',
      'partial',
      'failed',
      'cancelled',
    ]);

    const parsedErr = SafeBoundaryErrorResponseSchema.parse({
      errorCode: 'FORBIDDEN',
      message: 'Forbidden tool execution',
      statusCode: 403,
      retryable: false,
    });
    expect(parsedErr.errorCode).toBe('FORBIDDEN');
  });

  it('enforces non-silent-profile-write and excludes forbidden tools from default manifests', () => {
    for (const manifest of Object.values(DEFAULT_WORKFLOW_TOOL_MANIFESTS)) {
      expect(manifest.allowSilentProfileWrite).toBe(false);
      for (const tool of manifest.allowedTools) {
        expect((FORBIDDEN_AGENT_TOOLS as readonly string[]).includes(tool.toolName)).toBe(false);
      }
    }
  });

  it('rejects claims without citations and invalid adaptive form schemas', () => {
    expect(() =>
      ClaimWithCitationsSchema.parse({
        claimId: 'c1',
        statement: '5 years Rust',
        evidenceIds: [],
        confidence: 'verified',
      }),
    ).toThrow();

    expect(() =>
      AdaptiveFormSchemaContract.parse({
        schemaVersion: '1.0',
        formId: 'form_1',
        revision: 1,
        title: 'Test',
        fields: [
          {
            fieldId: 'f1',
            type: 'unsupported_widget',
            label: 'Bad',
            required: true,
          },
        ],
      }),
    ).toThrow();

    const sub = AdaptiveFormSubmissionSchema.parse({
      formId: 'form_1',
      expectedRevision: 1,
      expectedProfileVersion: 2,
      action: 'skip',
      skippedFieldIds: ['f_opt'],
    });
    expect(sub.action).toBe('skip');
  });

  it('keeps eval semantic rubric strictly non-waiving', () => {
    const evalCase = EvalCaseSchema.parse({
      caseId: 'dev-01',
      split: 'dev',
      category: 'evidence_adequate',
      workflow: 'matching',
      seed: 20261204,
      expectedPolicyPass: true,
      description: 'Adequate profile/JD evidence match',
    });
    expect(evalCase.split).toBe('dev');

    expect(() =>
      EvalSemanticRubricEntrySchema.parse({
        caseId: 'dev-01',
        split: 'dev',
        reviewerType: 'human_reviewer',
        usefulnessScore: 5,
        nonRepetitionVerified: true,
        clarityNotes: 'Clear and concise',
        waivesDeterministicPolicyFailure: true,
      }),
    ).toThrow();
  });

  it('validates Page 41 notification inbox, preferences, and installation device schemas', () => {
    const deviceInput = UpsertInstallationDeviceInputSchema.parse({
      pushToken: 'tok_synthetic_valid_123456',
      osPermissionGranted: true,
      pushConsentEnabled: true,
    });
    expect(deviceInput.platform).toBe('android_synthetic');

    const inbox = NotificationInboxListResponseSchema.parse({
      items: [
        {
          id: 'ntf_1',
          eventType: 'task_completed',
          targetRoute: '/today',
          revision: 2,
          jobRunId: null,
          readAt: null,
          createdAt: '2026-12-25T00:00:00.000Z',
        },
      ],
      nextCursor: 2,
    });
    expect(inbox.items).toHaveLength(1);

    expect(NotificationUnreadCountResponseSchema.parse({ unreadCount: 3 }).unreadCount).toBe(3);
    expect(
      NotificationPreferencesViewSchema.parse({ pushConsentEnabled: false, updatedBindings: 1 }),
    ).toEqual({ pushConsentEnabled: false, updatedBindings: 1 });
  });

  it('supports date and date_range in AdaptiveFormSchemaContract', () => {
    const parsed = AdaptiveFormSchemaContract.parse({
      schemaVersion: '1.0',
      formId: 'dates_contract_test',
      revision: 1,
      title: 'Dates',
      fields: [
        { fieldId: 'd1', type: 'date', label: 'Start', required: true },
        { fieldId: 'd2', type: 'date_range', label: 'Range', required: false },
      ],
    });
    expect(parsed.fields).toHaveLength(2);
  });
});
