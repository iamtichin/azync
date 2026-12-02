import { createSafeLogger, type SafeLogger, type TelemetryRuntime } from '@azync/observability';
import { maskAccountId, type PgUsageLedgerRepository } from '@azync/security';

export interface WorkerJobEnvelope {
  jobId: string;
  accountId: string;
  operation: string;
  idempotencyKey: string;
  payloadHash: string;
  traceHeaders: Record<string, string>;
}

export interface ProviderCallResult {
  traceId: string;
  providerStatus: number;
  providerUsage: {
    provider: string;
    model: string;
    inputTokens?: number | null;
    outputTokens?: number | null;
    totalUnits?: number | null;
    pricingVersion: string;
  };
}

export async function executeSyntheticJobWithTrace(
  telemetry: TelemetryRuntime,
  envelope: WorkerJobEnvelope,
  providerUrl: string,
  options: {
    logger?: SafeLogger;
    ledgerRepo?: PgUsageLedgerRepository;
    reservationId?: string | null;
  } = {},
): Promise<ProviderCallResult> {
  const logger = options.logger ?? createSafeLogger({ service: 'worker' });
  const parentContext = telemetry.extractTraceContext(envelope.traceHeaders);

  const callResult = await telemetry.withTraceSpan(
    'worker.execute_synthetic_job',
    async (span, ctx) => {
      const traceId = span.spanContext().traceId;
      const outboundHeaders = telemetry.injectTraceHeaders(
        { 'content-type': 'application/json' },
        ctx,
      );

      const response = await fetch(providerUrl, {
        method: 'POST',
        headers: outboundHeaders,
        body: JSON.stringify({
          jobId: envelope.jobId,
          operation: envelope.operation,
        }),
        signal: AbortSignal.timeout(5000),
      });

      const payload = (await response.json()) as {
        provider: string;
        model: string;
        inputTokens?: number | null;
        outputTokens?: number | null;
        totalUnits?: number | null;
        pricingVersion: string;
      };

      logger.info('worker.provider_called', {
        traceId,
        spanId: span.spanContext().spanId,
        taskId: envelope.jobId,
        accountIdMasked: maskAccountId(envelope.accountId),
        statusCode: response.status,
        outcome: response.ok ? 'succeeded' : 'failed',
      });

      return {
        traceId,
        providerStatus: response.status,
        providerUsage: payload,
      };
    },
    {
      parentContext,
      attributes: {
        'azync.job_id': envelope.jobId,
        'azync.account_masked': maskAccountId(envelope.accountId),
        'azync.operation': envelope.operation,
      },
    },
  );

  // Usage ledger write is strictly independent of tracing.
  if (options.ledgerRepo) {
    await options.ledgerRepo.reconcileUsage({
      accountId: envelope.accountId,
      reservationId: options.reservationId ?? null,
      idempotencyKey: envelope.idempotencyKey,
      provider: callResult.providerUsage.provider,
      model: callResult.providerUsage.model,
      inputTokens: callResult.providerUsage.inputTokens ?? null,
      outputTokens: callResult.providerUsage.outputTokens ?? null,
      totalUnits: callResult.providerUsage.totalUnits ?? null,
      pricingVersion: callResult.providerUsage.pricingVersion,
      traceId: callResult.traceId,
    });
  }

  return callResult;
}
