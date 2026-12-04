import type { AgentWorkflowType, ClaimWithCitations, EvidenceReference } from '@azync/contracts';
import type { AzyncDatabase, JobRunRow } from '@azync/database';
import {
  acquireLease,
  checkpointStep,
  completeJobRun,
  enqueueJobRun,
} from '@azync/jobs';
import type { SafeLogger, TelemetryRuntime } from '@azync/observability';
import { PgUsageLedgerRepository } from '@azync/security';
import type { PgBoss } from 'pg-boss';
import { executeGatewayCall, executeGatewayStream } from '../gateway.js';
import type { GatewayPrivacyContext } from '../privacy.js';
import type {
  GatewayAdapter,
  GatewayProtocol,
  GatewayRequest,
  GatewayResponse,
  GatewayStreamChunk,
} from '../types.js';
import { executeWorkflowTool, type WorkflowToolHandler } from './capabilities.js';
import { assessPairedEvidence } from './evidence.js';
import { assertUntrustedContentSafe } from './firewall.js';
import { presentAdaptiveFormCheckpoint, type PresentAdaptiveFormResult } from './forms.js';

export interface OrchestratorRunInput {
  db: AzyncDatabase;
  boss: PgBoss;
  accountId: string;
  workflow: AgentWorkflowType;
  idempotencyKey: string;
  leaseOwner: string;
  leaseDurationMs?: number;
  adapters: Partial<Record<GatewayProtocol, GatewayAdapter>>;
  privacy: GatewayPrivacyContext;
  gatewayRequest: GatewayRequest;
  quotaLimit: number;
  requestedUnits: number;
  profileEvidence?: EvidenceReference[];
  jdRequirements?: EvidenceReference[];
  knownFacts?: Record<string, unknown>;
  proposedClaims?: ClaimWithCitations[];
  toolInvocations?: Array<{
    idempotencyKey: string;
    toolName: string;
    rawArgs: unknown;
    handler?: WorkflowToolHandler;
  }>;
  adaptiveForm?: {
    rawSchema: unknown;
    profileVersion: number;
    priorAnswers?: Record<string, unknown>;
  };
  stream?: boolean;
  logger?: SafeLogger;
  telemetry?: TelemetryRuntime;
  now?: Date;
}

export interface OrchestratorRunResult {
  jobRun: JobRunRow;
  gatewayResponse?: GatewayResponse;
  streamChunks?: GatewayStreamChunk[];
  formResult?: PresentAdaptiveFormResult;
  toolOutputs: Array<{ toolName: string; output: Record<string, unknown> }>;
}

/**
 * Real agent & adaptive form orchestrator integrating `@azync/jobs` (`pg-boss` + PostgreSQL),
 * `@azync/ai-runtime` gateway (including SSE streaming & `unknown` usage preservation),
 * `P08.8` tool capabilities, `P08.9` injection firewall, and `P03` evidence/adaptive forms (P10.5).
 */
export async function runAgentOrchestration(
  input: OrchestratorRunInput,
): Promise<OrchestratorRunResult> {
  const now = input.now ?? new Date();
  const ledger = new PgUsageLedgerRepository(input.db);

  // 1. Scan incoming request messages & metadata through injection firewall (P08.9)
  assertUntrustedContentSafe(input.gatewayRequest.messages, 'orchestrator.messages');

  // 2. Enqueue durable job run in PostgreSQL + pg-boss
  const enqueued = await enqueueJobRun(input.db, input.boss, {
    accountId: input.accountId,
    runType: `agent.${input.workflow}`,
    idempotencyKey: input.idempotencyKey,
    payload: {
      stepKey: input.workflow,
      ...(input.gatewayRequest.traceId ? { traceId: input.gatewayRequest.traceId } : {}),
      ...(input.gatewayRequest.requestId ? { requestId: input.gatewayRequest.requestId } : {}),
    },
    now,
  });

  // 3. Acquire fenced execution lease
  const leased = await acquireLease(input.db, {
    jobRunId: enqueued.jobRun.id,
    accountId: input.accountId,
    leaseOwner: input.leaseOwner,
    leaseDurationMs: input.leaseDurationMs ?? 30_000,
    now,
  });

  // 4. Assess paired Profile/JD evidence if provided (P03)
  if (input.profileEvidence || input.jdRequirements || input.proposedClaims) {
    assessPairedEvidence({
      profileEvidence: input.profileEvidence ?? [],
      jdRequirements: input.jdRequirements ?? [],
      knownFacts: input.knownFacts ?? {},
      proposedClaims: input.proposedClaims ?? [],
    });
  }

  // 5. Execute bounded allowlisted tools (P08.8)
  const toolOutputs: Array<{ toolName: string; output: Record<string, unknown> }> = [];
  for (const inv of input.toolInvocations ?? []) {
    const res = await executeWorkflowTool({
      db: input.db,
      workflow: input.workflow,
      jobRunId: leased.id,
      accountId: input.accountId,
      idempotencyKey: inv.idempotencyKey,
      toolName: inv.toolName,
      rawArgs: inv.rawArgs,
      expectedApprovalVersion: leased.approvalVersion,
      expectedConsentVersion: leased.consentVersion,
      handler: inv.handler,
      traceId: input.gatewayRequest.traceId ?? null,
      requestId: input.gatewayRequest.requestId ?? null,
      now,
    });
    toolOutputs.push({ toolName: inv.toolName, output: res.output });
  }

  // 6. Execute gateway call or SSE stream with PgUsageLedgerRepository reserve/reconcile/release
  let gatewayResponse: GatewayResponse | undefined;
  let streamChunks: GatewayStreamChunk[] | undefined;

  if (input.stream) {
    const chunks: GatewayStreamChunk[] = [];
    let accumulatedStreamText = '';
    for await (const chunk of executeGatewayStream(input.gatewayRequest, {
      adapters: input.adapters,
      privacy: input.privacy,
      logger: input.logger,
      telemetry: input.telemetry,
      quota: {
        ledger,
        idempotencyKey: `${input.idempotencyKey}:gw`,
        operation: `agent.${input.workflow}`,
        requestedUnits: input.requestedUnits,
        quotaLimit: input.quotaLimit,
        quotaLimitSource: 'canonical_ledger',
      },
    })) {
      if (chunk.type === 'text_delta' && chunk.textDelta) {
        accumulatedStreamText += chunk.textDelta;
        assertUntrustedContentSafe(accumulatedStreamText, 'orchestrator.gateway_stream');
      }
      chunks.push(chunk);
    }
    streamChunks = chunks;
  } else {
    gatewayResponse = await executeGatewayCall(input.gatewayRequest, {
      adapters: input.adapters,
      privacy: input.privacy,
      logger: input.logger,
      telemetry: input.telemetry,
      quota: {
        ledger,
        idempotencyKey: `${input.idempotencyKey}:gw`,
        operation: `agent.${input.workflow}`,
        requestedUnits: input.requestedUnits,
        quotaLimit: input.quotaLimit,
        quotaLimitSource: 'canonical_ledger',
      },
    });
    assertUntrustedContentSafe(gatewayResponse.text, 'orchestrator.gateway_response');
  }

  await checkpointStep(input.db, {
    jobRunId: leased.id,
    accountId: input.accountId,
    leaseToken: leased.leaseToken!,
    expectedVersion: leased.version,
    stepKey: 'gateway_and_tools',
    attempt: leased.attemptCount,
    status: 'completed',
    now,
  });

  // 7. If an adaptive form is emitted, transition to waiting_input & persist checkpoint (P03)
  if (input.adaptiveForm) {
    const formResult = await presentAdaptiveFormCheckpoint({
      db: input.db,
      jobRunId: leased.id,
      accountId: input.accountId,
      leaseToken: leased.leaseToken!,
      expectedRunVersion: leased.version,
      profileVersion: input.adaptiveForm.profileVersion,
      rawSchema: input.adaptiveForm.rawSchema,
      knownFacts: input.knownFacts ?? {},
      priorAnswers: input.adaptiveForm.priorAnswers,
      now,
    });
    return {
      jobRun: leased,
      gatewayResponse,
      streamChunks,
      formResult,
      toolOutputs,
    };
  }

  // 8. Otherwise complete job run
  const completed = await completeJobRun(input.db, {
    jobRunId: leased.id,
    accountId: input.accountId,
    leaseToken: leased.leaseToken!,
    expectedVersion: leased.version,
    status: 'succeeded',
    resultSummary: {
      workflow: input.workflow,
      toolCount: toolOutputs.length,
      streamed: Boolean(input.stream),
    },
    now,
  });

  return {
    jobRun: completed,
    gatewayResponse,
    streamChunks,
    toolOutputs,
  };
}
