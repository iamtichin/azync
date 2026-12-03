import { SafeAppError } from '@azync/security';

/**
 * Deterministic bounded concurrency semaphore for worker execution (Q08).
 */
export class BoundedConcurrencyPool {
  private activeCount = 0;
  private maxObserved = 0;
  private completedCount = 0;
  private readonly waiters: Array<() => void> = [];

  constructor(public readonly maxConcurrency: number) {
    if (!Number.isInteger(maxConcurrency) || maxConcurrency <= 0) {
      throw new SafeAppError('VALIDATION_FAILED', 'maxConcurrency must be a positive integer');
    }
  }

  private async acquire(): Promise<void> {
    if (this.activeCount < this.maxConcurrency) {
      this.activeCount += 1;
      if (this.activeCount > this.maxObserved) {
        this.maxObserved = this.activeCount;
      }
      return;
    }
    await new Promise<void>((resolve) => {
      this.waiters.push(resolve);
    });
  }

  private release(): void {
    this.completedCount += 1;
    const next = this.waiters.shift();
    if (next) {
      // Transfer the active slot atomically so a newcomer cannot steal it before the waiter resumes.
      next();
      return;
    }
    this.activeCount -= 1;
  }

  async run<T>(task: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await task();
    } finally {
      this.release();
    }
  }

  getStats(): {
    maxConcurrency: number;
    activeCount: number;
    maxObservedConcurrency: number;
    queuedCount: number;
    completedCount: number;
  } {
    return {
      maxConcurrency: this.maxConcurrency,
      activeCount: this.activeCount,
      maxObservedConcurrency: this.maxObserved,
      queuedCount: this.waiters.length,
      completedCount: this.completedCount,
    };
  }
}
