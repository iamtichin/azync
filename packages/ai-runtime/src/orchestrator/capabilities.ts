import { createHash, randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import {
  DEFAULT_WORKFLOW_TOOL_MANIFESTS,
  FORBIDDEN_AGENT_TOOL_SET,
  type AgentWorkflowType,
  type WorkflowToolManifest,
} from '@azync/contracts';
import {
  agentToolExecutions,
  withAccountRls,
  type AgentToolExecutionRow,
  type AzyncDatabase,
} from '@azync/database';
import { assertExecutionAuthorized } from '@azync/jobs';
import { PgAuditTrailRepository, SafeAppError, redactSensitiveValue } from '@azync/security';
import type { z } from 'zod';
import { assertUntrustedContentSafe } from './firewall.js';

export interface WorkflowToolHandler<TArgs extends Record<string, unknown> = Record<string, unknown>> {
  argsSchema: z.ZodType<TArgs>;
  execute: (args: TArgs) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export interface ExecuteWorkflowToolInput {
  db: AzyncDatabase;
  workflow: AgentWorkflowType;
  manifest?: WorkflowToolManifest;
  jobRunId: string;
  accountId: string;
  idempotencyKey: string;
  toolName: string;
  rawArgs: unknown;
  expectedApprovalVersion?: number;
  expectedConsentVersion?: number;
  handler?: WorkflowToolHandler;
  traceId?: string | null;
  requestId?: string | null;
  now?: Date;
}

export interface ExecuteWorkflowToolResult {
  execution: AgentToolExecutionRow;
  deduplicated: boolean;
  output: Record<string, unknown>;
}

function hashToolPayload(workflow: string, toolName: string, rawArgs: unknown): string {
  return createHash('sha256')
    .update(JSON.stringify({ workflow, toolName, rawArgs }))
    .digest('hex');
}

async function recordDeniedToolExecution(
  db: AzyncDatabase,
  input: ExecuteWorkflowToolInput,
  payloadHash: string,
  reasonCode: 'FORBIDDEN' | 'VALIDATION_FAILED' | 'APPROVAL_REQUIRED',
  message: string,
  now: Date,
): Promise<never> {
  const auditRepo = new PgAuditTrailRepository(db);
  const maskedArgs = redactSensitiveValue(
    input.rawArgs && typeof input.rawArgs === 'object' ? input.rawArgs : { value: input.rawArgs },
  ) as Record<string, unknown>;

  await auditRepo.executeWithMandatoryAudit(
    {
      accountId: input.accountId,
      actorRole: 'worker_runtime',
      action: `agent.tool.${input.toolName}`,
      targetType: 'job_run',
      targetId: input.jobRunId,
      outcome: 'denied',
      reasonCode,
      requestId: input.requestId ?? null,
      traceId: input.traceId ?? null,
      maskedPayload: { workflow: input.workflow, toolName: input.toolName, reasonCode },
      now,
    },
    async (tx) => {
      const [existing] = await tx
        .select()
        .from(agentToolExecutions)
        .where(
          and(
            eq(agentToolExecutions.accountId, input.accountId),
            eq(agentToolExecutions.idempotencyKey, input.idempotencyKey),
          ),
        );
      if (existing) {
        return existing;
      }
      const [inserted] = await tx
        .insert(agentToolExecutions)
        .values({
          id: `tex_${randomUUID()}`,
          jobRunId: input.jobRunId,
          accountId: input.accountId,
          idempotencyKey: input.idempotencyKey,
          workflow: input.workflow,
          toolName: input.toolName,
          payloadHash,
          outcome: 'denied',
          reasonCode,
          approvalVersion: input.expectedApprovalVersion ?? 0,
          consentVersion: input.expectedConsentVersion ?? 1,
          maskedArgs,
          maskedOutput: null,
          createdAt: now,
        })
        .returning();
      return inserted;
    },
  );

  throw new SafeAppError(reasonCode, message, {
    requestId: input.requestId ?? undefined,
    traceId: input.traceId ?? undefined,
  });
}

/**
 * Enforces P08.8 per-workflow tool capability allowlists, forbidden tool blocks,
 * pre-execution ownership/consent/approval rechecks, Zod arg validation,
 * durable `agent_tool_executions` idempotency, and mandatory audit.
 */
export async function executeWorkflowTool(
  input: ExecuteWorkflowToolInput,
): Promise<ExecuteWorkflowToolResult> {
  const now = input.now ?? new Date();
  const manifest = input.manifest ?? DEFAULT_WORKFLOW_TOOL_MANIFESTS[input.workflow];
  const payloadHash = hashToolPayload(input.workflow, input.toolName, input.rawArgs);

  if (!input.idempotencyKey.trim()) {
    throw new SafeAppError('VALIDATION_FAILED', 'idempotencyKey is required for tool execution');
  }

  // 1. Check idempotency early
  const [existing] = await withAccountRls(input.db, input.accountId, (tx) =>
    tx
      .select()
      .from(agentToolExecutions)
      .where(
        and(
          eq(agentToolExecutions.accountId, input.accountId),
          eq(agentToolExecutions.idempotencyKey, input.idempotencyKey),
        ),
      ),
  );
  if (existing) {
    if (existing.payloadHash !== payloadHash) {
      throw new SafeAppError(
        'VERSION_CONFLICT',
        'Tool execution idempotencyKey reused with a different payload',
      );
    }
    if (existing.outcome === 'denied') {
      throw new SafeAppError(
        (existing.reasonCode as 'FORBIDDEN' | 'VALIDATION_FAILED' | 'APPROVAL_REQUIRED') ??
          'FORBIDDEN',
        `Tool execution ${input.toolName} was previously denied`,
      );
    }
    return {
      execution: existing,
      deduplicated: true,
      output: existing.maskedOutput ?? {},
    };
  }

  // 2. Re-verify ownership, non-revoked consent, and approval/consent versions right before execution
  const run = await assertExecutionAuthorized(input.db, {
    jobRunId: input.jobRunId,
    accountId: input.accountId,
    expectedApprovalVersion: input.expectedApprovalVersion,
    expectedConsentVersion: input.expectedConsentVersion,
  });

  // 3. Block permanently forbidden tools
  if (FORBIDDEN_AGENT_TOOL_SET.has(input.toolName)) {
    return recordDeniedToolExecution(
      input.db,
      input,
      payloadHash,
      'FORBIDDEN',
      `Forbidden agent tool "${input.toolName}" is permanently blocked`,
      now,
    );
  }

  // 4. Enforce per-workflow capability manifest
  if (manifest.allowSilentProfileWrite) {
    return recordDeniedToolExecution(
      input.db,
      input,
      payloadHash,
      'FORBIDDEN',
      'Silent profile writes are forbidden',
      now,
    );
  }
  const capabilityRule = manifest.allowedTools.find((t) => t.toolName === input.toolName);
  if (!capabilityRule) {
    return recordDeniedToolExecution(
      input.db,
      input,
      payloadHash,
      'FORBIDDEN',
      `Tool "${input.toolName}" is not allowlisted for workflow "${input.workflow}"`,
      now,
    );
  }

  if (capabilityRule.requiresApproval && run.approvalState !== 'approved') {
    return recordDeniedToolExecution(
      input.db,
      input,
      payloadHash,
      'APPROVAL_REQUIRED',
      `Tool "${input.toolName}" requires explicit human approval`,
      now,
    );
  }

  if (!input.handler) {
    throw new SafeAppError('VALIDATION_FAILED', `No handler registered for tool "${input.toolName}"`);
  }

  // 5. Validate arguments via Zod and scan for untrusted injection
  const parsedArgs = input.handler.argsSchema.safeParse(input.rawArgs);
  if (!parsedArgs.success) {
    return recordDeniedToolExecution(
      input.db,
      input,
      payloadHash,
      'VALIDATION_FAILED',
      `Tool "${input.toolName}" arguments failed schema validation`,
      now,
    );
  }
  assertUntrustedContentSafe(parsedArgs.data, `tool.args.${input.toolName}`);

  // 6. Execute tool and scan output through untrusted injection firewall
  const rawOutput = await input.handler.execute(parsedArgs.data);
  assertUntrustedContentSafe(rawOutput, `tool.output.${input.toolName}`);

  const maskedArgs = redactSensitiveValue(parsedArgs.data) as Record<string, unknown>;
  const maskedOutput = redactSensitiveValue(rawOutput) as Record<string, unknown>;

  const auditRepo = new PgAuditTrailRepository(input.db);
  const { result: execution } = await auditRepo.executeWithMandatoryAudit(
    {
      accountId: input.accountId,
      actorRole: 'worker_runtime',
      action: `agent.tool.${input.toolName}`,
      targetType: 'job_run',
      targetId: input.jobRunId,
      outcome: 'succeeded',
      requestId: input.requestId ?? null,
      traceId: input.traceId ?? null,
      maskedPayload: { workflow: input.workflow, toolName: input.toolName },
      now,
    },
    async (tx) => {
      const [inserted] = await tx
        .insert(agentToolExecutions)
        .values({
          id: `tex_${randomUUID()}`,
          jobRunId: input.jobRunId,
          accountId: input.accountId,
          idempotencyKey: input.idempotencyKey,
          workflow: input.workflow,
          toolName: input.toolName,
          payloadHash,
          outcome: 'succeeded',
          reasonCode: null,
          approvalVersion: run.approvalVersion,
          consentVersion: run.consentVersion,
          maskedArgs,
          maskedOutput,
          createdAt: now,
        })
        .returning();
      if (!inserted) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Failed to persist agent_tool_executions');
      }
      return inserted;
    },
  );

  return {
    execution,
    deduplicated: false,
    output: maskedOutput,
  };
}
