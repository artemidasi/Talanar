import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";

import type { AuthUser } from "@talanar/contracts/auth";
import {
  SESSION_CONTROLLER_PATH,
  SESSION_ROUTE_SEGMENTS,
} from "@talanar/contracts/sessions";
import type {
  SessionResponse,
  SessionsResponse,
} from "@talanar/contracts/sessions";

import { CurrentUser } from "../auth/decorators/currentUser.decorator.js";
import { SessionAuthGuard } from "../auth/guards/sessionAuth.guard.js";
import { AddSessionPlayerDto } from "./dto/addSessionPlayer.dto.js";
import { CreateSessionDto } from "./dto/createSession.dto.js";
import { UpdateSessionDto } from "./dto/updateSession.dto.js";
import { SessionsService } from "./sessions.service.js";

@Controller(SESSION_CONTROLLER_PATH)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  @UseGuards(SessionAuthGuard)
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateSessionDto,
  ): Promise<SessionResponse> {
    const session = await this.sessionsService.createSession(user.id, dto);

    return { session };
  }

  @Get()
  @UseGuards(SessionAuthGuard)
  async list(@CurrentUser() user: AuthUser): Promise<SessionsResponse> {
    const sessions = await this.sessionsService.listSessions(user.id);

    return { sessions };
  }

  @Get(SESSION_ROUTE_SEGMENTS.publicList)
  async listPublic(): Promise<SessionsResponse> {
    const sessions = await this.sessionsService.listPublicSessions();

    return { sessions };
  }

  @Get(SESSION_ROUTE_SEGMENTS.publicDetail)
  async publicDetail(
    @Param("id", ParseUUIDPipe) sessionId: string,
  ): Promise<SessionResponse> {
    const session = await this.sessionsService.findPublicSession(sessionId);

    return { session };
  }

  @Get(SESSION_ROUTE_SEGMENTS.detail)
  @UseGuards(SessionAuthGuard)
  async detail(
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) sessionId: string,
  ): Promise<SessionResponse> {
    const session = await this.sessionsService.findSession(user.id, sessionId);

    return { session };
  }

  @Put(SESSION_ROUTE_SEGMENTS.detail)
  @UseGuards(SessionAuthGuard)
  async update(
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) sessionId: string,
    @Body() dto: UpdateSessionDto,
  ): Promise<SessionResponse> {
    const session = await this.sessionsService.updateSession(
      user.id,
      sessionId,
      dto,
    );

    return { session };
  }

  @Delete(SESSION_ROUTE_SEGMENTS.detail)
  @UseGuards(SessionAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) sessionId: string,
  ): Promise<void> {
    await this.sessionsService.deleteSession(user.id, sessionId);
  }

  @Post(SESSION_ROUTE_SEGMENTS.players)
  @UseGuards(SessionAuthGuard)
  async addPlayer(
    @CurrentUser() user: AuthUser,
    @Param("id", ParseUUIDPipe) sessionId: string,
    @Body() dto: AddSessionPlayerDto,
  ): Promise<SessionResponse> {
    const session = await this.sessionsService.addPlayer(
      user.id,
      sessionId,
      dto,
    );

    return { session };
  }
}
