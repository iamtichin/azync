import { pino, type Logger as PinoLogger } from 'pino';
import {
  SafeAppError,
  allowlistObject,
  redactSensitiveString,
  redactSensitiveValue,
  type AppErrorCode,
} from '@azync/security';

export const ALLOWED_LOG_FIELDS = [
  'service',
  'event',
  'requestId',
  'traceId',
  'spanId',
  'taskId',
  'runId',
  'accountIdMasked',
  'errorCode',
  'statusCode',
  'durationMs',
  'outcome',
  'meta',
] as const;

export interface SafeLogFields {
  requestId?: string;
  traceId?: string;
  spanId?: string;
  taskId?: string;
  runId?: string;
  accountIdMasked?: string;
  errorCode?: AppErrorCode | string;
  statusCode?: number;
  durationMs?: number;
  outcome?: string;
  meta?: Record<string, unknown>;
}

export interface LogSink {
  write(chunk: string): void;
}

export interface LogBufferStats {
  written: number;
  buffered: number;
  dropped: number;
  sinkFailures: number;
  maxBufferedEntries: number;
}

export interface SafeErrorSummary {
  name: string;
  message: string;
  errorCode?: AppErrorCode;
  statusCode?: number;
}

export function serializeSafeError(err: unknown): SafeErrorSummary {
  if (err instanceof SafeAppError) {
    return {
      name: err.name,
      errorCode: err.code,
      statusCode: err.statusCode,
      message: redactSensitiveString(err.message),
    };
  }
  if (err instanceof Error) {
    return {
      name: err.name,
      message: redactSensitiveString(err.message),
    };
  }
  return {
    name: 'UnknownError',
    message: redactSensitiveString(String(err)),
  };
}

export class BoundedLogSink implements LogSink {
  private readonly buffer: string[] = [];
  private written = 0;
  private dropped = 0;
  private sinkFailures = 0;

  constructor(
    private readonly targetSink: LogSink,
    private readonly maxBufferedEntries: number,
  ) {}

  write(chunk: string): void {
    const safeChunk = redactSensitiveString(chunk);
    try {
      while (this.buffer.length > 0) {
        const next = this.buffer[0]!;
        this.targetSink.write(next);
        this.buffer.shift();
        this.written += 1;
      }
      this.targetSink.write(safeChunk);
      this.written += 1;
    } catch {
      this.sinkFailures += 1;
      if (this.buffer.length >= this.maxBufferedEntries) {
        this.dropped += 1;
      } else {
        this.buffer.push(safeChunk);
      }
    }
  }

  flush(): void {
    try {
      while (this.buffer.length > 0) {
        const next = this.buffer[0]!;
        this.targetSink.write(next);
        this.buffer.shift();
        this.written += 1;
      }
    } catch {
      this.sinkFailures += 1;
    }
  }

  getStats(): LogBufferStats {
    return {
      written: this.written,
      buffered: this.buffer.length,
      dropped: this.dropped,
      sinkFailures: this.sinkFailures,
      maxBufferedEntries: this.maxBufferedEntries,
    };
  }
}

export interface SafeLoggerOptions {
  service: string;
  level?: string;
  maxBufferedEntries?: number;
  sink?: LogSink;
}

export interface SafeLogger {
  info(event: string, fields?: SafeLogFields): void;
  warn(event: string, fields?: SafeLogFields): void;
  error(event: string, fields?: SafeLogFields, err?: unknown): void;
  getStats(): LogBufferStats;
  flush(): void;
}

export function createSafeLogger(options: SafeLoggerOptions): SafeLogger {
  const maxBufferedEntries = Math.max(1, options.maxBufferedEntries ?? 64);
  const targetSink: LogSink = options.sink ?? {
    write(chunk: string) {
      process.stdout.write(chunk);
    },
  };
  const boundedSink = new BoundedLogSink(targetSink, maxBufferedEntries);

  const pinoInstance: PinoLogger = pino(
    {
      level: options.level ?? 'info',
      base: undefined,
      redact: {
        paths: [
          'password',
          '*.password',
          'token',
          '*.token',
          'secret',
          '*.secret',
          'authorization',
          '*.authorization',
          'cookie',
          '*.cookie',
          'email',
          '*.email',
          'rawCv',
          '*.rawCv',
        ],
        censor: '[REDACTED]',
      },
      serializers: {
        err: serializeSafeError,
      },
    },
    boundedSink,
  );

  function buildRecord(event: string, fields?: SafeLogFields, err?: unknown): Record<string, unknown> {
    const filtered = allowlistObject(fields ?? {}, ALLOWED_LOG_FIELDS);
    const sanitized = redactSensitiveValue({
      ...filtered,
      service: options.service,
      event: redactSensitiveString(event),
    }) as Record<string, unknown>;
    if (err !== undefined) {
      sanitized.err = serializeSafeError(err);
    }
    return sanitized;
  }

  return {
    info(event: string, fields?: SafeLogFields): void {
      pinoInstance.info(buildRecord(event, fields));
    },
    warn(event: string, fields?: SafeLogFields): void {
      pinoInstance.warn(buildRecord(event, fields));
    },
    error(event: string, fields?: SafeLogFields, err?: unknown): void {
      pinoInstance.error(buildRecord(event, fields, err));
    },
    getStats(): LogBufferStats {
      return boundedSink.getStats();
    },
    flush(): void {
      boundedSink.flush();
    },
  };
}
