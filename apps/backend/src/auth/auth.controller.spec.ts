import {
  DEMO_USER_LOGIN,
  DEMO_USER_PASSWORD,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "./auth.constants.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { SessionService } from "./session.service.js";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { HttpAdapterHost } from "@nestjs/core";

describe("AuthController", () => {
  let authService: AuthService;
  let sessionService: SessionService;
  let setCookie: jest.Mock;
  let clearCookie: jest.Mock;
  let controller: AuthController;

  beforeEach(() => {
    authService = new AuthService();
    sessionService = new SessionService();
    setCookie = jest.fn();
    clearCookie = jest.fn();
    const adapterHost = {
      httpAdapter: { setCookie, clearCookie },
    } as unknown as HttpAdapterHost;
    controller = new AuthController(authService, sessionService, adapterHost);
  });

  it("sets an httpOnly session cookie on login", () => {
    const response = {};
    const result = controller.login(
      { login: DEMO_USER_LOGIN, password: DEMO_USER_PASSWORD },
      undefined,
      response,
    );

    expect(result.user.login).toBe(DEMO_USER_LOGIN);
    expect(setCookie).toHaveBeenCalledTimes(1);

    const [cookieResponse, cookieName, sessionId, options] = setCookie.mock
      .calls[0] as [unknown, string, string, Record<string, unknown>];
    expect(cookieResponse).toBe(response);
    expect(cookieName).toBe(SESSION_COOKIE_NAME);
    expect(typeof sessionId).toBe("string");
    expect(options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
    expect(sessionService.findSession(sessionId)?.userId).toBe(result.user.id);
  });

  it("replaces the previous session on a new login", () => {
    const firstResponse = {};
    controller.login(
      { login: DEMO_USER_LOGIN, password: DEMO_USER_PASSWORD },
      undefined,
      firstResponse,
    );
    const firstSessionId = setCookie.mock.calls[0][2] as string;

    const secondResponse = {};
    controller.login(
      { login: DEMO_USER_LOGIN, password: DEMO_USER_PASSWORD },
      firstSessionId,
      secondResponse,
    );

    expect(sessionService.findSession(firstSessionId)).toBeNull();
    const secondSessionId = setCookie.mock.calls[1][2] as string;
    expect(sessionService.findSession(secondSessionId)).not.toBeNull();
  });

  it("clears the session cookie on logout", () => {
    const response = {};
    controller.login(
      { login: DEMO_USER_LOGIN, password: DEMO_USER_PASSWORD },
      undefined,
      response,
    );
    const sessionId = setCookie.mock.calls[0][2] as string;

    controller.logout(sessionId, response);

    expect(sessionService.findSession(sessionId)).toBeNull();
    expect(clearCookie).toHaveBeenCalledWith(response, SESSION_COOKIE_NAME, {
      path: "/",
    });
  });
});
