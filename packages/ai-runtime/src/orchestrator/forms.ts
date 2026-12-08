import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { AdaptiveFormFieldContract, AdaptiveFormSubmission } from '@azync/contracts';
import {
  agentFormCheckpoints,
  withAccountRls,
  type AgentFormCheckpointRow,
  type AzyncDatabase,
} from '@azync/database';
import {
  assertExecutionAuthorized,
  completeJobRun,
  resumeJobRun,
  transitionToWaiting,
} from '@azync/jobs';
import { SafeAppError } from '@azync/security';
import type { PgBoss } from 'pg-boss';
import {
  UnsupportedFormError,
  validateDynamicFormAnswers,
  validateDynamicFormSchema,
} from '../forms.js';
import type { DynamicFormSchema } from '../types.js';
import { assertNoRepeatedKnownFacts } from './evidence.js';
import { assertUntrustedContentSafe } from './firewall.js';
import { assertCheckpointFreshness, assertCheckpointOwnership } from './guards.js';

export interface PresentAdaptiveFormInput {
  db: AzyncDatabase;
  jobRunId: string;
  accountId: string;
  leaseToken: string;
  expectedRunVersion: number;
  profileVersion: number;
  rawSchema: unknown;
  knownFacts: Record<string, unknown>;
  priorAnswers?: Record<string, unknown>;
  now?: Date;
}

export interface PresentAdaptiveFormResult {
  status: 'waiting_input' | 'unsupported_fallback';
  checkpoint: AgentFormCheckpointRow;
  preservedAnswers: Record<string, unknown>;
}

/**
 * Validates and persists an adaptive form checkpoint (P03).
 * On malformed/script-injected schema, fails closed into `unsupported_fallback`
 * while preserving sanitized prior valid answers.
 */
export async function presentAdaptiveFormCheckpoint(
  input: PresentAdaptiveFormInput,
): Promise<PresentAdaptiveFormResult> {
  const now = input.now ?? new Date();
  const priorAnswers = input.priorAnswers ?? {};

  let validatedSchema: DynamicFormSchema;
  try {
    validatedSchema = validateDynamicFormSchema(input.rawSchema, priorAnswers);
    assertUntrustedContentSafe(validatedSchema.title, 'form.title');
    for (const field of validatedSchema.fields) {
      assertUntrustedContentSafe(field.label, `form.field.${field.fieldId}.label`);
      if (field.options) {
        assertUntrustedContentSafe(field.options, `form.field.${field.fieldId}.options`);
      }
    }
  } catch (err) {
    if (err instanceof UnsupportedFormError) {
      const rawObj =
        input.rawSchema && typeof input.rawSchema === 'object'
          ? (input.rawSchema as Record<string, unknown>)
          : {};
      const formId =
        typeof rawObj.formId === 'string' && rawObj.formId.trim()
          ? rawObj.formId.trim()
          : `fallback_${randomUUID().slice(0, 8)}`;

      const [checkpoint] = await withAccountRls(input.db, input.accountId, (tx) =>
        tx
          .insert(agentFormCheckpoints)
          .values({
            id: `fchk_${randomUUID()}`,
            jobRunId: input.jobRunId,
            accountId: input.accountId,
            formId,
            schemaVersion: '1.0',
            revision: 1,
            profileVersion: input.profileVersion,
            status: 'unsupported_fallback',
            formSchema: { fallbackReason: err.message },
            knownFacts: input.knownFacts,
            answers: err.preservedPriorAnswers,
            skippedFieldIds: [],
            staleReason: null,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [agentFormCheckpoints.jobRunId, agentFormCheckpoints.formId],
            set: {
              status: 'unsupported_fallback',
              answers: err.preservedPriorAnswers,
              updatedAt: now,
            },
          })
          .returning(),
      );

      if (!checkpoint) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to persist fallback form checkpoint');
      }

      await completeJobRun(input.db, {
        jobRunId: input.jobRunId,
        accountId: input.accountId,
        leaseToken: input.leaseToken,
        expectedVersion: input.expectedRunVersion,
        status: 'partial',
        errorCode: 'UNSUPPORTED_FORM',
        resultSummary: {
          fallbackFormId: formId,
          preservedAnswerKeys: Object.keys(err.preservedPriorAnswers),
        },
        now,
      });

      return {
        status: 'unsupported_fallback',
        checkpoint,
        preservedAnswers: err.preservedPriorAnswers,
      };
    }
    throw err;
  }

  assertNoRepeatedKnownFacts(
    validatedSchema.fields as AdaptiveFormFieldContract[],
    input.knownFacts,
  );

  await transitionToWaiting(input.db, {
    jobRunId: input.jobRunId,
    accountId: input.accountId,
    leaseToken: input.leaseToken,
    expectedVersion: input.expectedRunVersion,
    waitType: 'waiting_input',
    now,
  });

  const [checkpoint] = await withAccountRls(input.db, input.accountId, (tx) =>
    tx
      .insert(agentFormCheckpoints)
      .values({
        id: `fchk_${randomUUID()}`,
        jobRunId: input.jobRunId,
        accountId: input.accountId,
        formId: validatedSchema.formId,
        schemaVersion: validatedSchema.schemaVersion,
        revision: validatedSchema.revision,
        profileVersion: input.profileVersion,
        status: 'waiting_input',
        formSchema: validatedSchema as unknown as Record<string, unknown>,
        knownFacts: input.knownFacts,
        answers: priorAnswers,
        skippedFieldIds: [],
        staleReason: null,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [agentFormCheckpoints.jobRunId, agentFormCheckpoints.formId],
        set: {
          revision: validatedSchema.revision,
          profileVersion: input.profileVersion,
          status: 'waiting_input',
          formSchema: validatedSchema as unknown as Record<string, unknown>,
          knownFacts: input.knownFacts,
          answers: priorAnswers,
          updatedAt: now,
        },
      })
      .returning(),
  );

  if (!checkpoint) {
    throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to persist adaptive form checkpoint');
  }

  return {
    status: 'waiting_input',
    checkpoint,
    preservedAnswers: priorAnswers,
  };
}

export interface SubmitAdaptiveFormActionInput {
  db: AzyncDatabase;
  boss: PgBoss;
  jobRunId: string;
  accountId: string;
  submission: AdaptiveFormSubmission;
  queueName?: string;
  now?: Date;
}

/**
 * Handles `answer`, `skip`, and `edit` actions on a waiting adaptive form checkpoint,
 * enforcing ownership, `revision` + `profileVersion` optimistic concurrency (`VERSION_CONFLICT`),
 * consent/approval fences, and `pg-boss` continuation enqueue.
 */
export async function submitAdaptiveFormAction(
  input: SubmitAdaptiveFormActionInput,
): Promise<{ checkpoint: AgentFormCheckpointRow; pgBossJobId: string | null }> {
  const now = input.now ?? new Date();
  const { submission } = input;

  await assertExecutionAuthorized(input.db, {
    jobRunId: input.jobRunId,
    accountId: input.accountId,
    expectedApprovalVersion: submission.expectedApprovalVersion,
    expectedConsentVersion: submission.expectedConsentVersion,
  });

  const [checkpoint] = await withAccountRls(input.db, input.accountId, (tx) =>
    tx
      .select()
      .from(agentFormCheckpoints)
      .where(
        and(
          eq(agentFormCheckpoints.jobRunId, input.jobRunId),
          eq(agentFormCheckpoints.accountId, input.accountId),
          eq(agentFormCheckpoints.formId, submission.formId),
        ),
      ),
  );

  assertCheckpointOwnership(checkpoint, input.accountId);
  const ownedCheckpoint = checkpoint!;
  if (ownedCheckpoint.profileVersion !== submission.expectedProfileVersion) {
    await withAccountRls(input.db, input.accountId, (tx) =>
      tx
        .update(agentFormCheckpoints)
        .set({
          status: 'stale',
          staleReason: 'profile_version_advanced',
          updatedAt: now,
        })
        .where(eq(agentFormCheckpoints.id, ownedCheckpoint.id)),
    );
  }
  assertCheckpointFreshness(ownedCheckpoint, submission);

  const schema = validateDynamicFormSchema(ownedCheckpoint.formSchema, ownedCheckpoint.answers);
  const mergedAnswers =
    submission.action === 'edit'
      ? { ...ownedCheckpoint.answers, ...submission.answers }
      : { ...submission.answers };

  const validatedAnswers = validateDynamicFormAnswers(schema, mergedAnswers, {
    skippedFieldIds: submission.skippedFieldIds,
  });

  const [updated] = await withAccountRls(input.db, input.accountId, (tx) =>
    tx
      .update(agentFormCheckpoints)
      .set({
        status: 'answered',
        revision: ownedCheckpoint.revision + 1,
        answers: validatedAnswers,
        skippedFieldIds: submission.skippedFieldIds,
        updatedAt: now,
      })
      .where(
        and(
          eq(agentFormCheckpoints.id, ownedCheckpoint.id),
          eq(agentFormCheckpoints.revision, ownedCheckpoint.revision),
        ),
      )
      .returning(),
  );

  if (!updated) {
    throw new SafeAppError('VERSION_CONFLICT', 'Concurrent adaptive form submission conflict');
  }

  const resumed = await resumeJobRun(input.db, input.boss, {
    jobRunId: input.jobRunId,
    accountId: input.accountId,
    expectedConsentVersion: submission.expectedConsentVersion,
    queueName: input.queueName,
    now,
  });

  return { checkpoint: updated, pgBossJobId: resumed.pgBossJobId };
}

/**
 * Marks `waiting_input` form checkpoints as `stale` when profileVersion advances (P03).
 */
export async function invalidateStaleFormCheckpoints(
  db: AzyncDatabase,
  input: { accountId: string; jobRunId: string; newProfileVersion: number; now?: Date },
): Promise<AgentFormCheckpointRow[]> {
  const now = input.now ?? new Date();
  return withAccountRls(db, input.accountId, (tx) =>
    tx
      .update(agentFormCheckpoints)
      .set({
        status: 'stale',
        staleReason: `profile_version_advanced_to_${input.newProfileVersion}`,
        updatedAt: now,
      })
      .where(
        and(
          eq(agentFormCheckpoints.accountId, input.accountId),
          eq(agentFormCheckpoints.jobRunId, input.jobRunId),
          eq(agentFormCheckpoints.status, 'waiting_input'),
        ),
      )
      .returning(),
  );
}
