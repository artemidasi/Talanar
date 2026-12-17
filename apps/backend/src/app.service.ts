import { Injectable } from '@nestjs/common';

export interface HealthResponse {
  status: 'ok';
  service: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  private readonly service = 'talanar-backend';

  getHealth(): HealthResponse {
    return {
      status: 'ok',
      service: this.service,
      timestamp: new Date().toISOString(),
    };
  }
}
