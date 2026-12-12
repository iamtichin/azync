import { type DynamicModule, Module } from '@nestjs/common';
import type { AzyncDatabase } from '@azync/database';
import {
  createDefaultMetricsRegistry,
  type LowCardinalityMetricsRegistry,
  type SafeLogger,
  type TelemetryRuntime,
} from '@azync/observability';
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
  HealthController,
  METRICS_REGISTRY,
  OperatorRoleGuard,
  OpsController,
  TELEMETRY_RUNTIME,
} from './observability/index.js';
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
  telemetry?: TelemetryRuntime;
  metricsRegistry?: LowCardinalityMetricsRegistry;
}

@Module({
  controllers: [
    AppController,
    HealthController,
    OpsController,
    AuthProtectedController,
    NotificationController,
  ],
  providers: [
    AppService,
    AuthSessionGuard,
    OperatorRoleGuard,
    { provide: METRICS_REGISTRY, useFactory: () => createDefaultMetricsRegistry() },
  ],
})
export class AppModule {
  static forRoot(options: AppModuleOptions = {}): DynamicModule {
    const metricsRegistry = options.metricsRegistry ?? createDefaultMetricsRegistry();
    const providers = [
      AppService,
      AuthSessionGuard,
      OperatorRoleGuard,
      { provide: METRICS_REGISTRY, useValue: metricsRegistry },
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
      ...(options.telemetry ? [{ provide: TELEMETRY_RUNTIME, useValue: options.telemetry }] : []),
    ];

    return {
      module: AppModule,
      controllers: [
        AppController,
        HealthController,
        OpsController,
        AuthProtectedController,
        NotificationController,
      ],
      providers,
    };
  }
}
