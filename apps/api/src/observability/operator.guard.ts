import { CanActivate, ExecutionContext, Inject, Injectable, Optional } from '@nestjs/common';
import { maskAccountId, PgAuditTrailRepository, SafeAppError } from '@azync/security';
import { AUDIT_REPO } from '../auth/controller.js';
import type { AuthenticatedRequest } from '../auth/guard.js';

const SAFE_REQUEST_ID_RE = /^[a-zA-Z0-9._:-]{1,128}$/;

export function sanitizeRequestId(rawHeader: string | string[] | undefined): string | null {
  if (typeof rawHeader !== 'string') return null;
  const trimmed = rawHeader.trim();
  return SAFE_REQUEST_ID_RE.test(trimmed) ? trimmed : null;
}

/**
 * Fail-closed operator authorization guard (`P07.6`, `LV-22`).
 * Must be paired after `AuthSessionGuard` so `req.authPrincipal` is populated.
 */
@Injectable()
export class OperatorRoleGuard implements CanActivate {
  constructor(
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest & { path?: string }>();
    if (!req.authPrincipal) {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }
    if (req.authPrincipal.role !== 'operator') {
      if (this.auditRepo) {
        const rawPath = req.path ?? req.url ?? 'unknown';
        const safePath = rawPath.split('?')[0] ?? 'unknown';
        await this.auditRepo.executeWithMandatoryAudit(
          {
            accountId: req.authPrincipal.accountId,
            actorRole: req.authPrincipal.role,
            action: 'ops.access_denied',
            targetType: 'ops_endpoint',
            targetId: safePath,
            outcome: 'denied',
            reasonCode: 'FORBIDDEN',
            requestId: sanitizeRequestId(req.headers['x-request-id']),
            maskedPayload: {
              accountIdMasked: maskAccountId(req.authPrincipal.accountId),
              path: safePath,
            },
          },
          async () => undefined,
        );
      }
      throw new SafeAppError('FORBIDDEN', 'Operator role required');
    }
    return true;
  }
}
