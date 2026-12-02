import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { createSafeLogger } from '@azync/observability';
import { WorkerModule } from './worker.module.js';

const logger = createSafeLogger({ service: 'worker' });
const app = await NestFactory.createApplicationContext(WorkerModule, { logger: false });
logger.info('worker.initialized', { outcome: 'started' });
await app.close();
logger.info('worker.closed', { outcome: 'stopped' });
