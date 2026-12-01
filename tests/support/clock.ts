/**
 * Deterministic injectable clock for tests and synthetic seeding (no arbitrary sleeps).
 */
export class ControlledClock {
  private currentMs: number;

  constructor(initialIsoOrMs: string | number = '2026-12-02T00:00:00.000Z') {
    this.currentMs =
      typeof initialIsoOrMs === 'number' ? initialIsoOrMs : Date.parse(initialIsoOrMs);
    if (Number.isNaN(this.currentMs)) {
      throw new Error(`Invalid initial clock timestamp: ${String(initialIsoOrMs)}`);
    }
  }

  now(): Date {
    return new Date(this.currentMs);
  }

  toIso(): string {
    return this.now().toISOString();
  }

  advanceByMs(ms: number): Date {
    if (!Number.isFinite(ms) || ms < 0) {
      throw new Error(`advanceByMs requires a non-negative finite number, got ${ms}`);
    }
    this.currentMs += ms;
    return this.now();
  }

  setNow(isoOrMs: string | number): Date {
    const next = typeof isoOrMs === 'number' ? isoOrMs : Date.parse(isoOrMs);
    if (Number.isNaN(next)) {
      throw new Error(`Invalid clock timestamp: ${String(isoOrMs)}`);
    }
    this.currentMs = next;
    return this.now();
  }
}
