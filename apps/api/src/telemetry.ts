import { createSafeLogger, type SafeLogger, type TelemetryRuntime } from '@azync/observability';
import { maskAccountId } from '@azync/security';

export interface SyntheticJobEnvelope {
  jobId: string;
  accountId: string;
  operation: string;
  idempotencyKey: string;
  payloadHash: string;
  traceHeaders: Record<string, string>;
}

export interface DispatchedSyntheticJob {
  envelope: SyntheticJobEnvelope;
  traceId: string;
}

export async function dispatchSyntheticJobWithTrace(
  telemetry: TelemetryRuntime,
  params: {
    jobId: string;
    accountId: string;
    operation: string;
    idempotencyKey: string;
    payloadHash: string;
    requestId?: string;
  },
  logger: SafeLogger = createSafeLogger({ service: 'api' }),
): Promise<DispatchedSyntheticJob> {
  return telemetry.withTraceSpan(
    'api.dispatch_synthetic_job',
    async (span, ctx) => {
      const traceId = span.spanContext().traceId;
      const traceHeaders = telemetry.injectTraceHeaders({}, ctx);
      logger.info('api.job_dispatched', {
        requestId: params.requestId,
        traceId,
        spanId: span.spanContext().spanId,
        taskId: params.jobId,
        accountIdMasked: maskAccountId(params.accountId),
        outcome: 'dispatched',
      });
      return {
        traceId,
        envelope: {
          jobId: params.jobId,
          accountId: params.accountId,
          operation: params.operation,
          idempotencyKey: params.idempotencyKey,
          payloadHash: params.payloadHash,
          traceHeaders,
        },
      };
    },
    {
      attributes: {
        'azync.job_id': params.jobId,
        'azync.account_masked': maskAccountId(params.accountId),
        'azync.operation': params.operation,
      },
    },
  );
}
