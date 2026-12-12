import { Module } from '@nestjs/common';
import { WorkerObservabilityProbe } from './observability-probe.js';
import { WorkerProbe } from './worker.probe.js';
import { WorkerService } from './worker.service.js';

@Module({ providers: [WorkerService, WorkerProbe, WorkerObservabilityProbe] })
export class WorkerModule {}
