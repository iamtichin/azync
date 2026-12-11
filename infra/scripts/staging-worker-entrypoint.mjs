import 'reflect-metadata';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NestFactory } from '@nestjs/core';
import { parseRuntimeDbEnv, sanitizeErrorMessage } from '@azync/database';
import { createRuntimePgBoss, DEFAULT_JOB_QUEUE } from '@azync/jobs';
import { createSafeLogger } from '@azync/observability';

export async function startStagingWorker(env = process.env) {
  const logger = createSafeLogger({ service: 'worker' });
  const dbConfig = parseRuntimeDbEnv(env, 'worker_runtime');
  const workerModulePath = existsSync('/app/dist/worker.module.js')
    ? '/app/dist/worker.module.js'
    : '../../apps/worker/dist/worker.module.js';
  const { WorkerModule } = await import(workerModulePath);

  const app = await NestFactory.createApplicationContext(WorkerModule, { logger: false });
  const boss = createRuntimePgBoss(dbConfig.databaseUrl, {
    supervise: true,
    schedule: false,
  });

  await boss.start();
  await boss.work(DEFAULT_JOB_QUEUE, { batchSize: 1 }, async (jobs) => {
    for (const job of jobs) {
      logger.info('worker.job.processed', {
        outcome: 'completed',
        meta: {
          jobId: job.id,
          queue: DEFAULT_JOB_QUEUE,
          version: env.AZYNC_IMAGE_VERSION ?? 'local',
        },
      });
    }
  });

  logger.info('worker.listening', {
    outcome: 'started',
    meta: {
      queue: DEFAULT_JOB_QUEUE,
      version: env.AZYNC_IMAGE_VERSION ?? 'local',
    },
  });

  const stop = async () => {
    await boss.stop({ graceful: true, timeout: 10000 });
    await app.close();
    logger.info('worker.stopped', { outcome: 'stopped' });
  };

  return { app, boss, stop };
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  startStagingWorker()
    .then(({ stop }) => {
      const shutdown = () => {
        void stop()
          .then(() => process.exit(0))
          .catch((err) => {
            console.error(`Worker shutdown error: ${sanitizeErrorMessage(err)}`);
            process.exit(1);
          });
      };
      process.once('SIGTERM', shutdown);
      process.once('SIGINT', shutdown);
    })
    .catch((err) => {
      console.error(`Staging worker failed: ${sanitizeErrorMessage(err)}`);
      process.exit(1);
    });
}
