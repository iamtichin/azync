import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('API module wiring', () => {
  it('injects the service through Nest', async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    expect(module.get(AppController).identity()).toBe('api');
    await module.close();
  });

  it('fails when the injected service is absent', async () => {
    await expect(Test.createTestingModule({ controllers: [AppController] }).compile()).rejects.toThrow();
  });
});
