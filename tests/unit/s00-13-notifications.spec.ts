import { describe, expect, it } from 'vitest';
import {
  GenericPushPayloadSchema,
  RegisterDeviceBindingInputSchema,
  S00_13_SYNTHETIC_LIMITS,
  SafeDeepLinkRouteSchema,
  isAllowedDeepLinkRoute,
} from '@azync/contracts';
import { FakeCapturingPushSink } from '../../apps/api/src/notifications/push-transport.js';

describe('S00-13 Notifications & REST Recovery Unit Contracts', () => {
  it('exposes approved synthetic constants pending O-10', () => {
    expect(S00_13_SYNTHETIC_LIMITS).toEqual({
      bindingStaleTtlDays: 30,
      deliveryDedupWindowHours: 24,
      restRecoveryPollIntervalSec: 15,
      outboxMaxAttempts: 5,
    });
  });

  it('allows only allowlisted deep-link routes and rejects unsafe routes (P06.5)', () => {
    expect(isAllowedDeepLinkRoute('/today')).toBe(true);
    expect(isAllowedDeepLinkRoute('/today/task/task_01')).toBe(true);
    expect(isAllowedDeepLinkRoute('/jobs/detail/job-42')).toBe(true);
    expect(isAllowedDeepLinkRoute('/documents/preview/cv-01')).toBe(true);
    expect(isAllowedDeepLinkRoute('/activity/run/run-99')).toBe(true);
    expect(isAllowedDeepLinkRoute('/profile/settings')).toBe(true);

    expect(isAllowedDeepLinkRoute('https://evil.example/phish')).toBe(false);
    expect(isAllowedDeepLinkRoute('/today/../admin')).toBe(false);
    expect(isAllowedDeepLinkRoute('/today?token=secret')).toBe(false);
    expect(isAllowedDeepLinkRoute('/today#frag')).toBe(false);
    expect(isAllowedDeepLinkRoute('/unknown/route')).toBe(false);
    expect(SafeDeepLinkRouteSchema.safeParse('/admin').success).toBe(false);
  });

  it('rejects PII or extra fields in GenericPushPayloadSchema (P06.5)', () => {
    const valid = GenericPushPayloadSchema.safeParse({
      notificationId: 'ntf_1',
      eventType: 'task_completed',
      targetRoute: '/today/task/task_1',
      revision: 1,
      issuedAt: '2026-12-09T00:00:00.000Z',
      taskId: 'task_1',
    });
    expect(valid.success).toBe(true);

    const withPii = GenericPushPayloadSchema.safeParse({
      notificationId: 'ntf_1',
      eventType: 'task_completed',
      targetRoute: '/today/task/task_1',
      revision: 1,
      issuedAt: '2026-12-09T00:00:00.000Z',
      email: 'real@example.com',
      cvSummary: 'Private CV text',
    });
    expect(withPii.success).toBe(false);
  });

  it('validates RegisterDeviceBindingInputSchema strictly', () => {
    expect(
      RegisterDeviceBindingInputSchema.safeParse({
        deviceId: 'dev_pixel_01',
        installationId: 'fid_syn_001',
        pushToken: 'tok_fcm_synthetic_123456',
        platform: 'android_synthetic',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      }).success,
    ).toBe(true);

    expect(
      RegisterDeviceBindingInputSchema.safeParse({
        deviceId: '../bad',
        installationId: 'fid_1',
        pushToken: 'short',
        osPermissionGranted: true,
        pushConsentEnabled: true,
      }).success,
    ).toBe(false);
  });

  it('FakeCapturingPushSink captures generic payloads with paidProviderCalls=0 (P06.1)', async () => {
    const sink = new FakeCapturingPushSink();
    expect(sink.paidProviderCalls).toBe(0);

    const ok = await sink.send({
      pushToken: 'tok_valid_123456',
      dedupKey: 'dedup_1',
      payload: {
        notificationId: 'ntf_1',
        eventType: 'document_ready',
        targetRoute: '/documents/preview/cv-1',
        revision: 1,
        issuedAt: '2026-12-09T00:00:00.000Z',
      },
    });
    expect(ok.acceptedByProvider).toBe(true);
    expect(ok.providerMessageId).toMatch(/^fcm_syn_/);
    expect(sink.sentMessages).toHaveLength(1);

    sink.invalidTokens.add('tok_revoked_123456');
    const invalid = await sink.send({
      pushToken: 'tok_revoked_123456',
      dedupKey: 'dedup_2',
      payload: {
        notificationId: 'ntf_2',
        eventType: 'task_failed',
        targetRoute: '/today/task/t-2',
        revision: 2,
        issuedAt: '2026-12-09T00:00:00.000Z',
      },
    });
    expect(invalid).toEqual({
      acceptedByProvider: false,
      errorCode: 'INVALID_TOKEN',
      permanentFailure: true,
    });

    sink.simulateTransientFailuresRemaining = 1;
    const transient = await sink.send({
      pushToken: 'tok_valid_123456',
      dedupKey: 'dedup_3',
      payload: {
        notificationId: 'ntf_3',
        eventType: 'task_completed',
        targetRoute: '/today/task/t-3',
        revision: 3,
        issuedAt: '2026-12-09T00:00:00.000Z',
      },
    });
    expect(transient).toEqual({
      acceptedByProvider: false,
      errorCode: 'PROVIDER_UNAVAILABLE',
      permanentFailure: false,
    });
    expect(sink.paidProviderCalls).toBe(0);
  });
});
