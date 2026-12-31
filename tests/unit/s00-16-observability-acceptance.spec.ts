import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ADAPTIVE_FORM_ACTIONS,
  AdaptiveFormSchemaContract,
  CANONICAL_ERROR_CODES,
  CareerProfileViewSchema,
  FORM_FIELD_TYPES,
  JOB_MATCH_TIERS,
  JOB_POSTING_STATUSES,
  JobDetailViewSchema,
  JobsListResponseSchema,
  NOTIFICATION_EVENT_TYPES,
  ORCHESTRATION_TASK_STATES,
  PROFILE_COMPLETENESS_KEYS,
  PatchProfileInputSchema,
  RestRecoveryDeltaResponseSchema,
  SKILL_PROFICIENCIES,
  SafeBoundaryErrorResponseSchema,
  WORK_MODES,
} from '@azync/contracts';
import {
  InMemorySpanExporter,
  buildLivenessReport,
  buildReadinessReport,
  createDefaultMetricsRegistry,
  createSafeLogger,
  createTelemetryRuntime,
  evaluateWorkerHealthAlerts,
} from '@azync/observability';

const repoRoot = path.resolve(import.meta.dirname, '..', '..');

function extractDartJsonValues(dartSource: string, enumName: string): string[] {
  const enumMatch = dartSource.match(new RegExp(`enum\\s+${enumName}\\s*\\{([\\s\\S]*?)\\n\\}`));
  if (!enumMatch?.[1]) {
    throw new Error(`Unable to locate Dart enum ${enumName}`);
  }
  const values: string[] = [];
  for (const m of enumMatch[1].matchAll(/@JsonValue\('([^']+)'\)/g)) {
    if (m[1]) values.push(m[1]);
  }
  return values;
}

describe('S00-16 Observability, Contract Drift & Golden Integrity (P07.6, P07.8, P10.4, P10.7)', () => {
  it('P07.6: separates /health/live vs /health/ready and preserves readiness during telemetry sink outage', () => {
    const live = buildLivenessReport('api', 120);
    expect(live.status).toBe('ok');
    expect(live.service).toBe('api');
    expect(live.uptimeSec).toBe(120);

    const readyWithSinkOutage = buildReadinessReport({
      service: 'api',
      database: 'up',
      logStats: { written: 10, buffered: 4, dropped: 2, sinkFailures: 5, maxBufferedEntries: 4 },
      telemetryStats: {
        enqueued: 8,
        exported: 4,
        dropped: 2,
        exportFailures: 3,
        queued: 0,
        maxQueueSize: 8,
      },
    });
    expect(readyWithSinkOutage.status).toBe('ready');
    expect(readyWithSinkOutage.checks.database).toBe('up');
    expect(readyWithSinkOutage.checks.telemetrySink).toBe('degraded');

    const notReadyOnDbDown = buildReadinessReport({
      service: 'api',
      database: 'down',
    });
    expect(notReadyOnDbDown.status).toBe('not_ready');
    expect(notReadyOnDbDown.checks.database).toBe('down');
  });

  it('P07.6: evaluates worker heartbeat, queue lag, stale leases, and outbox dead-letter alerts', () => {
    const alerts = evaluateWorkerHealthAlerts({
      heartbeatAgeSec: 95,
      queuedJobs: 10,
      runningJobs: 3,
      failedJobs: 1,
      staleLeases: 1,
      oldestQueueLagSec: 180,
      outboxPending: 4,
      outboxFailed: 1,
      outboxDeadLetters: 2,
      oldestOutboxLagSec: 150,
      telemetryDropped: 1,
      telemetrySinkFailures: 1,
    });

    const byName = Object.fromEntries(alerts.map((a) => [a.name, a]));
    expect(byName.worker_heartbeat_stale?.triggered).toBe(true);
    expect(byName.worker_heartbeat_stale?.severity).toBe('critical');
    expect(byName.job_queue_lag?.triggered).toBe(true);
    expect(byName.job_stale_leases?.triggered).toBe(true);
    expect(byName.outbox_lag?.triggered).toBe(true);
    expect(byName.outbox_dead_letters?.triggered).toBe(true);
    expect(byName.telemetry_sink_degraded?.triggered).toBe(true);
  });

  it('P07.8: bounds log sink and span processor buffers under sustained sink failure without throwing', async () => {
    const logger = createSafeLogger({
      service: 's00-16-outage-test',
      maxBufferedEntries: 3,
      sink: {
        write() {
          throw new Error('simulated sink outage');
        },
      },
    });

    for (let i = 0; i < 10; i++) {
      logger.info('outage.event', { requestId: `req-${i}` });
    }
    const logStats = logger.getStats();
    expect(logStats.buffered).toBe(3);
    expect(logStats.dropped).toBe(7);
    expect(logStats.sinkFailures).toBe(10);

    const runtime = createTelemetryRuntime({
      serviceName: 's00-16-span-outage',
      exporter: {
        export(_spans, cb) {
          cb({ code: 1, error: new Error('otlp unreachable') });
        },
        shutdown: async () => undefined,
      },
      maxQueueSize: 3,
      maxExportBatchSize: 2,
      exportTimeoutMillis: 100,
    });

    for (let i = 0; i < 6; i++) {
      await runtime.withTraceSpan(`op.${i}`, async () => 'ok');
    }
    await runtime.forceFlush();
    const spanStats = runtime.getStats();
    expect(spanStats.enqueued).toBe(3);
    expect(spanStats.dropped).toBe(3);
    expect(spanStats.exportFailures).toBeGreaterThanOrEqual(1);
    await runtime.shutdown();
  });

  it('P07.6: bounds low-cardinality metrics series and strips disallowed high-cardinality labels', () => {
    const registry = createDefaultMetricsRegistry();
    registry.incCounter('azync_http_requests_total', 'Total HTTP requests', {
      service: 'api',
      route_group: 'ops',
      method: 'GET',
      status_class: '2xx',
      accountId: 'acct_secret_123',
      userId: 'usr_secret_456',
      traceId: '00-abc-def-01',
    });

    expect(registry.getDroppedHighCardinalityLabels()).toBe(3);
    const rendered = registry.renderPrometheusText();
    expect(rendered).toContain('service="api"');
    expect(rendered).not.toContain('acct_secret_123');
    expect(rendered).not.toContain('usr_secret_456');
    expect(rendered).not.toContain('00-abc-def-01');
  });

  it('P10.4: verifies zero contract drift between @azync/contracts, mobile fixtures, and Dart DTO enums', () => {
    const fixturePath = path.join(repoRoot, 'tests/fixtures/mobile/contracts_fixtures.json');
    const dartPath = path.join(repoRoot, 'apps/mobile/lib/core/contracts/mobile_contracts.dart');
    const fixtures = JSON.parse(readFileSync(fixturePath, 'utf8')) as {
      validFormSchema: Record<string, unknown>;
      unknownFieldFormSchema: Record<string, unknown>;
      boundaryErrorSample: Record<string, unknown>;
      careerProfileSample: Record<string, unknown>;
      patchProfileSample: Record<string, unknown>;
      jobsListSample: Record<string, unknown>;
      jobDetailSample: Record<string, unknown>;
    };
    const dartSource = readFileSync(dartPath, 'utf8');

    // 1. CanonicalErrorCode TS <-> Dart parity
    const dartErrorCodes = extractDartJsonValues(dartSource, 'CanonicalErrorCode');
    expect(dartErrorCodes).toEqual([...CANONICAL_ERROR_CODES]);

    // 2. OrchestrationTaskState TS <-> Dart parity
    const dartTaskStates = extractDartJsonValues(dartSource, 'OrchestrationTaskState');
    expect(dartTaskStates).toEqual([...ORCHESTRATION_TASK_STATES]);

    // 3. AdaptiveFormFieldType Dart enum covers all @azync/contracts FORM_FIELD_TYPES + mobile aliases
    const dartFieldTypes = new Set(extractDartJsonValues(dartSource, 'AdaptiveFormFieldType'));
    for (const fieldType of FORM_FIELD_TYPES) {
      expect(dartFieldTypes.has(fieldType)).toBe(true);
    }

    // 4. Boundary error fixture validates against @azync/contracts SafeBoundaryErrorResponseSchema
    const parsedBoundaryError = SafeBoundaryErrorResponseSchema.safeParse(
      fixtures.boundaryErrorSample,
    );
    expect(parsedBoundaryError.success).toBe(true);

    // 5. Strict AdaptiveFormSchemaContract detects mobile-only alias drift in raw validFormSchema,
    //    while mapped canonical FORM_FIELD_TYPES passes AdaptiveFormSchemaContract.
    expect(AdaptiveFormSchemaContract.safeParse(fixtures.validFormSchema).success).toBe(false);
    const aliasToCanonical: Record<string, string> = {
      question: 'text',
      single_choice: 'select',
      multi_choice: 'multiselect',
      confirm: 'boolean',
    };
    const rawValid = fixtures.validFormSchema as {
      fields: Array<Record<string, unknown>>;
    };
    const canonicalValid = {
      ...fixtures.validFormSchema,
      fields: rawValid.fields.map((f) => ({
        ...f,
        type: aliasToCanonical[String(f.type)] ?? f.type,
      })),
    };
    expect(AdaptiveFormSchemaContract.safeParse(canonicalValid).success).toBe(true);

    // 6. Unknown field type in unknownFieldFormSchema is rejected by strict server schema
    const unknownParsed = AdaptiveFormSchemaContract.safeParse(fixtures.unknownFieldFormSchema);
    expect(unknownParsed.success).toBe(false);

    // 7. AdaptiveFormAction TS <-> Dart parity
    const dartActions = extractDartJsonValues(dartSource, 'AdaptiveFormAction');
    expect(dartActions).toEqual([...ADAPTIVE_FORM_ACTIONS]);

    // 8. Notification event types + notification_recovery_service.dart route allowlist & delta keys parity
    expect(NOTIFICATION_EVENT_TYPES.length).toBeGreaterThanOrEqual(6);
    expect(dartSource).toContain('unknownEnumValue: CanonicalErrorCode.unknown');
    expect(dartSource).toContain('unknownEnumValue: AdaptiveFormFieldType.unknown');

    const recoveryDartPath = path.join(
      repoRoot,
      'apps/mobile/lib/core/notifications/notification_recovery_service.dart',
    );
    const recoveryDartSource = readFileSync(recoveryDartPath, 'utf8');
    for (const exactRoute of ['/today', '/jobs', '/documents', '/activity', '/profile', '/profile/settings']) {
      expect(recoveryDartSource).toContain(`'${exactRoute}'`);
    }
    expect(recoveryDartSource).toContain(
      'today/task|jobs/detail|documents/preview|activity/run',
    );
    for (const key of Object.keys(RestRecoveryDeltaResponseSchema.shape)) {
      expect(recoveryDartSource).toContain(`'${key}'`);
    }

    // 9. S02-03 Profile & Jobs TS <-> Dart enum + fixture parity
    expect(extractDartJsonValues(dartSource, 'ContractWorkMode')).toEqual([...WORK_MODES]);
    expect(extractDartJsonValues(dartSource, 'ContractSkillProficiency')).toEqual([
      ...SKILL_PROFICIENCIES,
    ]);
    expect(extractDartJsonValues(dartSource, 'ContractProfileCompletenessKey')).toEqual([
      ...PROFILE_COMPLETENESS_KEYS,
    ]);
    expect(extractDartJsonValues(dartSource, 'ContractJobStatus')).toEqual([
      ...JOB_POSTING_STATUSES,
    ]);
    expect(extractDartJsonValues(dartSource, 'ContractJobMatchTier')).toEqual([
      ...JOB_MATCH_TIERS,
    ]);

    expect(CareerProfileViewSchema.safeParse(fixtures.careerProfileSample).success).toBe(true);
    expect(PatchProfileInputSchema.safeParse(fixtures.patchProfileSample).success).toBe(true);
    expect(JobsListResponseSchema.safeParse(fixtures.jobsListSample).success).toBe(true);
    expect(JobDetailViewSchema.safeParse(fixtures.jobDetailSample).success).toBe(true);
  });

  it('P10.7: verifies OS-keyed golden PNG baselines and test harness integrity', () => {
    const goldenDir = path.join(repoRoot, 'apps/mobile/test/goldens');
    const goldenTestPath = path.join(goldenDir, 'p10_7_golden_test.dart');
    expect(existsSync(goldenTestPath)).toBe(true);
    const goldenTestSource = readFileSync(goldenTestPath, 'utf8');

    const expectedBaselines = [
      'today_shell_light_windows.png',
      'today_shell_dark_windows.png',
      'today_shell_light_linux.png',
      'today_shell_dark_linux.png',
    ];
    for (const filename of expectedBaselines) {
      const fullPath = path.join(goldenDir, filename);
      expect(existsSync(fullPath)).toBe(true);
      const bytes = readFileSync(fullPath);
      expect(bytes.length).toBeGreaterThan(1000);
      // Valid PNG magic header: 89 50 4E 47 0D 0A 1A 0A
      expect(bytes.subarray(0, 8)).toEqual(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
      const basePrefix = filename.replace(/_(windows|linux)\.png$/, '');
      expect(goldenTestSource).toContain(basePrefix);
    }

    // Also verify span exporter smoke stays clean
    const exporter = new InMemorySpanExporter();
    expect(exporter.getFinishedSpans()).toHaveLength(0);
  });
});
