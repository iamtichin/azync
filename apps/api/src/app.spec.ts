import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('API module wiring', () => {
  it('emits constructor metadata and resolves implicit injection', async () => {
    expect(Reflect.getMetadata('design:paramtypes', AppController)).toEqual([AppService]);
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    try {
      expect(module.get(AppController).identity()).toBe('api');
    } finally {
      await module.close();
    }
  });

  it('fails when the injected service is absent', async () => {
    await expect(Test.createTestingModule({ controllers: [AppController] }).compile()).rejects.toThrow();
  });

  it('serves GET / through Express and closes cleanly', async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    const app = module.createNestApplication();
    await app.init();
    try {
      expect(app.getHttpAdapter().getType()).toBe('express');
      await request(app.getHttpServer()).get('/').expect(200, 'api');
    } finally {
      await app.close();
    }
    expect(app.getHttpServer().listening).toBe(false);
  });
});
