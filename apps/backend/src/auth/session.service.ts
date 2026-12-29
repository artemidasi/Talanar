import { randomBytes } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { PrismaService } from "../prisma/prisma.service.js";
import { SESSION_TTL_SECONDS } from "./auth.constants.js";
import type { SessionRecord } from "./auth.types.js";
import { hashSessionId } from "./auth.utils.js";

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(userId: string): Promise<string> {
    const sessionId = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

    await this.prisma.authSession.create({
      data: {
        idHash: hashSessionId(sessionId),
        userId,
        expiresAt,
      },
    });

    return sessionId;
  }

  async findSession(sessionId: string): Promise<SessionRecord | null> {
    const idHash = hashSessionId(sessionId);
    const session = await this.prisma.authSession.findUnique({
      where: { idHash },
    });

    if (!session) {
      return null;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await this.prisma.authSession.deleteMany({ where: { idHash } });
      return null;
    }

    return { userId: session.userId, expiresAt: session.expiresAt };
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.prisma.authSession.deleteMany({
      where: { idHash: hashSessionId(sessionId) },
    });
  }
}
