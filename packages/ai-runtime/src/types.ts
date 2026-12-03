import type { NormalizedUsage } from '@azync/security';
import type { z } from 'zod';

export type GatewayProtocol = 'anthropic_messages' | 'openai_compatible';

export interface JsonSchemaDefinition {
  type: 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean';
  properties?: Record<string, JsonSchemaDefinition>;
  items?: JsonSchemaDefinition;
  required?: string[];
  enum?: Array<string | number | boolean>;
  additionalProperties?: boolean;
  description?: string;
}

export interface StructuredOutputSpec {
  schemaName: string;
  jsonSchema: JsonSchemaDefinition;
  validator?: z.ZodType<unknown>;
}

export type DynamicFormFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'boolean'
  | 'number';

export interface DynamicFormField {
  fieldId: string;
  type: DynamicFormFieldType;
  label: string;
  required: boolean;
  options?: string[];
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  skippable?: boolean;
}

export interface DynamicFormSchema {
  schemaVersion: string;
  formId: string;
  revision: number;
  title: string;
  fields: DynamicFormField[];
}

export interface GatewayTextBlock {
  type: 'text';
  text: string;
}

export interface GatewayToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface GatewayToolResultBlock {
  type: 'tool_result';
  toolUseId: string;
  content: string;
  isError?: boolean;
}

export type GatewayContentBlock =
  | GatewayTextBlock
  | GatewayToolUseBlock
  | GatewayToolResultBlock;

export interface GatewayMessage {
  role: 'user' | 'assistant' | 'tool';
  content: string | GatewayContentBlock[];
  toolCallId?: string;
  toolName?: string;
}

export interface GatewayToolDefinition {
  name: string;
  description: string;
  inputSchema: JsonSchemaDefinition;
}

export interface GatewayToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface GatewayToolResult {
  toolCallId: string;
  name: string;
  output: unknown;
  isError?: boolean;
}

export interface ProviderCapabilities {
  contextWindowTokens: number;
  maxOutputTokens: number;
  supportsTools: boolean;
  supportsStructuredOutput: boolean;
  supportsStreaming: boolean;
  supportsDynamicForm: boolean;
}

export interface ProviderClaimVsEvidence {
  claimed: ProviderCapabilities;
  observed: Partial<ProviderCapabilities>;
  mismatches: string[];
}

export interface ModelAliasEntry {
  alias: string;
  canonicalModel: string;
  provider: string;
  protocol: GatewayProtocol;
  apiVersion: string;
  pricingVersion: string;
  capabilities: ProviderCapabilities;
  claimVsEvidence: ProviderClaimVsEvidence;
}

export interface GatewayRequest {
  requestId?: string;
  traceId?: string;
  modelAlias: string;
  systemPrompt?: string;
  messages: GatewayMessage[];
  tools?: GatewayToolDefinition[];
  structuredOutput?: StructuredOutputSpec;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
  timeoutMs?: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface GatewayResponse {
  protocol: GatewayProtocol;
  provider: string;
  modelAlias: string;
  canonicalModel: string;
  apiVersion: string;
  text: string;
  toolCalls: GatewayToolCall[];
  structuredOutput?: unknown;
  usage: NormalizedUsage;
  stopReason: string;
  latencyMs: number;
  claimVsEvidence: ProviderClaimVsEvidence;
}

export interface GatewayStreamChunk {
  type: 'text_delta' | 'tool_use' | 'usage' | 'done' | 'error';
  textDelta?: string;
  toolCall?: GatewayToolCall;
  usage?: NormalizedUsage;
  stopReason?: string;
  error?: string;
}

export interface GatewayAdapterOptions {
  baseUrl: string;
  authToken?: string;
  defaultTimeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export interface GatewayAdapter {
  readonly protocol: GatewayProtocol;
  invoke(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): Promise<GatewayResponse>;
  stream(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): AsyncIterable<GatewayStreamChunk>;
}
