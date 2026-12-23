import type { IncomingMessage } from "node:http";

import { Injectable, UnauthorizedException } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";

import { SESSION_COOKIE_NAME } from "../auth.constants.js";
import { AuthService } from "../auth.service.js";
import type { AuthUser } from "../auth.types.js";
import { parseCookieHeader } from "../auth.utils.js";
import { SessionService } from "../session.service.js";

type AuthenticatedRequest = IncomingMessage & {
  user?: AuthUser;
};

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly sessionService: SessionService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookies = parseCookieHeader(request.headers.cookie);
    const sessionId = cookies[SESSION_COOKIE_NAME];
    const session = sessionId
      ? await this.sessionService.findSession(sessionId)
      : null;
    const user = session
      ? await this.authService.findById(session.userId)
      : null;

    if (!user) {
      throw new UnauthorizedException({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
    }

    request.user = user;
    return true;
  }
}
