import { type DynamicModule, Module } from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import type { SafeLogger } from '@azync/observability';
import type { PgAuditTrailRepository } from '@azync/security';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import type { AccountDeletionService } from './security/deletion-coordinator.js';
import {
  NOTIFICATION_SERVICE,
  NotificationController,
  type NotificationService,
} from './notifications/index.js';
import {
  AUDIT_REPO,
  AUTH_INSTANCE,
  AuthProtectedController,
  AuthSessionGuard,
  type AzyncAuthInstance,
  DB_CLIENT,
  DELETION_SERVICE,
  SAFE_LOGGER,
} from './auth/index.js';

export interface AppModuleOptions {
  auth?: AzyncAuthInstance;
  db?: AzyncDatabase;
  auditRepo?: PgAuditTrailRepository;
  deletionService?: AccountDeletionService;
  notificationService?: NotificationService;
  logger?: SafeLogger;
}

@Module({
  controllers: [AppController, AuthProtectedController, NotificationController],
  providers: [AppService, AuthSessionGuard],
})
export class AppModule {
  static forRoot(options: AppModuleOptions = {}): DynamicModule {
    const providers = [
      AppService,
      AuthSessionGuard,
      ...(options.auth ? [{ provide: AUTH_INSTANCE, useValue: options.auth }] : []),
      ...(options.db ? [{ provide: DB_CLIENT, useValue: options.db }] : []),
      ...(options.auditRepo ? [{ provide: AUDIT_REPO, useValue: options.auditRepo }] : []),
      ...(options.deletionService
        ? [{ provide: DELETION_SERVICE, useValue: options.deletionService }]
        : []),
      ...(options.notificationService
        ? [{ provide: NOTIFICATION_SERVICE, useValue: options.notificationService }]
        : []),
      ...(options.logger ? [{ provide: SAFE_LOGGER, useValue: options.logger }] : []),
    ];

    return {
      module: AppModule,
      controllers: [AppController, AuthProtectedController, NotificationController],
      providers,
    };
  }
}
