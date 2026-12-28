import { describe, expect, it } from "@jest/globals";

import type { PrismaService } from "../prisma/prisma.service.js";
import { createFakePrisma } from "../testing/fakePrisma.js";
import { SESSION_TTL_SECONDS } from "./auth.constants.js";
import { SessionService } from "./session.service.js";

const createSessionService = () => {
  const prisma = createFakePrisma();
  return new SessionService(prisma as unknown as PrismaService);
};

describe("SessionService", () => {
  it("creates, finds and deletes a session", async () => {
    const sessionService = createSessionService();
    const sessionId = await sessionService.createSession("user-1");
    const session = await sessionService.findSession(sessionId);

    expect(session?.userId).toBe("user-1");
    expect(session?.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(session?.expiresAt.getTime()).toBeLessThanOrEqual(
      Date.now() + SESSION_TTL_SECONDS * 1000 + 1000,
    );

    await sessionService.deleteSession(sessionId);
    expect(await sessionService.findSession(sessionId)).toBeNull();
  });

  it("returns null for an unknown session", async () => {
    const sessionService = createSessionService();
    expect(await sessionService.findSession("unknown-session")).toBeNull();
  });
});
