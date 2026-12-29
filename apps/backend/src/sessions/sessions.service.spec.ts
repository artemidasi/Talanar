import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";

import { describe, expect, it } from "@jest/globals";

import type { PrismaService } from "../prisma/prisma.service.js";
import { createFakePrisma } from "../testing/fakePrisma.js";
import type { CreateSessionDto } from "./dto/createSession.dto.js";
import { SessionsService } from "./sessions.service.js";

const createSessionsService = () => {
  const prisma = createFakePrisma();
  return new SessionsService(prisma as unknown as PrismaService);
};

const createDto = (
  overrides: Partial<CreateSessionDto> = {},
): CreateSessionDto => ({
  format: "oneShot",
  title: "  Shadows of the Old City  ",
  description: "  A short adventure  ",
  maxPlayers: 4,
  plannedSessions: null,
  startDate: "2027-01-10",
  endDate: null,
  ...overrides,
});

describe("SessionsService", () => {
  it("creates a one-shot session without planned sessions", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto(),
    );

    expect(session.id).toBeTruthy();
    expect(session.masterId).toBe("master-1");
    expect(session.format).toBe("oneShot");
    expect(session.title).toBe("Shadows of the Old City");
    expect(session.description).toBe("A short adventure");
    expect(session.maxPlayers).toBe(4);
    expect(session.plannedSessions).toBeNull();
    expect(session.startDate).toBe("2027-01-10");
    expect(session.endDate).toBeNull();
    expect(new Date(session.createdAt).toString()).not.toBe("Invalid Date");
  });

  it("creates a campaign session with planned sessions", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto({
        format: "campaign",
        plannedSessions: 6,
        endDate: "2027-03-01",
      }),
    );

    expect(session.format).toBe("campaign");
    expect(session.plannedSessions).toBe(6);
    expect(session.startDate).toBe("2027-01-10");
    expect(session.endDate).toBe("2027-03-01");
  });

  it("trims spaces in start and end dates", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto({
        startDate: " 2027-01-10 ",
        endDate: " 2027-03-01 ",
      }),
    );

    expect(session.startDate).toBe("2027-01-10");
    expect(session.endDate).toBe("2027-03-01");
  });

  it("treats a whitespace-only end date as empty", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto({ startDate: " 2027-01-10 ", endDate: "   " }),
    );

    expect(session.startDate).toBe("2027-01-10");
    expect(session.endDate).toBeNull();
  });

  it("rejects a campaign without planned sessions", async () => {
    const sessionsService = createSessionsService();

    await expect(
      sessionsService.createSession(
        "master-1",
        createDto({ format: "campaign", plannedSessions: null }),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("rejects planned sessions for a one-shot", async () => {
    const sessionsService = createSessionsService();

    await expect(
      sessionsService.createSession(
        "master-1",
        createDto({ format: "oneShot", plannedSessions: 4 }),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("rejects an end date before the start date", async () => {
    const sessionsService = createSessionsService();

    await expect(
      sessionsService.createSession(
        "master-1",
        createDto({ endDate: "2027-01-09" }),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it("lists only the master's sessions newest first", async () => {
    const sessionsService = createSessionsService();
    const first = await sessionsService.createSession(
      "master-1",
      createDto({ title: "First session" }),
    );
    const second = await sessionsService.createSession(
      "master-1",
      createDto({ title: "Second session" }),
    );
    await sessionsService.createSession(
      "master-2",
      createDto({ title: "Other master session" }),
    );

    const sessions = await sessionsService.listSessions("master-1");

    expect(sessions.map((session) => session.title)).toEqual([
      second.title,
      first.title,
    ]);
  });

  it("lists public sessions of all masters by start date", async () => {
    const sessionsService = createSessionsService();
    await sessionsService.createSession(
      "master-1",
      createDto({ title: "Later", startDate: "2027-02-01" }),
    );
    await sessionsService.createSession(
      "master-2",
      createDto({ title: "Earlier", startDate: "2027-01-01" }),
    );

    const sessions = await sessionsService.listPublicSessions();

    expect(sessions.map((session) => session.title)).toEqual([
      "Earlier",
      "Later",
    ]);
  });

  it("returns a session only to its master", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto(),
    );

    expect((await sessionsService.findSession("master-1", session.id)).id).toBe(
      session.id,
    );

    await expect(
      sessionsService.findSession("master-2", session.id),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("updates a session only for its master", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto(),
    );

    const updated = await sessionsService.updateSession(
      "master-1",
      session.id,
      createDto({
        format: "campaign",
        plannedSessions: 6,
        title: "  Updated title  ",
        startDate: " 2027-02-01 ",
        endDate: " 2027-04-01 ",
      }),
    );

    expect(updated.id).toBe(session.id);
    expect(updated.masterId).toBe("master-1");
    expect(updated.format).toBe("campaign");
    expect(updated.plannedSessions).toBe(6);
    expect(updated.title).toBe("Updated title");
    expect(updated.startDate).toBe("2027-02-01");
    expect(updated.endDate).toBe("2027-04-01");

    await expect(
      sessionsService.updateSession(
        "master-2",
        session.id,
        createDto({ title: "Hijacked title" }),
      ),
    ).rejects.toBeInstanceOf(NotFoundException);

    const stored = await sessionsService.findSession("master-1", session.id);
    expect(stored.title).toBe("Updated title");
    expect(stored.format).toBe("campaign");
  });

  it("deletes a session only for its master", async () => {
    const sessionsService = createSessionsService();
    const session = await sessionsService.createSession(
      "master-1",
      createDto(),
    );

    await expect(
      sessionsService.deleteSession("master-2", session.id),
    ).rejects.toBeInstanceOf(NotFoundException);

    await sessionsService.deleteSession("master-1", session.id);

    await expect(
      sessionsService.findSession("master-1", session.id),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("returns a public session with its players", async () => {
    const prisma = createFakePrisma();
    const sessionsService = new SessionsService(
      prisma as unknown as PrismaService,
    );
    const session = await sessionsService.createSession(
      "master-1",
      createDto(),
    );

    const publicSession = await sessionsService.findPublicSession(session.id);

    expect(publicSession.id).toBe(session.id);
    expect(publicSession.players).toEqual([]);

    await expect(
      sessionsService.findPublicSession("missing-session"),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("adds an authorized user to a session as a player", async () => {
    const prisma = createFakePrisma();
    const sessionsService = new SessionsService(
      prisma as unknown as PrismaService,
    );
    const master = await prisma.user.upsert({
      where: { login: "master-1" },
      update: {},
      create: {
        login: "master-1",
        email: "master-1@example.com",
        passwordHash: "hash",
      },
    });
    await prisma.user.upsert({
      where: { login: "player" },
      update: {},
      create: {
        login: "player",
        email: "player@example.com",
        passwordHash: "hash",
      },
    });
    const session = await sessionsService.createSession(master.id, createDto());

    const updated = await sessionsService.addPlayer(master.id, session.id, {
      login: "  Player ",
    });

    expect(updated.players).toHaveLength(1);
    expect(updated.players[0]?.login).toBe("player");
    expect(new Date(updated.players[0]?.joinedAt ?? "").toString()).not.toBe(
      "Invalid Date",
    );

    await expect(
      sessionsService.addPlayer(master.id, session.id, { login: "player" }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(
      sessionsService.addPlayer(master.id, session.id, { login: "master-1" }),
    ).rejects.toMatchObject({
      response: { code: "SESSION_PLAYER_IS_MASTER" },
    });
    await expect(
      sessionsService.addPlayer(master.id, session.id, { login: "unknown" }),
    ).rejects.toMatchObject({
      response: { code: "SESSION_PLAYER_NOT_FOUND" },
    });
    await expect(
      sessionsService.addPlayer("other-master", session.id, {
        login: "player",
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects adding a player when the session is full", async () => {
    const prisma = createFakePrisma();
    const sessionsService = new SessionsService(
      prisma as unknown as PrismaService,
    );
    await prisma.user.upsert({
      where: { login: "player-one" },
      update: {},
      create: {
        login: "player-one",
        email: "player-one@example.com",
        passwordHash: "hash",
      },
    });
    await prisma.user.upsert({
      where: { login: "player-two" },
      update: {},
      create: {
        login: "player-two",
        email: "player-two@example.com",
        passwordHash: "hash",
      },
    });
    const session = await sessionsService.createSession(
      "master-1",
      createDto({ maxPlayers: 1 }),
    );

    await sessionsService.addPlayer("master-1", session.id, {
      login: "player-one",
    });

    await expect(
      sessionsService.addPlayer("master-1", session.id, {
        login: "player-two",
      }),
    ).rejects.toMatchObject({
      response: { code: "SESSION_PLAYERS_LIMIT_REACHED" },
    });
  });
});
