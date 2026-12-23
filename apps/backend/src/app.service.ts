import { Injectable } from "@nestjs/common";

import { SERVICE_NAME } from "./app.constants.js";
import type { HealthResponse } from "./app.types.js";

@Injectable()
export class AppService {
  getHealth(): HealthResponse {
    return {
      status: "ok",
      service: SERVICE_NAME,
      timestamp: new Date().toISOString(),
    };
  }
}
