import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Optional,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import {
  accounts,
  authUsers,
  syntheticItems,
  withAccountRls,
  type AzyncDatabase,
} from '@azync/database';
import {
  maskAccountId,
  maskIdentifier,
  PgAuditTrailRepository,
  SafeAppError,
} from '@azync/security';
import type { AccountDeletionService } from '../security/deletion-coordinator.js';
import {
  AUDIT_REPO,
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from './guard.js';
import {
  defaultOnboardingStateView,
  ONBOARDING_SERVICE,
  OnboardingService,
} from './onboarding.service.js';

export { AUDIT_REPO };
export const DELETION_SERVICE = Symbol('AZYNC_DELETION_SERVICE');

const UpdateMeSchema = z
  .object({
    displayName: z.string().trim().min(1).max(100),
  })
  .strict();

const DeleteMeSchema = z
  .object({
    reason: z.string().trim().min(1).max(200).optional(),
  })
  .strict();

function requirePrincipal(req: AuthenticatedRequest): AuthPrincipal {
  if (!req.authPrincipal) {
    throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
  }
  return req.authPrincipal;
}

@Controller()
@UseGuards(AuthSessionGuard)
export class AuthProtectedController {
  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(AUDIT_REPO) private readonly auditRepo?: PgAuditTrailRepository,
    @Optional() @Inject(DELETION_SERVICE) private readonly deletionService?: AccountDeletionService,
    @Optional() @Inject(ONBOARDING_SERVICE) private readonly onboardingService?: OnboardingService,
  ) {}

  @Get('me')
  async getMe(@Req() req: AuthenticatedRequest) {
    const principal = requirePrincipal(req);
    let accountEpoch = 1;
    if (this.db && typeof (this.db as { select?: unknown }).select === 'function') {
      const [acct] = await this.db
        .select({ accountEpoch: accounts.accountEpoch })
        .from(accounts)
        .where(eq(accounts.id, principal.accountId))
        .limit(1);
      if (acct?.accountEpoch) {
        accountEpoch = acct.accountEpoch;
      }
    }
    const onboarding = this.onboardingService
      ? await this.onboardingService.getForAccount(principal.accountId)
      : defaultOnboardingStateView();

    return {
      userId: principal.userId,
      accountId: principal.accountId,
      accountEpoch,
      email: principal.email,
      emailVerified: principal.emailVerified,
      displayName: principal.name,
      role: principal.role,
      onboarding,
    };
  }

  @Patch('onboarding')
  async patchOnboarding(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    if (!this.onboardingService) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Onboarding service is not configured');
    }
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
        ? requestIdHeader.trim()
        : null;

    return this.onboardingService.patchForAccount({
      accountId: principal.accountId,
      actorRole: principal.role,
      requestId,
      rawBody: body,
    });
  }

  @Patch('me')
  async updateMe(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    const principal = requirePrincipal(req);
    const parsed = UpdateMeSchema.safeParse(body);
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid profile update payload');
    }

    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }

    const now = new Date();
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
        ? requestIdHeader.trim()
        : null;

    if (!this.auditRepo) {
      throw new SafeAppError('AUDIT_FAILED', 'Mandatory audit repository is not configured');
    }

    await this.auditRepo.executeWithMandatoryAudit(
      {
        accountId: principal.accountId,
        actorRole: principal.role,
        action: 'auth.profile_updated',
        targetType: 'auth_user',
        targetId: maskIdentifier(principal.userId),
        outcome: 'succeeded',
        requestId,
        maskedPayload: {
          accountIdMasked: maskAccountId(principal.accountId),
          updatedFields: ['displayName'],
        },
        now,
      },
      async (tx) => {
        await tx
          .update(authUsers)
          .set({ name: parsed.data.displayName, updatedAt: now })
          .where(
            and(
              eq(authUsers.id, principal.userId),
              eq(authUsers.accountId, principal.accountId),
            ),
          );
        await tx
          .update(accounts)
          .set({ displayName: parsed.data.displayName, updatedAt: now })
          .where(eq(accounts.id, principal.accountId));
      },
    );

    return {
      userId: principal.userId,
      accountId: principal.accountId,
      email: principal.email,
      emailVerified: principal.emailVerified,
      displayName: parsed.data.displayName,
      role: principal.role,
    };
  }

  @Post('me/delete')
  @HttpCode(200)
  async deleteMe(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.handleAccountDeletion(req, body);
  }

  @Post('account/deletion-requests')
  @HttpCode(200)
  async requestAccountDeletionAlias(@Req() req: AuthenticatedRequest, @Body() body: unknown) {
    return this.handleAccountDeletion(req, body);
  }

  private async handleAccountDeletion(req: AuthenticatedRequest, body: unknown) {
    const principal = requirePrincipal(req);
    const parsed = DeleteMeSchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid account deletion payload');
    }
    if (!this.deletionService) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Account deletion service is not configured');
    }
    const requestIdHeader = req.headers['x-request-id'];
    const requestId =
      typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
        ? requestIdHeader.trim()
        : null;

    return this.deletionService.requestAccountDeletion({
      accountId: principal.accountId,
      actorRole: principal.role,
      reason: parsed.data.reason ?? 'user_requested',
      requestId,
    });
  }

  @Get('synthetic-items')
  async listSyntheticItems(@Req() req: AuthenticatedRequest) {
    const principal = requirePrincipal(req);
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }

    const rows = await withAccountRls(this.db, principal.accountId, (tx) =>
      tx
        .select({
          id: syntheticItems.id,
          accountId: syntheticItems.accountId,
          sequence: syntheticItems.sequence,
          label: syntheticItems.label,
          fixtureVersion: syntheticItems.fixtureVersion,
        })
        .from(syntheticItems)
        .where(eq(syntheticItems.accountId, principal.accountId))
        .orderBy(asc(syntheticItems.sequence)),
    );

    return { items: rows };
  }

  @Get('synthetic-items/:id')
  async getSyntheticItem(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    const principal = requirePrincipal(req);
    if (!this.db) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database client is not configured');
    }

    const [row] = await withAccountRls(this.db, principal.accountId, (tx) =>
      tx
        .select({
          id: syntheticItems.id,
          accountId: syntheticItems.accountId,
          sequence: syntheticItems.sequence,
          label: syntheticItems.label,
          fixtureVersion: syntheticItems.fixtureVersion,
        })
        .from(syntheticItems)
        .where(
          and(
            eq(syntheticItems.id, id),
            eq(syntheticItems.accountId, principal.accountId),
          ),
        )
        .limit(1),
    );

    if (!row) {
      if (this.auditRepo) {
        const requestIdHeader = req.headers['x-request-id'];
        const requestId =
          typeof requestIdHeader === 'string' && requestIdHeader.trim().length > 0
            ? requestIdHeader.trim()
            : null;
        await this.auditRepo.executeWithMandatoryAudit(
          {
            accountId: principal.accountId,
            actorRole: principal.role,
            action: 'auth.synthetic_item_access_denied',
            targetType: 'synthetic_item',
            targetId: maskIdentifier(id),
            outcome: 'denied',
            reasonCode: 'NOT_FOUND',
            requestId,
            maskedPayload: {
              accountIdMasked: maskAccountId(principal.accountId),
            },
          },
          async () => undefined,
        );
      }
      throw new SafeAppError('NOT_FOUND', 'Resource not found');
    }

    return row;
  }
}
