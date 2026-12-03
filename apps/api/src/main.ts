import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { createSafeLogger } from '@azync/observability';
import { AppModule } from './app.module.js';

const logger = createSafeLogger({ service: 'api' });
const app = await NestFactory.create(AppModule, { logger: false });
app.enableShutdownHooks();
const port = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer from 0 to 65535');
}
await app.listen(port, '127.0.0.1');
logger.info('api.listening', { outcome: 'started', meta: { port } });
