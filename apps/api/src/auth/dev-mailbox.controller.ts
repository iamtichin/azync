import { Controller, Get, Inject, Optional, Query } from '@nestjs/common';
import { z } from 'zod';
import { SafeAppError } from '@azync/security';
import { FakeAuthMailer } from './fake-mailer.js';

export const FAKE_AUTH_MAILER = Symbol('AZYNC_FAKE_AUTH_MAILER');

const DevMailboxQuerySchema = z
  .object({
    email: z.string().trim().email(),
    kind: z.enum(['verification', 'reset_password']),
  })
  .strict();

@Controller('api/dev')
export class DevSyntheticMailboxController {
  constructor(
    @Optional() @Inject(FAKE_AUTH_MAILER) private readonly mailer?: FakeAuthMailer,
  ) {}

  @Get('synthetic-auth-outbox')
  getSyntheticAuthOutbox(@Query() query: Record<string, unknown>) {
    if (process.env.AZYNC_DEV_AUTH_MAILBOX !== 'true' || process.env.NODE_ENV === 'production') {
      throw new SafeAppError('NOT_FOUND', 'Resource not found');
    }

    const parsed = DevMailboxQuerySchema.safeParse(query);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid synthetic outbox query parameters');
    }

    const captured = this.mailer?.getLatest(parsed.data.kind, parsed.data.email);
    if (!captured) {
      throw new SafeAppError('NOT_FOUND', 'Resource not found');
    }

    return {
      kind: captured.kind,
      token: captured.token,
      createdAt: captured.capturedAt.toISOString(),
    };
  }
}
