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
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type {
  RegisterDeviceBindingInput,
  UpdateNotificationPreferencesInput,
} from '@azync/contracts';
import type { AzyncDatabase } from '@azync/database';
import { SafeAppError } from '@azync/security';
import { z } from 'zod';
import {
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from '../auth/guard.js';
import { NotificationService } from './notification.service.js';

export const NOTIFICATION_SERVICE = Symbol('AZYNC_NOTIFICATION_SERVICE');

const RevokeBindingBodySchema = z
  .object({
    reason: z.string().trim().min(1).max(64).optional(),
  })
  .strict();

function requirePrincipal(req: AuthenticatedRequest): AuthPrincipal {
  if (!req.authPrincipal) {
    throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
  }
  return req.authPrincipal;
}

@Controller('notifications')
@UseGuards(AuthSessionGuard)
export class NotificationController {
  private readonly service?: NotificationService;

  constructor(
    @Optional() @Inject(NOTIFICATION_SERVICE) notificationService?: NotificationService,
    @Optional() @Inject(DB_CLIENT) db?: AzyncDatabase,
  ) {
    this.service = notificationService ?? (db ? new NotificationService(db) : undefined);
  }

  private getService(): NotificationService {
    if (!this.service) {
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Notification service is not configured');
    }
    return this.service;
  }

  @Post('bindings')
  @HttpCode(200)
  async registerBinding(
    @Req() req: AuthenticatedRequest,
    @Body() body: RegisterDeviceBindingInput,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().registerBinding(principal.accountId, body);
  }

  @Post('bindings/:deviceId/revoke')
  @HttpCode(200)
  async revokeBinding(
    @Req() req: AuthenticatedRequest,
    @Param('deviceId') deviceId: string,
    @Body() body?: unknown,
  ) {
    const principal = requirePrincipal(req);
    const parsed = RevokeBindingBodySchema.safeParse(body ?? {});
    if (!parsed.success) {
      throw new SafeAppError('VALIDATION_FAILED', 'Invalid revoke binding payload');
    }
    return this.getService().unregisterBinding(
      principal.accountId,
      deviceId,
      parsed.data.reason ?? 'user_logout',
    );
  }

  @Get('bindings')
  async listBindings(@Req() req: AuthenticatedRequest) {
    const principal = requirePrincipal(req);
    const bindings = await this.getService().listBindings(principal.accountId);
    return { bindings };
  }

  @Get('bindings/:deviceId')
  async getBinding(@Req() req: AuthenticatedRequest, @Param('deviceId') deviceId: string) {
    const principal = requirePrincipal(req);
    return this.getService().getBinding(principal.accountId, deviceId);
  }

  @Get('recovery')
  async getRecoveryDelta(
    @Req() req: AuthenticatedRequest,
    @Query() query: Record<string, unknown>,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().getRecoveryDelta(principal.accountId, query);
  }

  @Get()
  async listNotifications(
    @Req() req: AuthenticatedRequest,
    @Query() query: Record<string, unknown>,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().listNotifications(principal.accountId, query);
  }

  @Get('unread-count')
  async getUnreadCount(@Req() req: AuthenticatedRequest) {
    const principal = requirePrincipal(req);
    return this.getService().getUnreadCount(principal.accountId);
  }

  @Patch(':id/read')
  @HttpCode(200)
  async markNotificationRead(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    const principal = requirePrincipal(req);
    return this.getService().markNotificationRead(principal.accountId, id);
  }

  @Put('preferences')
  @HttpCode(200)
  async updatePreferences(
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateNotificationPreferencesInput,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().updateNotificationPreferences(principal.accountId, body);
  }
}
