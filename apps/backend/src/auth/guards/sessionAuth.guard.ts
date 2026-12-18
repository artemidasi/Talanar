import type { IncomingMessage } from "node:http";

import { SESSION_COOKIE_NAME } from "../auth.constants.js";
import { AuthService } from "../auth.service.js";
import type { AuthUser } from "../auth.types.js";
import { parseCookieHeader } from "../auth.utils.js";
import { SessionService } from "../session.service.js";
import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";

type AuthenticatedRequest = IncomingMessage & {
  user?: AuthUser;
};

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly sessionService: SessionService,
    private readonly authService: AuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookies = parseCookieHeader(request.headers.cookie);
    const sessionId = cookies[SESSION_COOKIE_NAME];
    const session = sessionId
      ? this.sessionService.findSession(sessionId)
      : null;
    const user = session ? this.authService.findById(session.userId) : null;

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
