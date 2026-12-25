import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Inject,
  Optional,
  Param,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { UpsertInstallationDeviceInput } from '@azync/contracts';
import type { AzyncDatabase } from '@azync/database';
import { SafeAppError } from '@azync/security';
import {
  AuthSessionGuard,
  DB_CLIENT,
  type AuthenticatedRequest,
  type AuthPrincipal,
} from '../auth/guard.js';
import { NOTIFICATION_SERVICE } from './notification.controller.js';
import { NotificationService } from './notification.service.js';

function requirePrincipal(req: AuthenticatedRequest): AuthPrincipal {
  if (!req.authPrincipal) {
    throw new SafeAppError('UNAUTHENTICATED', 'Authentication required');
  }
  return req.authPrincipal;
}

@Controller('devices')
@UseGuards(AuthSessionGuard)
export class DevicesController {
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

  @Put(':installationId')
  @HttpCode(200)
  async upsertDevice(
    @Req() req: AuthenticatedRequest,
    @Param('installationId') installationId: string,
    @Body() body: UpsertInstallationDeviceInput,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().upsertDeviceByInstallationId(
      principal.accountId,
      installationId,
      body,
    );
  }

  @Delete(':installationId')
  @HttpCode(200)
  async unregisterDevice(
    @Req() req: AuthenticatedRequest,
    @Param('installationId') installationId: string,
  ) {
    const principal = requirePrincipal(req);
    return this.getService().unregisterByInstallationId(
      principal.accountId,
      installationId,
      'device_unregistered',
    );
  }
}
