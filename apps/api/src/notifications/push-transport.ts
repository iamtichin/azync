import { GenericPushPayloadSchema, type GenericPushPayload } from '@azync/contracts';
import { SafeAppError } from '@azync/security';
import { randomUUID } from 'node:crypto';

export interface PushSendRequest {
  pushToken: string;
  payload: GenericPushPayload;
  dedupKey: string;
}

export interface PushSendResult {
  acceptedByProvider: boolean;
  providerMessageId?: string;
  errorCode?: 'INVALID_TOKEN' | 'PROVIDER_UNAVAILABLE' | 'RATE_LIMITED';
  permanentFailure?: boolean;
}

/**
 * Provider-neutral push transport port (`P06.1`).
 * Provider acceptance (`acceptedByProvider: true`) means the push gateway accepted
 * the request; it does NOT mean the mobile device or user received/completed the task.
 */
export interface PushTransportPort {
  send(request: PushSendRequest): Promise<PushSendResult>;
}

export interface CapturedPushMessage {
  pushToken: string;
  payload: GenericPushPayload;
  dedupKey: string;
  providerMessageId: string;
}

/**
 * Synthetic in-repo push sink (`paidProviderCalls: 0`) for S00-13 PoC (`B-21`).
 */
export class FakeCapturingPushSink implements PushTransportPort {
  public readonly sentMessages: CapturedPushMessage[] = [];
  public readonly invalidTokens = new Set<string>();
  public simulateTransientFailuresRemaining = 0;
  public readonly paidProviderCalls = 0;

  async send(request: PushSendRequest): Promise<PushSendResult> {
    const parsed = GenericPushPayloadSchema.safeParse(request.payload);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Push payload failed generic allowlist check');
    }

    if (this.invalidTokens.has(request.pushToken)) {
      return {
        acceptedByProvider: false,
        errorCode: 'INVALID_TOKEN',
        permanentFailure: true,
      };
    }

    if (this.simulateTransientFailuresRemaining > 0) {
      this.simulateTransientFailuresRemaining -= 1;
      return {
        acceptedByProvider: false,
        errorCode: 'PROVIDER_UNAVAILABLE',
        permanentFailure: false,
      };
    }

    const providerMessageId = `fcm_syn_${randomUUID()}`;
    this.sentMessages.push({
      pushToken: request.pushToken,
      payload: parsed.data,
      dedupKey: request.dedupKey,
      providerMessageId,
    });

    return {
      acceptedByProvider: true,
      providerMessageId,
    };
  }
}
