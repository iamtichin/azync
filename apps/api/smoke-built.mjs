import 'reflect-metadata';
import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import request from 'supertest';
import { AppModule } from './dist/app.module.js';

const app = await NestFactory.create(AppModule, { logger: false });
await app.init();
try {
  await request(app.getHttpServer()).get('/').expect(200, 'api');
} finally {
  await app.close();
}
assert.equal(app.getHttpServer().listening, false);
