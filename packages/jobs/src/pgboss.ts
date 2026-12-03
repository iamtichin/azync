import { PgBoss, type Queue, type QueueStats } from 'pg-boss';
import type { Pool } from 'pg';
import { migratePgbossSchema } from '@azync/database';

export type { PgBoss };

export const DEFAULT_JOB_QUEUE = 'azync.job_run';

export interface QueueDefinition {
  name: string;
  options?: Omit<Queue, 'name'>;
}

export interface InitializePgbossOptions {
  schema?: string;
  queues?: QueueDefinition[];
}

export interface RuntimePgBossOptions {
  schema?: string;
  supervise?: boolean;
  schedule?: boolean;
}

export interface JobQueueMetricsSnapshot {
  queueName: string;
  queueStats: QueueStats | null;
  pgPool: {
    totalCount: number;
    idleCount: number;
    waitingCount: number;
  };
  process: {
    rssBytes: number;
    heapUsedBytes: number;
    cpuUserMicros: number;
    cpuSystemMicros: number;
  };
  activeLeasesCount: number;
  capturedAt: string;
}

/**
 * Initialize or migrate the `pgboss` schema and queues strictly using the `migrator` role,
 * then grant DML-only privileges to `api_runtime` and `worker_runtime`.
 */
export async function initializePgbossAsMigrator(
  migratorUrl: string,
  options: InitializePgbossOptions = {},
): Promise<void> {
  const schema = options.schema ?? 'pgboss';
  const queues: QueueDefinition[] = options.queues ?? [{ name: DEFAULT_JOB_QUEUE }];

  await migratePgbossSchema(
    migratorUrl,
    async (url, safeSchema) => {
      const boss = new PgBoss({
        connectionString: url,
        schema: safeSchema,
        createSchema: true,
        migrate: true,
        supervise: false,
        schedule: false,
      });
      await boss.start();
      try {
        for (const queue of queues) {
          await boss.createQueue(queue.name, queue.options);
        }
      } finally {
        await boss.stop({ graceful: true });
      }
    },
    schema,
  );
}

/**
 * Create a runtime `PgBoss` instance for `api_runtime` or `worker_runtime`.
 * DDL (`createSchema`, `migrate`) is explicitly disabled so non-owner roles never attempt DDL.
 */
export function createRuntimePgBoss(
  connectionString: string,
  options: RuntimePgBossOptions = {},
): PgBoss {
  return new PgBoss({
    connectionString,
    schema: options.schema ?? 'pgboss',
    createSchema: false,
    migrate: false,
    supervise: options.supervise ?? false,
    schedule: options.schedule ?? false,
  });
}

/**
 * Collect queue lag, PG pool counts, active lease count, and process RSS/CPU metrics (Q10).
 */
export async function collectJobMetrics(
  pool: Pool,
  boss: PgBoss,
  queueName: string = DEFAULT_JOB_QUEUE,
): Promise<JobQueueMetricsSnapshot> {
  const statsList = await boss.getQueueStats(queueName);
  const queueStats = statsList[0] ?? null;

  const leaseRes = await pool.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM job_runs WHERE status = 'running' AND lease_expires_at > now()`,
  );
  const activeLeasesCount = Number.parseInt(leaseRes.rows[0]?.count ?? '0', 10);

  const mem = process.memoryUsage();
  const cpu = process.cpuUsage();

  return {
    queueName,
    queueStats,
    pgPool: {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount,
    },
    process: {
      rssBytes: mem.rss,
      heapUsedBytes: mem.heapUsed,
      cpuUserMicros: cpu.user,
      cpuSystemMicros: cpu.system,
    },
    activeLeasesCount,
    capturedAt: new Date().toISOString(),
  };
}
