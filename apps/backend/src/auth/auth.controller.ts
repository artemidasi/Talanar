import {
  Body,
  Controller,
  Cookies,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { CookieSerializeOptions } from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";

import {
  AUTH_CONTROLLER_PATH,
  AUTH_ROUTE_SEGMENTS,
} from "@talanar/contracts/auth";
import type { AuthResponse, AuthUser } from "@talanar/contracts/auth";

import {
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_PATH,
  SESSION_TTL_SECONDS,
} from "./auth.constants.js";
import { AuthService } from "./auth.service.js";
import { CurrentUser } from "./decorators/currentUser.decorator.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { SessionAuthGuard } from "./guards/sessionAuth.guard.js";
import { SessionService } from "./session.service.js";

@Controller(AUTH_CONTROLLER_PATH)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionService: SessionService,
    private readonly adapterHost: HttpAdapterHost,
  ) {}

  @Post(AUTH_ROUTE_SEGMENTS.register)
  async register(
    @Body() dto: RegisterDto,
    @Cookies(SESSION_COOKIE_NAME) previousSessionId: string | undefined,
    @Res({ passthrough: true }) response: unknown,
  ): Promise<AuthResponse> {
    const user = await this.authService.register(dto);

    return this.startSession(user, previousSessionId, response);
  }

  @Post(AUTH_ROUTE_SEGMENTS.login)
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Cookies(SESSION_COOKIE_NAME) previousSessionId: string | undefined,
    @Res({ passthrough: true }) response: unknown,
  ): Promise<AuthResponse> {
    const user = await this.authService.login(dto);

    return this.startSession(user, previousSessionId, response);
  }

  @Post(AUTH_ROUTE_SEGMENTS.logout)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Cookies(SESSION_COOKIE_NAME) sessionId: string | undefined,
    @Res({ passthrough: true }) response: unknown,
  ): Promise<void> {
    if (sessionId) {
      await this.sessionService.deleteSession(sessionId);
    }

    this.adapterHost.httpAdapter.clearCookie(response, SESSION_COOKIE_NAME, {
      path: SESSION_COOKIE_PATH,
    });
  }

  @Get(AUTH_ROUTE_SEGMENTS.me)
  @UseGuards(SessionAuthGuard)
  me(@CurrentUser() user: AuthUser): AuthResponse {
    return { user };
  }

  private async startSession(
    user: AuthUser,
    previousSessionId: string | undefined,
    response: unknown,
  ): Promise<AuthResponse> {
    if (previousSessionId) {
      await this.sessionService.deleteSession(previousSessionId);
    }

    const sessionId = await this.sessionService.createSession(user.id);
    const cookieOptions: CookieSerializeOptions = {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: SESSION_COOKIE_PATH,
      maxAge: SESSION_TTL_SECONDS,
    };

    this.adapterHost.httpAdapter.setCookie(
      response,
      SESSION_COOKIE_NAME,
      sessionId,
      cookieOptions,
    );

    return { user };
  }
}
