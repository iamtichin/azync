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
  DevicesController,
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
import type { AzyncAuthInstance } from './auth/better-auth.js';
import {
  AUDIT_REPO,
  AuthProtectedController,
  DELETION_SERVICE,
} from './auth/controller.js';
import {
  DevSyntheticMailboxController,
  FAKE_AUTH_MAILER,
} from './auth/dev-mailbox.controller.js';
import type { FakeAuthMailer } from './auth/fake-mailer.js';
import { AUTH_INSTANCE, AuthSessionGuard, DB_CLIENT } from './auth/guard.js';
import { ONBOARDING_SERVICE, OnboardingService } from './auth/onboarding.service.js';
import { SAFE_LOGGER } from './auth/safe-error.filter.js';
import {
  CAREER_PROFILE_SERVICE,
  CareerProfileService,
  ProfileController,
} from './profile/index.js';
import { JOBS_READ_SERVICE, JobsController, JobsReadService } from './jobs/index.js';

export interface AppModuleOptions {
  auth?: AzyncAuthInstance;
  db?: AzyncDatabase;
  auditRepo?: PgAuditTrailRepository;
  deletionService?: AccountDeletionService;
  notificationService?: NotificationService;
  mailer?: FakeAuthMailer;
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
    DevicesController,
    DevSyntheticMailboxController,
    ProfileController,
    JobsController,
  ],
  providers: [
    AppService,
    AuthSessionGuard,
    OperatorRoleGuard,
    OnboardingService,
    { provide: ONBOARDING_SERVICE, useExisting: OnboardingService },
    CareerProfileService,
    { provide: CAREER_PROFILE_SERVICE, useExisting: CareerProfileService },
    JobsReadService,
    { provide: JOBS_READ_SERVICE, useExisting: JobsReadService },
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
      OnboardingService,
      { provide: ONBOARDING_SERVICE, useExisting: OnboardingService },
      CareerProfileService,
      { provide: CAREER_PROFILE_SERVICE, useExisting: CareerProfileService },
      JobsReadService,
      { provide: JOBS_READ_SERVICE, useExisting: JobsReadService },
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
      ...(options.mailer ? [{ provide: FAKE_AUTH_MAILER, useValue: options.mailer }] : []),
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
        DevicesController,
        DevSyntheticMailboxController,
        ProfileController,
        JobsController,
      ],
      providers,
    };
  }
}
