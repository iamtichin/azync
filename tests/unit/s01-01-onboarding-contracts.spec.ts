import { describe, expect, it } from 'vitest';
import {
  MeProfileResponseSchema,
  ONBOARDING_STEPS,
  OnboardingStateViewSchema,
  PatchOnboardingInputSchema,
  SKIPPABLE_ONBOARDING_STEPS,
} from '../../packages/contracts/src/index.js';

describe('S01-01 @azync/contracts onboarding schemas', () => {
  it('exposes the 8-state progressive onboarding steps and 5 skippable steps', () => {
    expect(ONBOARDING_STEPS).toEqual([
      'E03',
      'E03B',
      'E03C',
      'E03D',
      'A04',
      'E03E',
      'E03F',
      'COMPLETED',
    ]);
    expect(SKIPPABLE_ONBOARDING_STEPS).toEqual(['E03B', 'E03C', 'E03D', 'A04', 'E03E']);
  });

  it('accepts valid PatchOnboardingInputSchema payloads across E03..COMPLETED', () => {
    const parsed = PatchOnboardingInputSchema.parse({
      nextStep: 'E03C',
      markSkippedStep: 'E03B',
      careerGoal: {
        targetRole: 'Backend Engineer',
        level: 'junior',
        location: 'Ho Chi Minh City',
      },
      careerContext: {
        skills: ['TypeScript', 'PostgreSQL'],
        summaryNote: 'Synthetic summary note',
      },
      agentDraft: {
        targetRole: 'Backend Engineer',
        location: 'Remote',
        level: 'fresher',
        preferredDailyTime: '08:30',
        scheduleConsentDraft: true,
      },
      notificationChoice: 'granted',
      expectedVersion: 0,
    });
    expect(parsed.nextStep).toBe('E03C');
    expect(parsed.markSkippedStep).toBe('E03B');
    expect(parsed.agentDraft?.preferredDailyTime).toBe('08:30');
  });

  it('rejects unknown keys (strict), invalid preferredDailyTime, and non-skippable steps', () => {
    expect(() =>
      PatchOnboardingInputSchema.parse({
        nextStep: 'E03B',
        unknownField: 'evil',
      }),
    ).toThrow();

    expect(() =>
      PatchOnboardingInputSchema.parse({
        nextStep: 'E03E',
        agentDraft: {
          targetRole: 'Backend Engineer',
          location: null,
          level: 'intern',
          preferredDailyTime: '25:99',
          scheduleConsentDraft: false,
        },
      }),
    ).toThrow();

    expect(() =>
      PatchOnboardingInputSchema.parse({
        nextStep: 'E03B',
        markSkippedStep: 'E03',
      }),
    ).toThrow();
  });

  it('validates OnboardingStateViewSchema and MeProfileResponseSchema', () => {
    const onboarding = OnboardingStateViewSchema.parse({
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
    });

    const me = MeProfileResponseSchema.parse({
      userId: 'usr_1',
      accountId: 'acct_alpha',
      accountEpoch: 1,
      email: 'alpha.synthetic@example.invalid',
      emailVerified: true,
      displayName: 'Alpha Synthetic',
      role: 'user',
      onboarding,
    });

    expect(me.accountEpoch).toBe(1);
    expect(me.onboarding.currentStep).toBe('E03');
  });
});
