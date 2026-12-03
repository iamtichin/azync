import { SafeAppError, normalizeUsageMeasurement } from '@azync/security';
import {
  buildGatewayHeaders,
  executeGatewayFetch,
  executeGatewayStreamFetch,
  parseSseStream,
  parseToolCallArguments,
  toNonNegativeIntOrNull,
} from './shared.js';
import type {
  GatewayAdapter,
  GatewayAdapterOptions,
  GatewayMessage,
  GatewayRequest,
  GatewayResponse,
  GatewayStreamChunk,
  GatewayToolCall,
  ModelAliasEntry,
} from '../types.js';

interface AnthropicContentBlock {
  type: 'text' | 'tool_use' | 'tool_result';
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  tool_use_id?: string;
  content?: string;
  is_error?: boolean;
}

interface AnthropicResponsePayload {
  model?: string;
  stop_reason?: string;
  content?: AnthropicContentBlock[];
  usage?: {
    input_tokens?: unknown;
    output_tokens?: unknown;
  };
}

function mapMessagesToAnthropic(messages: GatewayMessage[]): Array<{
  role: 'user' | 'assistant';
  content: string | AnthropicContentBlock[];
}> {
  return messages.map((msg) => {
    if (msg.role === 'tool') {
      return {
        role: 'user',
        content: [
          {
            type: 'tool_result',
            tool_use_id: msg.toolCallId ?? '',
            content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content),
          },
        ],
      };
    }
    if (typeof msg.content === 'string') {
      return { role: msg.role, content: msg.content };
    }
    return {
      role: msg.role,
      content: msg.content.map((block) => {
        if (block.type === 'text') {
          return { type: 'text', text: block.text };
        }
        if (block.type === 'tool_use') {
          return {
            type: 'tool_use',
            id: block.id,
            name: block.name,
            input: block.input,
          };
        }
        return {
          type: 'tool_result',
          tool_use_id: block.toolUseId,
          content: block.content,
          is_error: block.isError,
        };
      }),
    };
  });
}

export class AnthropicMessagesAdapter implements GatewayAdapter {
  public readonly protocol = 'anthropic_messages' as const;
  private readonly baseUrl: string;
  private readonly authToken?: string;
  private readonly defaultTimeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: GatewayAdapterOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.authToken = options.authToken;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 5_000;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private buildBody(request: GatewayRequest, model: ModelAliasEntry, stream: boolean): string {
    const payload: Record<string, unknown> = {
      model: model.canonicalModel,
      max_tokens: request.maxTokens ?? model.capabilities.maxOutputTokens,
      messages: mapMessagesToAnthropic(request.messages),
      stream,
    };
    if (request.systemPrompt) {
      payload.system = request.systemPrompt;
    }
    if (request.temperature !== undefined) {
      payload.temperature = request.temperature;
    }
    if (request.tools && request.tools.length > 0) {
      payload.tools = request.tools.map((t) => ({
        name: t.name,
        description: t.description,
        input_schema: t.inputSchema,
      }));
    }
    if (request.structuredOutput) {
      payload.output_format = {
        type: 'json_schema',
        schema: request.structuredOutput.jsonSchema,
        name: request.structuredOutput.schemaName,
      };
    }
    return JSON.stringify(payload);
  }

  private buildRequestHeaders(model: ModelAliasEntry): Record<string, string> {
    const headers: Record<string, string> = {
      'anthropic-version': model.apiVersion,
    };
    if (this.authToken) {
      headers['x-api-key'] = this.authToken;
    }
    return buildGatewayHeaders(headers);
  }

  async invoke(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): Promise<GatewayResponse> {
    const startMs = Date.now();
    const response = await executeGatewayFetch({
      fetchImpl: this.fetchImpl,
      url: `${this.baseUrl}/v1/messages`,
      headers: this.buildRequestHeaders(model),
      body: this.buildBody(request, model, false),
      timeoutMs: request.timeoutMs ?? this.defaultTimeoutMs,
      protocol: this.protocol,
      requestId: request.requestId,
      traceId: request.traceId,
      parentSignal: signal,
    });

    const data = (await response.json()) as AnthropicResponsePayload;
    const textParts: string[] = [];
    const toolCalls: GatewayToolCall[] = [];

    for (const block of data.content ?? []) {
      if (block.type === 'text' && typeof block.text === 'string') {
        textParts.push(block.text);
      } else if (block.type === 'tool_use' && block.id && block.name) {
        if (
          block.input !== undefined &&
          (typeof block.input !== 'object' || block.input === null || Array.isArray(block.input))
        ) {
          throw new SafeAppError(
            'VALIDATION_FAILED',
            `${this.protocol} tool-call arguments for ${block.name} must be a JSON object`,
            {
              requestId: request.requestId,
              traceId: request.traceId,
            },
          );
        }
        toolCalls.push({
          id: block.id,
          name: block.name,
          arguments: block.input ?? {},
        });
      }
    }

    const usage = normalizeUsageMeasurement({
      provider: model.provider,
      model: model.canonicalModel,
      pricingVersion: model.pricingVersion,
      inputTokens: toNonNegativeIntOrNull(data.usage?.input_tokens),
      outputTokens: toNonNegativeIntOrNull(data.usage?.output_tokens),
    });

    return {
      protocol: this.protocol,
      provider: model.provider,
      modelAlias: model.alias,
      canonicalModel: data.model ?? model.canonicalModel,
      apiVersion: model.apiVersion,
      text: textParts.join(''),
      toolCalls,
      usage,
      stopReason: data.stop_reason ?? 'end_turn',
      latencyMs: Date.now() - startMs,
      claimVsEvidence: model.claimVsEvidence,
    };
  }

  async *stream(
    request: GatewayRequest,
    model: ModelAliasEntry,
    signal?: AbortSignal,
  ): AsyncIterable<GatewayStreamChunk> {
    const { response, signal: streamSignal, isTimedOut, cleanup } =
      await executeGatewayStreamFetch({
        fetchImpl: this.fetchImpl,
        url: `${this.baseUrl}/v1/messages`,
        headers: this.buildRequestHeaders(model),
        body: this.buildBody(request, model, true),
        timeoutMs: request.timeoutMs ?? this.defaultTimeoutMs,
        protocol: this.protocol,
        requestId: request.requestId,
        traceId: request.traceId,
        parentSignal: signal,
      });

    try {
      if (!response.body) {
        throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Anthropic stream response missing body', {
          retryable: true,
        });
      }

      let inputTokens: number | null = null;
      let outputTokens: number | null = null;
      let stopReason = 'end_turn';
      const pendingToolBuffers = new Map<number, { id: string; name: string; jsonText: string }>();

      for await (const evt of parseSseStream(response.body, {
        signal: streamSignal,
        isTimedOut,
        protocol: this.protocol,
        requestId: request.requestId,
        traceId: request.traceId,
      })) {
        if (evt.event === 'ping') {
          continue;
        }
        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(evt.data) as Record<string, unknown>;
        } catch {
          continue;
        }

        const eventType = evt.event ?? (typeof parsed.type === 'string' ? parsed.type : '');
        if (eventType === 'error') {
          yield { type: 'error', error: 'Anthropic stream returned error event' };
          return;
        }
        if (eventType === 'message_start') {
          const message = parsed.message as { usage?: { input_tokens?: unknown } } | undefined;
          inputTokens = toNonNegativeIntOrNull(message?.usage?.input_tokens);
        } else if (eventType === 'content_block_start') {
          const index = typeof parsed.index === 'number' ? parsed.index : 0;
          const block = parsed.content_block as
            | { type?: string; id?: string; name?: string; input?: Record<string, unknown> }
            | undefined;
          if (block?.type === 'tool_use' && block.id && block.name) {
            pendingToolBuffers.set(index, {
              id: block.id,
              name: block.name,
              jsonText: '',
            });
          }
        } else if (eventType === 'content_block_delta') {
          const index = typeof parsed.index === 'number' ? parsed.index : 0;
          const delta = parsed.delta as
            | { type?: string; text?: string; partial_json?: string }
            | undefined;
          if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
            yield { type: 'text_delta', textDelta: delta.text };
          } else if (delta?.type === 'input_json_delta' && typeof delta.partial_json === 'string') {
            const buf = pendingToolBuffers.get(index);
            if (buf) {
              buf.jsonText += delta.partial_json;
            }
          }
        } else if (eventType === 'content_block_stop') {
          const index = typeof parsed.index === 'number' ? parsed.index : 0;
          const buf = pendingToolBuffers.get(index);
          if (buf) {
            pendingToolBuffers.delete(index);
            const args = parseToolCallArguments(buf.jsonText, buf.name, {
              protocol: this.protocol,
              requestId: request.requestId,
              traceId: request.traceId,
              allowEmpty: true,
            });
            yield {
              type: 'tool_use',
              toolCall: { id: buf.id, name: buf.name, arguments: args },
            };
          }
        } else if (eventType === 'message_delta') {
          const delta = parsed.delta as { stop_reason?: string } | undefined;
          if (delta?.stop_reason) {
            stopReason = delta.stop_reason;
          }
          const usageObj = parsed.usage as { output_tokens?: unknown } | undefined;
          const out = toNonNegativeIntOrNull(usageObj?.output_tokens);
          if (out !== null) {
            outputTokens = out;
          }
        } else if (eventType === 'message_stop') {
          const usage = normalizeUsageMeasurement({
            provider: model.provider,
            model: model.canonicalModel,
            pricingVersion: model.pricingVersion,
            inputTokens,
            outputTokens,
          });
          yield { type: 'usage', usage };
          yield { type: 'done', stopReason };
          return;
        }
      }
    } finally {
      cleanup();
    }
  }
}
