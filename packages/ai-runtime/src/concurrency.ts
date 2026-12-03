import { SafeAppError } from '@azync/security';

export interface ConcurrencyStats {
  active: number;
  queued: number;
  maxConcurrent: number;
  maxQueue: number;
  completed: number;
  rejected: number;
}

interface Waiter {
  resolve: () => void;
}

/**
 * Bounded concurrency limiter with atomic slot handoff and queue cap (GW11).
 */
export class GatewayConcurrencyLimiter {
  private active = 0;
  private completed = 0;
  private rejected = 0;
  private readonly waiters: Waiter[] = [];

  constructor(
    private readonly maxConcurrent: number,
    private readonly maxQueue: number,
  ) {
    if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
      throw new SafeAppError('VALIDATION_FAILED', 'maxConcurrent must be >= 1');
    }
    if (!Number.isInteger(maxQueue) || maxQueue < 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'maxQueue must be >= 0');
    }
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }

  async *runStream<T>(fn: () => AsyncIterable<T>): AsyncIterable<T> {
    await this.acquire();
    try {
      for await (const item of fn()) {
        yield item;
      }
    } finally {
      this.release();
    }
  }

  getStats(): ConcurrencyStats {
    return {
      active: this.active,
      queued: this.waiters.length,
      maxConcurrent: this.maxConcurrent,
      maxQueue: this.maxQueue,
      completed: this.completed,
      rejected: this.rejected,
    };
  }

  private async acquire(): Promise<void> {
    if (this.active < this.maxConcurrent) {
      this.active += 1;
      return;
    }
    if (this.waiters.length >= this.maxQueue) {
      this.rejected += 1;
      throw new SafeAppError('RATE_LIMITED', 'Gateway concurrency queue capacity exceeded');
    }
    await new Promise<void>((resolve) => {
      this.waiters.push({ resolve });
    });
  }

  private release(): void {
    this.completed += 1;
    const next = this.waiters.shift();
    if (next) {
      // Atomic slot handoff: active count stays unchanged as ownership transfers.
      next.resolve();
      return;
    }
    this.active = Math.max(0, this.active - 1);
  }
}
