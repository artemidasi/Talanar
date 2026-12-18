import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { SessionAuthGuard } from "./guards/sessionAuth.guard.js";
import { SessionService } from "./session.service.js";
import { Module } from "@nestjs/common";

@Module({
  controllers: [AuthController],
  providers: [AuthService, SessionService, SessionAuthGuard],
  exports: [AuthService, SessionService, SessionAuthGuard],
})
export class AuthModule {}
