import { CanActivate, ExecutionContext, Inject, Injectable, Optional } from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import { SafeAppError } from '@azync/security';
import { fromNodeHeaders } from 'better-auth/node';
import type { IncomingMessage } from 'node:http';
import { assertAccountActiveAndNotDeleted } from '../security/deletion-coordinator.js';
import type { AzyncAuthInstance } from './better-auth.js';

export const AUTH_INSTANCE = Symbol('AZYNC_AUTH_INSTANCE');
export const DB_CLIENT = Symbol('AZYNC_DB_CLIENT');
export const AUDIT_REPO = Symbol('AZYNC_AUDIT_REPO');

export interface AuthPrincipal {
  userId: string;
  sessionId: string;
  accountId: string;
  role: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export interface AuthenticatedRequest extends IncomingMessage {
  authPrincipal?: AuthPrincipal;
}

@Injectable()
export class AuthSessionGuard implements CanActivate {
  constructor(
    @Optional() @Inject(AUTH_INSTANCE) private readonly auth?: AzyncAuthInstance,
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.auth) {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication is not configured');
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const headers = fromNodeHeaders(req.headers);

    let sessionResult: Awaited<ReturnType<AzyncAuthInstance['api']['getSession']>> | null;
    try {
      sessionResult = await this.auth.api.getSession({ headers });
    } catch {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }

    if (!sessionResult?.session || !sessionResult.user) {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }

    const userRecord = sessionResult.user as typeof sessionResult.user & {
      accountId?: string | null;
      role?: string | null;
    };

    if (!userRecord.accountId || typeof userRecord.accountId !== 'string') {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }

    if (!userRecord.emailVerified) {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }

    if (this.db && typeof (this.db as { select?: unknown }).select === 'function') {
      try {
        await assertAccountActiveAndNotDeleted(this.db, userRecord.accountId);
      } catch {
        throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
      }
    }

    req.authPrincipal = {
      userId: userRecord.id,
      sessionId: sessionResult.session.id,
      accountId: userRecord.accountId,
      role: typeof userRecord.role === 'string' && userRecord.role ? userRecord.role : 'user',
      email: userRecord.email,
      emailVerified: Boolean(userRecord.emailVerified),
      name: userRecord.name,
    };

    return true;
  }
}
