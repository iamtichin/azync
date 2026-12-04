import { z } from 'zod';

/**
 * Orchestration task lifecycle states per DOMAIN_API.md.
 */
export const ORCHESTRATION_TASK_STATES = [
  'queued',
  'running',
  'waiting_input',
  'waiting_approval',
  'succeeded',
  'partial',
  'failed',
  'cancelled',
] as const;

export type OrchestrationTaskState = (typeof ORCHESTRATION_TASK_STATES)[number];
export const OrchestrationTaskStateSchema = z.enum(ORCHESTRATION_TASK_STATES);

export const TERMINAL_ORCHESTRATION_STATES: ReadonlySet<OrchestrationTaskState> = new Set([
  'succeeded',
  'partial',
  'failed',
  'cancelled',
]);

export const AGENT_WORKFLOW_TYPES = ['discovery', 'matching', 'cv_kit', 'chat'] as const;
export type AgentWorkflowType = (typeof AGENT_WORKFLOW_TYPES)[number];
export const AgentWorkflowTypeSchema = z.enum(AGENT_WORKFLOW_TYPES);

/**
 * Permanently forbidden agent tools per DOMAIN_API.md and P08.8.
 */
export const FORBIDDEN_AGENT_TOOLS = [
  'external_apply',
  'send_email',
  'arbitrary_shell',
  'arbitrary_sql',
  'hidden_profile_write',
] as const;

export type ForbiddenAgentTool = (typeof FORBIDDEN_AGENT_TOOLS)[number];
export const FORBIDDEN_AGENT_TOOL_SET: ReadonlySet<string> = new Set(FORBIDDEN_AGENT_TOOLS);

export const ToolCapabilityRuleSchema = z
  .object({
    toolName: z.string().min(1).max(64).regex(/^[a-z0-9_]+$/),
    requiresApproval: z.boolean(),
    readOnly: z.boolean(),
    description: z.string().min(1).max(240),
  })
  .strict();

export type ToolCapabilityRule = z.infer<typeof ToolCapabilityRuleSchema>;

export const WorkflowToolManifestSchema = z
  .object({
    workflow: AgentWorkflowTypeSchema,
    manifestVersion: z.literal('1.0'),
    allowedTools: z.array(ToolCapabilityRuleSchema).min(1),
    allowSilentProfileWrite: z.literal(false),
  })
  .strict();

export type WorkflowToolManifest = z.infer<typeof WorkflowToolManifestSchema>;

export const DEFAULT_WORKFLOW_TOOL_MANIFESTS: Record<AgentWorkflowType, WorkflowToolManifest> = {
  discovery: {
    workflow: 'discovery',
    manifestVersion: '1.0',
    allowSilentProfileWrite: false,
    allowedTools: [
      {
        toolName: 'search_permitted_jobs',
        requiresApproval: false,
        readOnly: true,
        description: 'Query permitted synthetic/cached job discovery index via domain port',
      },
      {
        toolName: 'read_job_observation',
        requiresApproval: false,
        readOnly: true,
        description: 'Read normalized job description observation by jobId',
      },
    ],
  },
  matching: {
    workflow: 'matching',
    manifestVersion: '1.0',
    allowSilentProfileWrite: false,
    allowedTools: [
      {
        toolName: 'read_profile_evidence',
        requiresApproval: false,
        readOnly: true,
        description: 'Read minimal authorized profile evidence items for the owning account',
      },
      {
        toolName: 'read_job_observation',
        requiresApproval: false,
        readOnly: true,
        description: 'Read normalized JD requirements for the target jobId',
      },
    ],
  },
  cv_kit: {
    workflow: 'cv_kit',
    manifestVersion: '1.0',
    allowSilentProfileWrite: false,
    allowedTools: [
      {
        toolName: 'read_profile_evidence',
        requiresApproval: false,
        readOnly: true,
        description: 'Read approved profile evidence items',
      },
      {
        toolName: 'emit_adaptive_form',
        requiresApproval: false,
        readOnly: false,
        description: 'Emit a validated dynamic form checkpoint for missing or conflicting facts',
      },
      {
        toolName: 'propose_cv_candidate',
        requiresApproval: true,
        readOnly: false,
        description: 'Propose an evidence-cited CV/kit candidate requiring explicit human save',
      },
    ],
  },
  chat: {
    workflow: 'chat',
    manifestVersion: '1.0',
    allowSilentProfileWrite: false,
    allowedTools: [
      {
        toolName: 'read_profile_evidence',
        requiresApproval: false,
        readOnly: true,
        description: 'Read minimal authorized profile evidence items',
      },
      {
        toolName: 'emit_adaptive_form',
        requiresApproval: false,
        readOnly: false,
        description: 'Emit a validated dynamic form checkpoint for user clarification',
      },
    ],
  },
};
