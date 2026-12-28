import { z } from 'zod';

export const ONBOARDING_STEPS = [
  'E03',
  'E03B',
  'E03C',
  'E03D',
  'A04',
  'E03E',
  'E03F',
  'COMPLETED',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];
export const OnboardingStepSchema = z.enum(ONBOARDING_STEPS);

export const SKIPPABLE_ONBOARDING_STEPS = ['E03B', 'E03C', 'E03D', 'A04', 'E03E'] as const;
export type SkippableOnboardingStep = (typeof SKIPPABLE_ONBOARDING_STEPS)[number];
export const SkippableOnboardingStepSchema = z.enum(SKIPPABLE_ONBOARDING_STEPS);

export const CareerLevelSchema = z.enum(['intern', 'fresher', 'junior']);
export type CareerLevel = z.infer<typeof CareerLevelSchema>;

export const OnboardingCareerGoalSchema = z
  .object({
    targetRole: z.string().trim().min(1).max(120).nullable(),
    level: CareerLevelSchema.nullable(),
    location: z.string().trim().min(1).max(120).nullable(),
  })
  .strict();

export type OnboardingCareerGoal = z.infer<typeof OnboardingCareerGoalSchema>;

export const OnboardingCareerContextSchema = z
  .object({
    skills: z.array(z.string().trim().min(1).max(60)).max(20),
    summaryNote: z.string().trim().max(500).nullable(),
  })
  .strict();

export type OnboardingCareerContext = z.infer<typeof OnboardingCareerContextSchema>;

export const OnboardingAgentDraftSchema = z
  .object({
    targetRole: z.string().trim().min(1).max(120).nullable(),
    location: z.string().trim().min(1).max(120).nullable(),
    level: CareerLevelSchema.nullable(),
    preferredDailyTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .nullable(),
    scheduleConsentDraft: z.boolean(),
  })
  .strict();

export type OnboardingAgentDraft = z.infer<typeof OnboardingAgentDraftSchema>;

export const NotificationOnboardingChoiceSchema = z.enum(['unset', 'granted', 'skipped']);
export type NotificationOnboardingChoice = z.infer<typeof NotificationOnboardingChoiceSchema>;

export const OnboardingStateViewSchema = z
  .object({
    currentStep: OnboardingStepSchema,
    isCompleted: z.boolean(),
    completedAt: z.string().datetime().nullable(),
    skippedSteps: z.array(SkippableOnboardingStepSchema),
    careerGoal: OnboardingCareerGoalSchema.nullable(),
    careerContext: OnboardingCareerContextSchema.nullable(),
    agentDraft: OnboardingAgentDraftSchema.nullable(),
    notificationChoice: NotificationOnboardingChoiceSchema,
    version: z.number().int().min(0),
    updatedAt: z.string().datetime().nullable(),
  })
  .strict();

export type OnboardingStateView = z.infer<typeof OnboardingStateViewSchema>;

export const PatchOnboardingInputSchema = z
  .object({
    nextStep: OnboardingStepSchema,
    markSkippedStep: SkippableOnboardingStepSchema.optional(),
    careerGoal: OnboardingCareerGoalSchema.optional(),
    careerContext: OnboardingCareerContextSchema.optional(),
    agentDraft: OnboardingAgentDraftSchema.optional(),
    notificationChoice: NotificationOnboardingChoiceSchema.optional(),
    expectedVersion: z.number().int().min(0).optional(),
  })
  .strict();

export type PatchOnboardingInput = z.infer<typeof PatchOnboardingInputSchema>;

export const MeProfileResponseSchema = z
  .object({
    userId: z.string().min(1),
    accountId: z.string().min(1),
    accountEpoch: z.number().int().min(1),
    email: z.string().email(),
    emailVerified: z.boolean(),
    displayName: z.string(),
    role: z.string().min(1),
    onboarding: OnboardingStateViewSchema,
  })
  .strict();

export type MeProfileResponse = z.infer<typeof MeProfileResponseSchema>;
