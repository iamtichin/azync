import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { WorkerModule } from './worker.module.js';
import { WorkerProbe } from './worker.probe.js';
import { WorkerService } from './worker.service.js';

describe('worker module wiring', () => {
  it('emits constructor metadata and resolves implicit injection', async () => {
    expect(Reflect.getMetadata('design:paramtypes', WorkerProbe)).toEqual([WorkerService]);
    const module = await Test.createTestingModule({ imports: [WorkerModule] }).compile();
    try {
      expect(module.get(WorkerProbe).identity()).toBe('worker');
    } finally {
      await module.close();
    }
  });

  it('fails when the injected service is absent', async () => {
    await expect(Test.createTestingModule({ providers: [WorkerProbe] }).compile()).rejects.toThrow();
  });
});
