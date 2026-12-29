import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  SESSION_ERROR_CODES,
  getPlannedSessionsValidationError,
  getSessionDatesValidationError,
} from "@talanar/contracts/sessions";
import type { Session, SessionFormat } from "@talanar/contracts/sessions";

import { normalizeLogin } from "../auth/auth.utils.js";
import { requireOwnedResource } from "../common/ownership.js";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { AddSessionPlayerDto } from "./dto/addSessionPlayer.dto.js";
import type { CreateSessionDto } from "./dto/createSession.dto.js";
import type { UpdateSessionDto } from "./dto/updateSession.dto.js";
import { getSessionValidationMessage } from "./sessions.validation.js";

type SessionPlayerRecord = {
  userId: string;
  joinedAt: Date;
  user: { login: string };
};

type SessionRecord = {
  id: string;
  masterId: string;
  format: SessionFormat;
  title: string;
  description: string;
  maxPlayers: number;
  plannedSessions: number | null;
  startDate: Date;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  players: SessionPlayerRecord[];
};

const sessionPlayersInclude = {
  players: {
    orderBy: { joinedAt: "asc" },
    select: {
      userId: true,
      joinedAt: true,
      user: { select: { login: true } },
    },
  },
} satisfies Prisma.SessionInclude;

const toDateOnlyValue = (value: string): Date =>
  new Date(`${value}T00:00:00.000Z`);

const toDateOnlyString = (value: Date): string =>
  value.toISOString().slice(0, 10);

const notFoundError = (code: string, message: string): NotFoundException =>
  new NotFoundException({ code, message });

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(
    masterId: string,
    dto: CreateSessionDto,
  ): Promise<Session> {
    const plannedSessions = this.resolvePlannedSessions(
      dto.format,
      dto.plannedSessions,
    );
    const { startDate, endDate } = this.resolveDates(
      dto.startDate,
      dto.endDate,
    );

    const session = await this.prisma.session.create({
      data: {
        masterId,
        format: dto.format,
        title: dto.title.trim(),
        description: dto.description.trim(),
        maxPlayers: dto.maxPlayers,
        plannedSessions,
        startDate,
        endDate,
      },
      include: sessionPlayersInclude,
    });

    return this.toSession(session);
  }

  async listSessions(masterId: string): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      where: { masterId },
      orderBy: { createdAt: "desc" },
      include: sessionPlayersInclude,
    });

    return sessions.map((session) => this.toSession(session));
  }

  async listPublicSessions(): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      orderBy: { startDate: "asc" },
      include: sessionPlayersInclude,
    });

    return sessions.map((session) => this.toSession(session));
  }

  async findSession(masterId: string, sessionId: string): Promise<Session> {
    const session = await this.findOwnedSessionRecord(masterId, sessionId);

    return this.toSession(session);
  }

  async findPublicSession(sessionId: string): Promise<Session> {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId },
      include: sessionPlayersInclude,
    });

    if (!session) {
      throw notFoundError(SESSION_ERROR_CODES.notFound, "Session not found");
    }

    return this.toSession(session);
  }

  async updateSession(
    masterId: string,
    sessionId: string,
    dto: UpdateSessionDto,
  ): Promise<Session> {
    const existingSession = await this.findOwnedSessionRecord(
      masterId,
      sessionId,
    );
    const plannedSessions = this.resolvePlannedSessions(
      dto.format,
      dto.plannedSessions,
    );
    const { startDate, endDate } = this.resolveDates(
      dto.startDate,
      dto.endDate,
    );

    const session = await this.prisma.session.update({
      where: { id: existingSession.id },
      data: {
        format: dto.format,
        title: dto.title.trim(),
        description: dto.description.trim(),
        maxPlayers: dto.maxPlayers,
        plannedSessions,
        startDate,
        endDate,
      },
      include: sessionPlayersInclude,
    });

    return this.toSession(session);
  }

  async deleteSession(masterId: string, sessionId: string): Promise<void> {
    const session = await this.findOwnedSessionRecord(masterId, sessionId);

    await this.prisma.session.delete({ where: { id: session.id } });
  }

  async addPlayer(
    masterId: string,
    sessionId: string,
    dto: AddSessionPlayerDto,
  ): Promise<Session> {
    const session = await this.findOwnedSessionRecord(masterId, sessionId);
    const login = normalizeLogin(dto.login);
    const playerUser = await this.prisma.user.findUnique({ where: { login } });

    if (!playerUser) {
      throw notFoundError(
        SESSION_ERROR_CODES.playerNotFound,
        "Player not found",
      );
    }

    if (playerUser.id === masterId) {
      throw new BadRequestException({
        code: SESSION_ERROR_CODES.playerIsMaster,
        message: "Session master cannot join as a player",
      });
    }

    if (session.players.some((player) => player.userId === playerUser.id)) {
      throw this.playerAlreadyJoinedError();
    }

    if (session.players.length >= session.maxPlayers) {
      throw new ConflictException({
        code: SESSION_ERROR_CODES.playersLimitReached,
        message: "Players limit reached",
      });
    }

    try {
      await this.prisma.sessionPlayer.create({
        data: {
          sessionId: session.id,
          userId: playerUser.id,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw this.playerAlreadyJoinedError();
      }

      throw error;
    }

    const updatedSession = await this.findOwnedSessionRecord(
      masterId,
      session.id,
    );

    return this.toSession(updatedSession);
  }

  private playerAlreadyJoinedError(): ConflictException {
    return new ConflictException({
      code: SESSION_ERROR_CODES.playerAlreadyJoined,
      message: "Player already joined the session",
    });
  }

  private async findOwnedSessionRecord(
    masterId: string,
    sessionId: string,
  ): Promise<SessionRecord> {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId },
      include: sessionPlayersInclude,
    });

    return requireOwnedResource(
      session,
      (record) => record.masterId,
      masterId,
      () => notFoundError(SESSION_ERROR_CODES.notFound, "Session not found"),
    );
  }

  private resolvePlannedSessions(
    format: SessionFormat,
    plannedSessions: number | null,
  ): number | null {
    const errorCode = getPlannedSessionsValidationError(
      format,
      plannedSessions,
    );

    if (errorCode) {
      throw this.validationError(errorCode);
    }

    return format === "campaign" ? plannedSessions : null;
  }

  private resolveDates(
    startDate: string,
    endDate: string | null,
  ): { startDate: Date; endDate: Date | null } {
    const normalizedStartDate = startDate.trim();
    const normalizedEndDate =
      endDate === null || endDate.trim() === "" ? null : endDate.trim();
    const errorCode = getSessionDatesValidationError(
      normalizedStartDate,
      normalizedEndDate,
    );

    if (errorCode) {
      throw this.validationError(errorCode);
    }

    return {
      startDate: toDateOnlyValue(normalizedStartDate),
      endDate:
        normalizedEndDate === null ? null : toDateOnlyValue(normalizedEndDate),
    };
  }

  private validationError(code: string): BadRequestException {
    return new BadRequestException({
      code: SESSION_ERROR_CODES.validationError,
      message: "Validation failed",
      errors: [getSessionValidationMessage(code)],
    });
  }

  private toSession(session: SessionRecord): Session {
    return {
      id: session.id,
      masterId: session.masterId,
      format: session.format,
      title: session.title,
      description: session.description,
      maxPlayers: session.maxPlayers,
      plannedSessions: session.plannedSessions,
      startDate: toDateOnlyString(session.startDate),
      endDate:
        session.endDate === null ? null : toDateOnlyString(session.endDate),
      players: session.players.map((player) => ({
        userId: player.userId,
        login: player.user.login,
        joinedAt: player.joinedAt.toISOString(),
      })),
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    };
  }
}
