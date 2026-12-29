import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  SESSION_ERROR_CODES,
  getPlannedSessionsValidationError,
  getSessionDatesValidationError,
} from "@talanar/contracts/sessions";
import type { Session, SessionFormat } from "@talanar/contracts/sessions";

import { requireOwnedResource } from "../common/ownership.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type { CreateSessionDto } from "./dto/createSession.dto.js";
import type { UpdateSessionDto } from "./dto/updateSession.dto.js";
import { getSessionValidationMessage } from "./sessions.validation.js";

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
};

const toDateOnlyValue = (value: string): Date =>
  new Date(`${value}T00:00:00.000Z`);

const toDateOnlyString = (value: Date): string =>
  value.toISOString().slice(0, 10);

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
    });

    return this.toSession(session);
  }

  async listSessions(masterId: string): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      where: { masterId },
      orderBy: { createdAt: "desc" },
    });

    return sessions.map((session) => this.toSession(session));
  }

  async listPublicSessions(): Promise<Session[]> {
    const sessions = await this.prisma.session.findMany({
      orderBy: { startDate: "asc" },
    });

    return sessions.map((session) => this.toSession(session));
  }

  async findSession(masterId: string, sessionId: string): Promise<Session> {
    const session = await this.findOwnedSessionRecord(masterId, sessionId);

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
    });

    return this.toSession(session);
  }

  private async findOwnedSessionRecord(
    masterId: string,
    sessionId: string,
  ): Promise<SessionRecord> {
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId },
    });

    return requireOwnedResource(
      session,
      (record) => record.masterId,
      masterId,
      () =>
        new NotFoundException({
          code: SESSION_ERROR_CODES.notFound,
          message: "Session not found",
        }),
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
      createdAt: session.createdAt.toISOString(),
      updatedAt: session.updatedAt.toISOString(),
    };
  }
}
