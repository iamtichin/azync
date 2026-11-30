import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { WorkerModule } from './worker.module.js';
import { WorkerProbe } from './worker.probe.js';
import { WorkerService } from './worker.service.js';

describe('worker module wiring', () => {
  it('injects the service through Nest', async () => {
    const module = await Test.createTestingModule({ imports: [WorkerModule] }).compile();
    expect(module.get(WorkerProbe).identity()).toBe('worker');
    await module.close();
  });
});
