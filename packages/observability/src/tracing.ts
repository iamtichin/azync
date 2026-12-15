import {
  INVALID_SPAN_CONTEXT,
  SpanStatusCode,
  TraceFlags,
  context,
  trace,
  type Context,
  type Span,
  type TextMapGetter,
  type TextMapSetter,
  type Tracer,
} from '@opentelemetry/api';
import { ExportResultCode, W3CTraceContextPropagator } from '@opentelemetry/core';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import {
  InMemorySpanExporter,
  TracerProvider,
  type ReadableSpan,
  type SpanExporter,
  type SpanProcessor,
} from '@opentelemetry/sdk-trace';

export { InMemorySpanExporter };
import { redactSensitiveString, redactSensitiveValue } from '@azync/security';

export interface TelemetryStats {
  enqueued: number;
  exported: number;
  dropped: number;
  exportFailures: number;
  queued: number;
  maxQueueSize: number;
}

const headerGetter: TextMapGetter<Record<string, string | string[] | undefined>> = {
  keys(carrier) {
    return Object.keys(carrier);
  },
  get(carrier, key) {
    const direct = carrier[key] ?? carrier[key.toLowerCase()];
    return Array.isArray(direct) ? direct[0] : direct;
  },
};

const headerSetter: TextMapSetter<Record<string, string>> = {
  set(carrier, key, value) {
    carrier[key] = value;
  },
};

const defaultPropagator = new W3CTraceContextPropagator();

export function extractTraceContext(
  headers: Record<string, string | string[] | undefined>,
  parentContext: Context = context.active(),
): Context {
  return defaultPropagator.extract(parentContext, headers, headerGetter);
}

export function injectTraceHeaders(
  headers: Record<string, string> = {},
  ctx: Context = context.active(),
): Record<string, string> {
  defaultPropagator.inject(ctx, headers, headerSetter);
  return headers;
}

function sanitizeSpanAttributes(span: ReadableSpan): void {
  const attrs = span.attributes as Record<string, unknown>;
  for (const [key, val] of Object.entries(attrs)) {
    const redacted = redactSensitiveValue({ [key]: val }) as Record<string, unknown>;
    const sanitizedVal = redacted[key];
    if (
      typeof sanitizedVal === 'string' ||
      typeof sanitizedVal === 'number' ||
      typeof sanitizedVal === 'boolean'
    ) {
      attrs[key] = sanitizedVal;
    } else {
      attrs[key] = redactSensitiveString(String(sanitizedVal));
    }
  }
}

export class BoundedSanitizingSpanProcessor implements SpanProcessor {
  private readonly queue: ReadableSpan[] = [];
  private enqueued = 0;
  private exported = 0;
  private dropped = 0;
  private exportFailures = 0;
  private isShutdown = false;
  private drainTimer: ReturnType<typeof setTimeout> | undefined;
  private flushPromise: Promise<void> | null = null;

  constructor(
    private readonly exporter: SpanExporter,
    private readonly maxQueueSize: number,
    private readonly maxExportBatchSize: number,
    private readonly exportTimeoutMillis: number,
    private readonly scheduledDelayMillis = 250,
  ) {}

  onStart(): void {
    // No-op on start; attributes are sanitized on end before queueing.
  }

  onEnd(span: ReadableSpan): void {
    if (this.isShutdown) {
      this.dropped += 1;
      return;
    }
    sanitizeSpanAttributes(span);
    if (this.queue.length >= this.maxQueueSize) {
      this.dropped += 1;
      return;
    }
    this.queue.push(span);
    this.enqueued += 1;
    if (this.scheduledDelayMillis > 0 && !this.drainTimer) {
      this.drainTimer = setTimeout(() => {
        this.drainTimer = undefined;
        void this.forceFlush();
      }, this.scheduledDelayMillis);
      this.drainTimer.unref?.();
    }
  }

  async forceFlush(): Promise<void> {
    if (this.drainTimer) {
      clearTimeout(this.drainTimer);
      this.drainTimer = undefined;
    }
    if (this.flushPromise) {
      await this.flushPromise;
      if (this.queue.length === 0) return;
    }
    const run = (async () => {
      while (this.queue.length > 0) {
        const batch = this.queue.splice(0, this.maxExportBatchSize);
        await this.exportBatchSafely(batch);
      }
    })();
    this.flushPromise = run;
    try {
      await run;
    } finally {
      if (this.flushPromise === run) {
        this.flushPromise = null;
      }
    }
  }

  async shutdown(): Promise<void> {
    if (this.drainTimer) {
      clearTimeout(this.drainTimer);
      this.drainTimer = undefined;
    }
    this.isShutdown = true;
    await this.forceFlush();
    try {
      await this.exporter.shutdown();
    } catch {
      this.exportFailures += 1;
    }
  }

  getStats(): TelemetryStats {
    return {
      enqueued: this.enqueued,
      exported: this.exported,
      dropped: this.dropped,
      exportFailures: this.exportFailures,
      queued: this.queue.length,
      maxQueueSize: this.maxQueueSize,
    };
  }

  private exportBatchSafely(batch: ReadableSpan[]): Promise<void> {
    if (batch.length === 0) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.exportFailures += 1;
          resolve();
        }
      }, this.exportTimeoutMillis);

      try {
        this.exporter.export(batch, (result) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (result.code === ExportResultCode.SUCCESS) {
            this.exported += batch.length;
          } else {
            this.exportFailures += 1;
          }
          resolve();
        });
      } catch {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          this.exportFailures += 1;
          resolve();
        }
      }
    });
  }
}

export interface TelemetryRuntimeOptions {
  serviceName: string;
  otlpEndpoint?: string;
  exporter?: SpanExporter;
  maxQueueSize?: number;
  maxExportBatchSize?: number;
  exportTimeoutMillis?: number;
  scheduledDelayMillis?: number;
  sampleRate?: number;
}

export interface TelemetryRuntime {
  tracer: Tracer;
  withTraceSpan<T>(
    name: string,
    fn: (span: Span, ctx: Context) => Promise<T> | T,
    options?: { parentContext?: Context; attributes?: Record<string, string | number | boolean> },
  ): Promise<T>;
  extractTraceContext(headers: Record<string, string | string[] | undefined>): Context;
  injectTraceHeaders(headers?: Record<string, string>, ctx?: Context): Record<string, string>;
  getStats(): TelemetryStats;
  forceFlush(): Promise<void>;
  shutdown(): Promise<void>;
}

export function createTelemetryRuntime(options: TelemetryRuntimeOptions): TelemetryRuntime {
  const sampleRate = options.sampleRate ?? 1;
  if (!Number.isFinite(sampleRate) || sampleRate < 0 || sampleRate > 1) {
    throw new Error(`Telemetry sampleRate must be a finite number between 0 and 1 (got ${sampleRate})`);
  }
  const scheduledDelayMillis = options.scheduledDelayMillis ?? 250;
  if (!Number.isFinite(scheduledDelayMillis) || scheduledDelayMillis < 0) {
    throw new Error(
      `Telemetry scheduledDelayMillis must be a non-negative finite number (got ${scheduledDelayMillis})`,
    );
  }

  const exporter: SpanExporter =
    options.exporter ??
    new OTLPTraceExporter({
      url: options.otlpEndpoint ?? 'http://127.0.0.1:4318/v1/traces',
      timeoutMillis: options.exportTimeoutMillis ?? 1000,
    });

  const processor = new BoundedSanitizingSpanProcessor(
    exporter,
    Math.max(1, options.maxQueueSize ?? 64),
    Math.max(1, options.maxExportBatchSize ?? 16),
    Math.max(50, options.exportTimeoutMillis ?? 1000),
    scheduledDelayMillis,
  );

  const provider = new TracerProvider({
    resource: resourceFromAttributes({
      'service.name': options.serviceName,
    }),
    spanProcessors: [processor],
  });

  const tracer = provider.getTracer(options.serviceName);

  return {
    tracer,
    async withTraceSpan<T>(
      name: string,
      fn: (span: Span, ctx: Context) => Promise<T> | T,
      spanOpts: {
        parentContext?: Context;
        attributes?: Record<string, string | number | boolean>;
      } = {},
    ): Promise<T> {
      const parentCtx = spanOpts.parentContext ?? context.active();
      if (sampleRate < 1) {
        const parentSpanContext = trace.getSpanContext(parentCtx);
        const parentSampled = Boolean(
          parentSpanContext &&
            (parentSpanContext.traceFlags & TraceFlags.SAMPLED) === TraceFlags.SAMPLED,
        );
        const shouldSample = parentSampled || (sampleRate > 0 && Math.random() < sampleRate);
        if (!shouldSample) {
          const noopSpan = trace.wrapSpanContext(INVALID_SPAN_CONTEXT);
          const noopCtx = trace.setSpan(parentCtx, noopSpan);
          return await context.with(noopCtx, () => fn(noopSpan, noopCtx));
        }
      }

      const span = tracer.startSpan(
        name,
        spanOpts.attributes ? { attributes: spanOpts.attributes } : undefined,
        parentCtx,
      );
      const activeCtx = trace.setSpan(parentCtx, span);
      try {
        return await context.with(activeCtx, () => fn(span, activeCtx));
      } catch (err) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: err instanceof Error ? redactSensitiveString(err.message) : 'Error',
        });
        throw err;
      } finally {
        span.end();
      }
    },
    extractTraceContext(headers: Record<string, string | string[] | undefined>): Context {
      return extractTraceContext(headers, context.active());
    },
    injectTraceHeaders(
      headers: Record<string, string> = {},
      ctx: Context = context.active(),
    ): Record<string, string> {
      return injectTraceHeaders(headers, ctx);
    },
    getStats(): TelemetryStats {
      return processor.getStats();
    },
    forceFlush(): Promise<void> {
      return processor.forceFlush();
    },
    shutdown(): Promise<void> {
      return provider.shutdown();
    },
  };
}
