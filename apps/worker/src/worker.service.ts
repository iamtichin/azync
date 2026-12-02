import { Injectable } from '@nestjs/common';

@Injectable()
export class WorkerService {
  identity(): string {
    return 'worker';
  }
}
