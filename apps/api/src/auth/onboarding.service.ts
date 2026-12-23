import { Inject, Injectable, Optional } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import {
  OnboardingAgentDraftSchema,
  OnboardingCareerContextSchema,
  OnboardingCareerGoalSchema,
  OnboardingStepSchema,
  PatchOnboardingInputSchema,
  SkippableOnboardingStepSchema,
  NotificationOnboardingChoiceSchema,
  type OnboardingStateView,
  type PatchOnboardingInput,
  type SkippableOnboardingStep,
} from '@azync/contracts';
import {
  accountOnboardingStates,
  withAccountRls,
  type AccountOnboardingStateRow,
  type AzyncDatabase,
} from '@azync/database';
import {
  maskAccountId,
  maskIdentifier,
  PgAuditTrailRepository,
  SafeAppError,
} from '@azync/security';
import { AUDIT_REPO, DB_CLIENT } from './guard.js';

export const ONBOARDING_SERVICE = Symbol('AZYNC_ONBOARDING_SERVICE');

export function defaultOnboardingStateView(): OnboardingStateView {
  return {
    currentStep: 'E03',
    isCompleted: false,
    completedAt: null,
    skippedSteps: [],
    careerGoal: null,
    careerContext: null,
    agentDraft: null,
    notificationChoice: 'unset',
    version: 0,
    updatedAt: null,
  };
}

function toOnboardingStateView(row: AccountOnboardingStateRow | undefined): OnboardingStateView {
  if (!row) {
    return defaultOnboardingStateView();
  }
  const currentStep = OnboardingStepSchema.catch('E03').parse(row.currentStep);
  const skippedSteps = Array.isArray(row.skippedSteps)
    ? row.skippedSteps
        .map((s) => SkippableOnboardingStepSchema.safeParse(s))
        .filter((r): r is { success: true; data: SkippableOnboardingStep } => r.success)
        .map((r) => r.data)
    : [];
  const careerGoal = row.careerGoal
    ? OnboardingCareerGoalSchema.safeParse(row.careerGoal).data ?? null
    : null;
  const careerContext = row.careerContext
    ? OnboardingCareerContextSchema.safeParse(row.careerContext).data ?? null
    : null;
  const agentDraft = row.agentDraft
    ? OnboardingAgentDraftSchema.safeParse(row.agentDraft).data ?? null
    : null;
  const notificationChoice = NotificationOnboardingChoiceSchema.catch('unset').parse(
    row.notificationChoice,
  );

  return {
    currentStep,
    isCompleted: row.completedAt !== null || currentStep === 'COMPLETED',
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    skippedSteps,
    careerGoal,
    careerContext,
    agentDraft,
    notificationChoice,
    version: row.version,
    updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
  };
}

function isSameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

@Injectable()
export class OnboardingService {
  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
  ) {}

  async getForAccount(accountId: string): Promise<OnboardingStateView> {
    if (!this.db) {
      return defaultOnboardingStateView();
    }
    const [row] = await withAccountRls(this.db, accountId, (tx) =>
      tx
        .select()
        .from(accountOnboardingStates)
        .where(eq(accountOnboardingStates.accountId, accountId))
        .limit(1),
    );
    return toOnboardingStateView(row);
  }

  async patchForAccount(params: {
    accountId: string;
    actorRole: string;
    requestId: string | null;
    rawBody: unknown;
    now?: Date;
  }): Promise<OnboardingStateView> {
    const parsed = PatchOnboardingInputSchema.safeParse(params.rawBody);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid onboarding update payload');
    }
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }
    if (!this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }

    const input: PatchOnboardingInput = parsed.data;
    const now = params.now ?? new Date();
    const updatedFields: string[] = ['currentStep'];
    if (input.markSkippedStep !== undefined) updatedFields.push('skippedSteps');
    if (input.careerGoal !== undefined) updatedFields.push('careerGoal');
    if (input.careerContext !== undefined) updatedFields.push('careerContext');
    if (input.agentDraft !== undefined) updatedFields.push('agentDraft');
    if (input.notificationChoice !== undefined) updatedFields.push('notificationChoice');

    const { result } = await this.auditRepo.executeWithMandatoryAudit(
      {
        accountId: params.accountId,
        actorRole: params.actorRole,
        action: 'onboarding.checkpoint_saved',
        targetType: 'account_onboarding_state',
        targetId: maskIdentifier(params.accountId),
        outcome: 'succeeded',
        requestId: params.requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(params.accountId),
          nextStep: input.nextStep,
          markSkippedStep: input.markSkippedStep ?? null,
          updatedFields,
        },
        now,
      },
      async (tx) => {
        await tx.execute(sql`SELECT id FROM accounts WHERE id = ${params.accountId} FOR UPDATE`);

        const [existing] = await tx
          .select()
          .from(accountOnboardingStates)
          .where(eq(accountOnboardingStates.accountId, params.accountId))
          .limit(1);

        const currentView = toOnboardingStateView(existing);
        if (input.expectedVersion !== undefined && input.expectedVersion !== currentView.version) {
          throw new SafeAppError('VERSION_CONFLICT', 'Onboarding state version conflict');
        }

        if (currentView.isCompleted && input.nextStep !== 'COMPLETED') {
          throw new SafeAppError(
            'VALIDATION_FAILED',
            'Completed onboarding cannot regress to an earlier step',
          );
        }

        const nextSkipped = [...currentView.skippedSteps];
        if (input.markSkippedStep && !nextSkipped.includes(input.markSkippedStep)) {
          nextSkipped.push(input.markSkippedStep);
        }

        const nextCareerGoal =
          input.careerGoal !== undefined ? input.careerGoal : currentView.careerGoal;
        const nextCareerContext =
          input.careerContext !== undefined ? input.careerContext : currentView.careerContext;
        const nextAgentDraft =
          input.agentDraft !== undefined ? input.agentDraft : currentView.agentDraft;
        const nextNotificationChoice =
          input.notificationChoice !== undefined
            ? input.notificationChoice
            : currentView.notificationChoice;

        const isIdempotentNoop =
          existing !== undefined &&
          input.nextStep === currentView.currentStep &&
          isSameJson(nextSkipped, currentView.skippedSteps) &&
          isSameJson(nextCareerGoal, currentView.careerGoal) &&
          isSameJson(nextCareerContext, currentView.careerContext) &&
          isSameJson(nextAgentDraft, currentView.agentDraft) &&
          nextNotificationChoice === currentView.notificationChoice;

        if (isIdempotentNoop) {
          return currentView;
        }

        const nextVersion = currentView.version + 1;
        const nextCompletedAt =
          input.nextStep === 'COMPLETED'
            ? existing?.completedAt ?? now
            : existing?.completedAt ?? null;

        if (!existing) {
          const [inserted] = await tx
            .insert(accountOnboardingStates)
            .values({
              accountId: params.accountId,
              currentStep: input.nextStep,
              completedAt: nextCompletedAt,
              skippedSteps: nextSkipped,
              careerGoal: nextCareerGoal,
              careerContext: nextCareerContext,
              agentDraft: nextAgentDraft,
              notificationChoice: nextNotificationChoice,
              version: nextVersion,
              createdAt: now,
              updatedAt: now,
            })
            .returning();
          return toOnboardingStateView(inserted);
        }

        const [updated] = await tx
          .update(accountOnboardingStates)
          .set({
            currentStep: input.nextStep,
            completedAt: nextCompletedAt,
            skippedSteps: nextSkipped,
            careerGoal: nextCareerGoal,
            careerContext: nextCareerContext,
            agentDraft: nextAgentDraft,
            notificationChoice: nextNotificationChoice,
            version: nextVersion,
            updatedAt: now,
          })
          .where(eq(accountOnboardingStates.accountId, params.accountId))
          .returning();

        return toOnboardingStateView(updated);
      },
    );

    return result;
  }
}
