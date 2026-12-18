import { randomBytes } from "node:crypto";

import { SESSION_TTL_SECONDS } from "./auth.constants.js";
import type { SessionRecord } from "./auth.types.js";
import { hashSessionId } from "./auth.utils.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SessionService {
  private readonly sessions = new Map<string, SessionRecord>();

  createSession(userId: string): string {
    const sessionId = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

    this.sessions.set(hashSessionId(sessionId), { userId, expiresAt });

    return sessionId;
  }

  findSession(sessionId: string): SessionRecord | null {
    const sessionKey = hashSessionId(sessionId);
    const session = this.sessions.get(sessionKey);

    if (!session) {
      return null;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      this.sessions.delete(sessionKey);
      return null;
    }

    return session;
  }

  deleteSession(sessionId: string): void {
    this.sessions.delete(hashSessionId(sessionId));
  }
}
