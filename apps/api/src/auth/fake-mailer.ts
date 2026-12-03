import { redactSensitiveString } from '@azync/security';

export type AuthMailKind = 'verification' | 'reset_password';

export interface CapturedAuthMail {
  kind: AuthMailKind;
  toMasked: string;
  email: string;
  token: string;
  url: string;
  capturedAt: Date;
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) {
    return '***';
  }
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const prefix = local.length <= 2 ? local[0] ?? '*' : local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

/**
 * In-memory synthetic-only mail sink for auth verification and password-reset URLs.
 * Never performs outbound HTTP or SMTP calls.
 */
export class FakeAuthMailer {
  private readonly messages: CapturedAuthMail[] = [];

  record(entry: Omit<CapturedAuthMail, 'toMasked' | 'capturedAt'> & { capturedAt?: Date }): void {
    this.messages.push({
      kind: entry.kind,
      toMasked: maskEmailAddress(entry.email),
      email: entry.email.toLowerCase(),
      token: entry.token,
      url: entry.url,
      capturedAt: entry.capturedAt ?? new Date(),
    });
  }

  list(): ReadonlyArray<{
    kind: AuthMailKind;
    toMasked: string;
    capturedAt: Date;
  }> {
    return this.messages.map((m) => ({
      kind: m.kind,
      toMasked: redactSensitiveString(m.toMasked),
      capturedAt: m.capturedAt,
    }));
  }

  getLatest(kind: AuthMailKind, email?: string): CapturedAuthMail | undefined {
    const normalized = email?.trim().toLowerCase();
    for (let i = this.messages.length - 1; i >= 0; i -= 1) {
      const candidate = this.messages[i]!;
      if (candidate.kind !== kind) {
        continue;
      }
      if (normalized && candidate.email !== normalized) {
        continue;
      }
      return candidate;
    }
    return undefined;
  }

  clear(): void {
    this.messages.length = 0;
  }
}
