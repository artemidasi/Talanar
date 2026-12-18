import { SESSION_TTL_SECONDS } from "./auth.constants.js";
import { SessionService } from "./session.service.js";
import { describe, expect, it } from "@jest/globals";

describe("SessionService", () => {
  it("creates, finds and deletes a session", () => {
    const sessionService = new SessionService();
    const sessionId = sessionService.createSession("user-1");
    const session = sessionService.findSession(sessionId);

    expect(session?.userId).toBe("user-1");
    expect(session?.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(session?.expiresAt.getTime()).toBeLessThanOrEqual(
      Date.now() + SESSION_TTL_SECONDS * 1000 + 1000,
    );

    sessionService.deleteSession(sessionId);
    expect(sessionService.findSession(sessionId)).toBeNull();
  });

  it("returns null for an unknown session", () => {
    const sessionService = new SessionService();
    expect(sessionService.findSession("unknown-session")).toBeNull();
  });
});
