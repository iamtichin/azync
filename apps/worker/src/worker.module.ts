import { Module } from '@nestjs/common';
import { WorkerProbe } from './worker.probe.js';
import { WorkerService } from './worker.service.js';

@Module({ providers: [WorkerService, WorkerProbe] })
export class WorkerModule {}
