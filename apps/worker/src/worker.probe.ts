import { Injectable } from '@nestjs/common';
import { WorkerService } from './worker.service.js';

@Injectable()
export class WorkerProbe {
  constructor(private readonly service: WorkerService) {}

  identity(): string {
    return this.service.identity();
  }
}
