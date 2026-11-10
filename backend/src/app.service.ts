import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'Tastor API',
      timestamp: new Date().toISOString(),
    };
  }
}

