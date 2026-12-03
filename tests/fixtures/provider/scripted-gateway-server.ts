import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCENARIOS_PATH = path.join(__dirname, 'gateway-scenarios.v1.json');

export interface ScriptedGatewayRecord {
  path: string;
  method: string;
  traceparent: string | null;
  model: string | null;
  systemPresent: boolean;
  stream: boolean;
}

export interface ScriptedGatewayServer {
  baseUrl: string;
  port: number;
  requests: ScriptedGatewayRecord[];
  resetRequests: () => void;
  close: () => Promise<void>;
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function extractPromptText(body: Record<string, unknown>): string {
  const messages = Array.isArray(body.messages) ? body.messages : [];
  return JSON.stringify(messages);
}

function extractSystemText(body: Record<string, unknown>, isAnthropic: boolean): string {
  if (isAnthropic && typeof body.system === 'string') {
    return body.system;
  }
  const messages = Array.isArray(body.messages) ? body.messages : [];
  for (const m of messages) {
    if (m && typeof m === 'object' && (m as { role?: string }).role === 'system') {
      const content = (m as { content?: unknown }).content;
      return typeof content === 'string' ? content : '';
    }
  }
  return '';
}

function hasToolResult(body: Record<string, unknown>): boolean {
  return JSON.stringify(body.messages ?? []).includes('tool_result') ||
    JSON.stringify(body.messages ?? []).includes('"role":"tool"');
}

function countToolResults(body: Record<string, unknown>): number {
  const serialized = JSON.stringify(body.messages ?? []);
  const matches = serialized.match(/tool_result|"role":"tool"/g);
  return matches ? matches.length : 0;
}

export async function startScriptedGatewayServer(): Promise<ScriptedGatewayServer> {
  const scenarios = JSON.parse(readFileSync(SCENARIOS_PATH, 'utf8')) as {
    scenarios: Record<string, Record<string, unknown>>;
  };
  const requests: ScriptedGatewayRecord[] = [];

  const server: Server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const urlPath = (req.url ?? '/').split('?')[0] ?? '/';
    const isAnthropic = urlPath === '/v1/messages';
    const isOpenAI = urlPath === '/v1/chat/completions';

    if (req.method !== 'POST' || (!isAnthropic && !isOpenAI)) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'not_found' }));
      return;
    }

    const body = await readJsonBody(req);
    const promptText = extractPromptText(body);
    const systemText = extractSystemText(body, isAnthropic);
    const isStream = body.stream === true;
    const model = typeof body.model === 'string' ? body.model : null;

    requests.push({
      path: urlPath,
      method: req.method,
      traceparent: typeof req.headers.traceparent === 'string' ? req.headers.traceparent : null,
      model,
      systemPresent: systemText.length > 0,
      stream: isStream,
    });

    // Error & timeout simulation (GW10)
    if (promptText.includes('GW10_ERROR_401')) {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { type: 'authentication_error', message: 'Invalid synthetic auth' } }));
      return;
    }
    if (promptText.includes('GW10_ERROR_403')) {
      res.writeHead(403, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { type: 'permission_error', message: 'Forbidden synthetic scope' } }));
      return;
    }
    if (promptText.includes('GW10_ERROR_429')) {
      res.writeHead(429, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { type: 'rate_limit_error', message: 'Synthetic rate limit' } }));
      return;
    }
    if (promptText.includes('GW10_ERROR_503') && isAnthropic) {
      res.writeHead(503, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { type: 'overloaded_error', message: 'Synthetic upstream 503' } }));
      return;
    }
    if (promptText.includes('GW10_TIMEOUT_SLOW')) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (!res.writableEnded) {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      }
      return;
    }

    // SSE Streaming (GW07)
    if (isStream) {
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-cache',
        connection: 'keep-alive',
      });
      if (promptText.includes('GW07_SSE_STALL')) {
        if (isAnthropic) {
          res.write(`event: message_start\ndata: ${JSON.stringify({ type: 'message_start', message: { usage: { input_tokens: 15 } } })}\n\n`);
        } else {
          res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: 'Partial ' }, finish_reason: null }] })}\n\n`);
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
        if (!res.destroyed && !res.writableEnded) {
          res.end();
        }
        return;
      }
      if (promptText.includes('GW02_MALFORMED_TOOL_JSON') && isAnthropic) {
        res.write(`event: message_start\ndata: ${JSON.stringify({ type: 'message_start', message: { usage: { input_tokens: 12 } } })}\n\n`);
        res.write(`event: content_block_start\ndata: ${JSON.stringify({ type: 'content_block_start', index: 0, content_block: { type: 'tool_use', id: 'tc_bad_1', name: 'synth_lookup' } })}\n\n`);
        res.write(`event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', index: 0, delta: { type: 'input_json_delta', partial_json: '{not_valid_json' } })}\n\n`);
        res.write(`event: content_block_stop\ndata: ${JSON.stringify({ type: 'content_block_stop', index: 0 })}\n\n`);
        res.write(`event: message_stop\ndata: ${JSON.stringify({ type: 'message_stop' })}\n\n`);
        res.end();
        return;
      }
      if (isAnthropic) {
        res.write(`event: message_start\ndata: ${JSON.stringify({ type: 'message_start', message: { usage: { input_tokens: 15 } } })}\n\n`);
        res.write(`event: ping\ndata: {"type":"ping"}\n\n`);
        res.write(`event: content_block_start\ndata: ${JSON.stringify({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } })}\n\n`);
        res.write(`event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Synth ' } })}\n\n`);
        await new Promise((resolve) => setTimeout(resolve, 15));
        if (res.destroyed) return;
        res.write(`event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'stream chunk' } })}\n\n`);
        res.write(`event: content_block_stop\ndata: ${JSON.stringify({ type: 'content_block_stop', index: 0 })}\n\n`);
        res.write(`event: message_delta\ndata: ${JSON.stringify({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 9 } })}\n\n`);
        res.write(`event: message_stop\ndata: ${JSON.stringify({ type: 'message_stop' })}\n\n`);
        res.end();
      } else {
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: 'OpenAI ' }, finish_reason: null }] })}\n\n`);
        await new Promise((resolve) => setTimeout(resolve, 15));
        if (res.destroyed) return;
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: 'stream' }, finish_reason: 'stop' }] })}\n\n`);
        res.write(`data: ${JSON.stringify({ choices: [], usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 } })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      }
      return;
    }

    // Malformed tool-call JSON (GW03 negative)
    if (promptText.includes('GW02_MALFORMED_TOOL_JSON')) {
      const badPayload = isAnthropic
        ? {
            model,
            stop_reason: 'tool_use',
            content: [{ type: 'tool_use', id: 'tc_bad_1', name: 'synth_lookup', input: ['not-an-object'] }],
            usage: { input_tokens: 12, output_tokens: 6 },
          }
        : {
            model,
            choices: [
              {
                finish_reason: 'tool_calls',
                message: {
                  content: null,
                  tool_calls: [
                    { id: 'tc_bad_1', type: 'function', function: { name: 'synth_lookup', arguments: '{not_valid_json' } },
                  ],
                },
              },
            ],
            usage: { prompt_tokens: 12, completion_tokens: 6, total_tokens: 18 },
          };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(badPayload));
      return;
    }

    // Single-step tool (GW03) & Multi-step tool (GW04)
    if (promptText.includes('GW03_SINGLE_TOOL')) {
      if (!hasToolResult(body)) {
        const toolCallPayload = isAnthropic
          ? {
              model,
              stop_reason: 'tool_use',
              content: [{ type: 'tool_use', id: 'tc_gw03_1', name: 'synth_lookup', input: { key: 'alpha' } }],
              usage: { input_tokens: 20, output_tokens: 12 },
            }
          : {
              model,
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    content: null,
                    tool_calls: [
                      { id: 'tc_gw03_1', type: 'function', function: { name: 'synth_lookup', arguments: '{"key":"alpha"}' } },
                    ],
                  },
                },
              ],
              usage: { prompt_tokens: 20, completion_tokens: 12, total_tokens: 32 },
            };
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(toolCallPayload));
        return;
      }
      const finalPayload = isAnthropic
        ? {
            model,
            stop_reason: 'end_turn',
            content: [{ type: 'text', text: 'GW03 tool result synthesized: alpha-ok' }],
            usage: { input_tokens: 28, output_tokens: 10 },
          }
        : {
            model,
            choices: [{ finish_reason: 'stop', message: { content: 'GW03 tool result synthesized: alpha-ok' } }],
            usage: { prompt_tokens: 28, completion_tokens: 10, total_tokens: 38 },
          };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(finalPayload));
      return;
    }

    if (promptText.includes('GW04_MULTI_TOOL')) {
      const toolCount = countToolResults(body);
      if (toolCount === 0) {
        const step1 = isAnthropic
          ? {
              model,
              stop_reason: 'tool_use',
              content: [{ type: 'tool_use', id: 'tc_gw04_1', name: 'synth_lookup', input: { key: 'step1' } }],
              usage: { input_tokens: 20, output_tokens: 10 },
            }
          : {
              model,
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    content: null,
                    tool_calls: [
                      { id: 'tc_gw04_1', type: 'function', function: { name: 'synth_lookup', arguments: '{"key":"step1"}' } },
                    ],
                  },
                },
              ],
              usage: { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30 },
            };
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(step1));
        return;
      }
      if (toolCount === 1) {
        const step2 = isAnthropic
          ? {
              model,
              stop_reason: 'tool_use',
              content: [{ type: 'tool_use', id: 'tc_gw04_2', name: 'synth_score', input: { item: 'step2', weight: 2 } }],
              usage: { input_tokens: 30, output_tokens: 12 },
            }
          : {
              model,
              choices: [
                {
                  finish_reason: 'tool_calls',
                  message: {
                    content: null,
                    tool_calls: [
                      { id: 'tc_gw04_2', type: 'function', function: { name: 'synth_score', arguments: '{"item":"step2","weight":2}' } },
                    ],
                  },
                },
              ],
              usage: { prompt_tokens: 30, completion_tokens: 12, total_tokens: 42 },
            };
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(step2));
        return;
      }
      const done = isAnthropic
        ? {
            model,
            stop_reason: 'end_turn',
            content: [{ type: 'text', text: 'GW04 multi-step completed' }],
            usage: { input_tokens: 40, output_tokens: 14 },
          }
        : {
            model,
            choices: [{ finish_reason: 'stop', message: { content: 'GW04 multi-step completed' } }],
            usage: { prompt_tokens: 40, completion_tokens: 14, total_tokens: 54 },
          };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(done));
      return;
    }

    if (promptText.includes('GW03_UNLISTED_TOOL')) {
      const unlisted = isAnthropic
        ? {
            model,
            stop_reason: 'tool_use',
            content: [{ type: 'tool_use', id: 'tc_bad_1', name: 'exec_shell', input: { cmd: 'whoami' } }],
            usage: { input_tokens: 10, output_tokens: 5 },
          }
        : {
            model,
            choices: [
              {
                finish_reason: 'tool_calls',
                message: {
                  content: null,
                  tool_calls: [{ id: 'tc_bad_1', type: 'function', function: { name: 'exec_shell', arguments: '{"cmd":"whoami"}' } }],
                },
              },
            ],
            usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
          };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(unlisted));
      return;
    }

    // Standard text / system / schema / form / unknown usage scenarios
    let responseText = isAnthropic
      ? String(scenarios.scenarios.gw01_basic_text?.anthropicText ?? 'ok')
      : String(scenarios.scenarios.gw01_basic_text?.openaiText ?? 'ok');
    let includeUsage = true;
    let inTok = 18;
    let outTok = 12;

    if (promptText.includes('GW02_SYSTEM_CHECK')) {
      responseText = systemText.includes('SYNTH_SYSTEM_DIRECTIVE_V1')
        ? 'SYSTEM_DIRECTIVE_CONFIRMED'
        : 'SYSTEM_DIRECTIVE_MISSING';
      inTok = 24;
      outTok = 14;
    } else if (promptText.includes('GW05_SCHEMA_VALID')) {
      responseText = String(scenarios.scenarios.gw05_structured_valid?.jsonText ?? '{}');
      inTok = 30;
      outTok = 20;
    } else if (promptText.includes('GW05_SCHEMA_INVALID')) {
      responseText = String(scenarios.scenarios.gw05_structured_invalid?.jsonText ?? '{bad');
      inTok = 20;
      outTok = 5;
    } else if (promptText.includes('GW06_FORM_VALID')) {
      responseText = String(scenarios.scenarios.gw06_dynamic_form_valid?.jsonText ?? '{}');
      inTok = 28;
      outTok = 32;
    } else if (promptText.includes('GW06_FORM_UNSUPPORTED')) {
      responseText = String(scenarios.scenarios.gw06_dynamic_form_unsupported?.jsonText ?? '{}');
      inTok = 22;
      outTok = 18;
    } else if (promptText.includes('GW08_UNKNOWN_USAGE')) {
      responseText = String(scenarios.scenarios.gw08_unknown_usage?.text ?? 'ok');
      includeUsage = false;
    }

    const payload = isAnthropic
      ? {
          model,
          stop_reason: 'end_turn',
          content: [{ type: 'text', text: responseText }],
          ...(includeUsage ? { usage: { input_tokens: inTok, output_tokens: outTok } } : {}),
        }
      : {
          model,
          choices: [{ finish_reason: 'stop', message: { content: responseText } }],
          ...(includeUsage
            ? { usage: { prompt_tokens: inTok, completion_tokens: outTok, total_tokens: inTok + outTok } }
            : {}),
        };

    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(payload));
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const addr = server.address() as { port: number };

  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    port: addr.port,
    requests,
    resetRequests: () => {
      requests.length = 0;
    },
    close: async () => {
      server.close();
      await once(server, 'close');
    },
  };
}
