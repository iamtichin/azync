import { injectTraceHeaders } from '@azync/observability';
import { SafeAppError } from '@azync/security';
import { isAbortOrTimeoutError, mapGatewayHttpError } from '../errors.js';
import type { GatewayProtocol } from '../types.js';

export function toNonNegativeIntOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

export function parseToolCallArguments(
  rawJson: string,
  toolName: string,
  options: {
    protocol: GatewayProtocol;
    requestId?: string;
    traceId?: string;
    allowEmpty?: boolean;
  },
): Record<string, unknown> {
  if (options.allowEmpty && rawJson.trim() === '') {
    return {};
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `${options.protocol} tool-call arguments for ${toolName} are malformed JSON`,
      {
        requestId: options.requestId,
        traceId: options.traceId,
      },
    );
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new SafeAppError(
      'VALIDATION_FAILED',
      `${options.protocol} tool-call arguments for ${toolName} must be a JSON object`,
      {
        requestId: options.requestId,
        traceId: options.traceId,
      },
    );
  }
  return parsed as Record<string, unknown>;
}

export function buildGatewayHeaders(
  extraHeaders: Record<string, string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...extraHeaders,
  };
  return injectTraceHeaders(headers);
}

export interface GatewayFetchOptions {
  fetchImpl: typeof fetch;
  url: string;
  headers: Record<string, string>;
  body: string;
  timeoutMs: number;
  protocol: GatewayProtocol;
  requestId?: string;
  traceId?: string;
  parentSignal?: AbortSignal;
}

export interface GatewayStreamFetchResult {
  response: Response;
  signal: AbortSignal;
  isTimedOut: () => boolean;
  cleanup: () => void;
}

async function startGatewayFetch(options: GatewayFetchOptions): Promise<GatewayStreamFetchResult> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, options.timeoutMs);

  const onParentAbort = (): void => {
    controller.abort();
  };
  const cleanup = (): void => {
    clearTimeout(timer);
    options.parentSignal?.removeEventListener('abort', onParentAbort);
  };

  if (options.parentSignal) {
    if (options.parentSignal.aborted) {
      cleanup();
      throw new SafeAppError('PROVIDER_UNAVAILABLE', `${options.protocol} request aborted`, {
        requestId: options.requestId,
        traceId: options.traceId,
        retryable: true,
      });
    }
    options.parentSignal.addEventListener('abort', onParentAbort, { once: true });
  }

  try {
    const response = await options.fetchImpl(options.url, {
      method: 'POST',
      headers: options.headers,
      body: options.body,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw mapGatewayHttpError(response.status, {
        protocol: options.protocol,
        requestId: options.requestId,
        traceId: options.traceId,
      });
    }
    return {
      response,
      signal: controller.signal,
      isTimedOut: () => timedOut,
      cleanup,
    };
  } catch (err) {
    cleanup();
    if (err instanceof SafeAppError) {
      throw err;
    }
    if (timedOut || isAbortOrTimeoutError(err)) {
      throw mapGatewayHttpError(408, {
        protocol: options.protocol,
        requestId: options.requestId,
        traceId: options.traceId,
        isTimeout: true,
      });
    }
    throw new SafeAppError('PROVIDER_UNAVAILABLE', `${options.protocol} network transport error`, {
      requestId: options.requestId,
      traceId: options.traceId,
      retryable: true,
    });
  }
}

export async function executeGatewayFetch(options: GatewayFetchOptions): Promise<Response> {
  const result = await startGatewayFetch(options);
  result.cleanup();
  return result.response;
}

export async function executeGatewayStreamFetch(
  options: GatewayFetchOptions,
): Promise<GatewayStreamFetchResult> {
  return startGatewayFetch(options);
}

export interface ParsedSseEvent {
  event?: string;
  data: string;
}

export interface ParseSseStreamOptions {
  signal?: AbortSignal;
  isTimedOut?: () => boolean;
  protocol?: GatewayProtocol;
  requestId?: string;
  traceId?: string;
}

function buildStreamTimeoutError(opts: ParseSseStreamOptions): SafeAppError {
  return mapGatewayHttpError(408, {
    protocol: opts.protocol,
    requestId: opts.requestId,
    traceId: opts.traceId,
    isTimeout: true,
  });
}

async function readChunkWithSignal(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  opts: ParseSseStreamOptions,
): Promise<ReadableStreamReadResult<Uint8Array>> {
  const { signal } = opts;
  if (signal?.aborted) {
    await reader.cancel().catch(() => undefined);
    if (opts.isTimedOut?.()) {
      throw buildStreamTimeoutError(opts);
    }
    return { done: true, value: undefined };
  }
  if (!signal) {
    return reader.read();
  }

  let onAbort: (() => void) | undefined;
  const abortPromise = new Promise<ReadableStreamReadResult<Uint8Array>>((resolve, reject) => {
    onAbort = () => {
      void reader.cancel().catch(() => undefined);
      if (opts.isTimedOut?.()) {
        reject(buildStreamTimeoutError(opts));
      } else {
        resolve({ done: true, value: undefined });
      }
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });

  try {
    return await Promise.race([reader.read(), abortPromise]);
  } catch (err) {
    if (err instanceof SafeAppError) {
      throw err;
    }
    if (opts.isTimedOut?.()) {
      throw buildStreamTimeoutError(opts);
    }
    if (signal.aborted || isAbortOrTimeoutError(err)) {
      return { done: true, value: undefined };
    }
    throw new SafeAppError(
      'PROVIDER_UNAVAILABLE',
      `${opts.protocol ?? 'gateway'} stream read failed`,
      {
        requestId: opts.requestId,
        traceId: opts.traceId,
        retryable: true,
      },
    );
  } finally {
    if (onAbort) {
      signal.removeEventListener('abort', onAbort);
    }
  }
}

export async function* parseSseStream(
  body: ReadableStream<Uint8Array>,
  signalOrOptions?: AbortSignal | ParseSseStreamOptions,
): AsyncIterable<ParsedSseEvent> {
  const opts: ParseSseStreamOptions =
    signalOrOptions && 'aborted' in signalOrOptions
      ? { signal: signalOrOptions }
      : (signalOrOptions ?? {});
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await readChunkWithSignal(reader, opts);
      if (done) {
        break;
      }
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

      let sepIdx = buffer.indexOf('\n\n');
      while (sepIdx !== -1) {
        const frame = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);
        const parsed = parseSseFrame(frame);
        if (parsed) {
          yield parsed;
        }
        sepIdx = buffer.indexOf('\n\n');
      }
    }

    buffer += decoder.decode().replace(/\r\n/g, '\n');
    const trailing = parseSseFrame(buffer);
    if (trailing) {
      yield trailing;
    }
  } finally {
    reader.releaseLock();
  }
}

function parseSseFrame(frame: string): ParsedSseEvent | null {
  const lines = frame.split('\n');
  let eventName: string | undefined;
  const dataLines: string[] = [];

  for (const line of lines) {
    if (!line || line.startsWith(':')) {
      continue;
    }
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }
  return {
    event: eventName,
    data: dataLines.join('\n'),
  };
}
