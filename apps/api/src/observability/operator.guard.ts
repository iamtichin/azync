import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SafeAppError } from '@azync/security';
import type { AuthenticatedRequest } from '../auth/guard.js';

/**
 * Fail-closed operator authorization guard (`P07.6`, `LV-22`).
 * Must be paired after `AuthSessionGuard` so `req.authPrincipal` is populated.
 */
@Injectable()
export class OperatorRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!req.authPrincipal) {
      throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
    }
    if (req.authPrincipal.role !== 'operator') {
      throw new SafeAppError('FORBIDDEN', 'Operator role required');
    }
    return true;
  }
}
