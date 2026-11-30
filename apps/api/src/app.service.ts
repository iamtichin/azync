import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  identity(): string {
    return 'api';
  }
}
