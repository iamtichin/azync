import { Controller, Get, Inject, Optional } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { AzyncDatabase } from '@azync/database';
import {
  buildLivenessReport,
  buildReadinessReport,
  type DatabaseReadinessStatus,
  type LowCardinalityMetricsRegistry,
  type SafeLogger,
  type TelemetryRuntime,
} from '@azync/observability';
import { SafeAppError } from '@azync/security';
import { DB_CLIENT } from '../auth/guard.js';
import { SAFE_LOGGER } from '../auth/safe-error.filter.js';

export const METRICS_REGISTRY = Symbol('AZYNC_METRICS_REGISTRY');
export const TELEMETRY_RUNTIME = Symbol('AZYNC_TELEMETRY_RUNTIME');

@Controller('health')
export class HealthController {
  constructor(
    @Optional() @Inject(DB_CLIENT) private readonly db?: AzyncDatabase,
    @Optional() @Inject(SAFE_LOGGER) private readonly logger?: SafeLogger,
    @Optional() @Inject(TELEMETRY_RUNTIME) private readonly telemetry?: TelemetryRuntime,
    @Optional() @Inject(METRICS_REGISTRY) private readonly metrics?: LowCardinalityMetricsRegistry,
  ) {}

  @Get('live')
  live() {
    this.metrics?.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'health_live',
      method: 'GET',
      status_class: '2xx',
    });
    return buildLivenessReport('api');
  }

  @Get('ready')
  async ready() {
    let database: DatabaseReadinessStatus = 'not_configured';
    if (this.db) {
      try {
        await this.db.execute(sql`SELECT 1`);
        database = 'up';
      } catch {
        database = 'down';
      }
    }

    const report = buildReadinessReport({
      service: 'api',
      database,
      logStats: this.logger?.getStats(),
      telemetryStats: this.telemetry?.getStats(),
    });

    if (report.status === 'not_ready') {
      this.metrics?.incCounter('azync_http_requests_total', 'Total HTTP requests', {
        service: 'api',
        route_group: 'health_ready',
        method: 'GET',
        status_class: '5xx',
      });
      throw new SafeAppError('PROVIDER_UNAVAILABLE', 'Database readiness check failed', {
        statusCode: 503,
      });
    }

    this.metrics?.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'health_ready',
      method: 'GET',
      status_class: '2xx',
    });
    return report;
  }
}
