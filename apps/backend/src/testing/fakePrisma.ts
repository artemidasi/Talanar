import { randomUUID } from "node:crypto";

import { Prisma } from "../generated/prisma/client.js";

type UserRow = {
  id: string;
  login: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

type AuthSessionRow = {
  idHash: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
};

type SessionFormat = "oneShot" | "campaign";

type GameSessionRow = {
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

type SessionPlayerRow = {
  id: string;
  sessionId: string;
  userId: string;
  joinedAt: Date;
};

export const createFakePrisma = () => {
  const users = new Map<string, UserRow>();
  const authSessions = new Map<string, AuthSessionRow>();
  const gameSessions = new Map<string, GameSessionRow>();
  const sessionPlayers = new Map<string, SessionPlayerRow>();
  let lastTimestamp = 0;

  const nextTimestamp = (): Date => {
    lastTimestamp = Math.max(Date.now(), lastTimestamp + 1);
    return new Date(lastTimestamp);
  };

  const findUser = (where: {
    id?: string;
    login?: string;
    email?: string;
  }): UserRow | null => {
    for (const user of users.values()) {
      if (where.id !== undefined && user.id === where.id) {
        return user;
      }
      if (where.login !== undefined && user.login === where.login) {
        return user;
      }
      if (where.email !== undefined && user.email === where.email) {
        return user;
      }
    }
    return null;
  };

  const createUser = (data: {
    login: string;
    email: string;
    passwordHash: string;
  }): UserRow => {
    if (findUser({ login: data.login })) {
      throw new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed",
        {
          code: "P2002",
          clientVersion: "7.10.1",
        },
      );
    }

    if (findUser({ email: data.email })) {
      throw new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed",
        {
          code: "P2002",
          clientVersion: "7.10.1",
        },
      );
    }

    const user: UserRow = {
      id: randomUUID(),
      login: data.login,
      email: data.email,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
    };
    users.set(user.id, user);
    return user;
  };

  const withPlayers = (session: GameSessionRow) => ({
    ...session,
    players: [...sessionPlayers.values()]
      .filter((player) => player.sessionId === session.id)
      .toSorted((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime())
      .map((player) => ({
        userId: player.userId,
        joinedAt: player.joinedAt,
        user: { login: users.get(player.userId)?.login ?? "" },
      })),
  });

  return {
    users,
    user: {
      findUnique: async ({
        where,
      }: {
        where: { id?: string; login?: string; email?: string };
      }) => findUser(where),
      create: async ({
        data,
      }: {
        data: { login: string; email: string; passwordHash: string };
      }) => createUser(data),
      upsert: async ({
        where,
        create,
      }: {
        where: { login: string };
        update?: Record<string, never>;
        create: { login: string; email: string; passwordHash: string };
      }) => findUser(where) ?? createUser(create),
    },
    authSession: {
      create: async ({
        data,
      }: {
        data: { idHash: string; userId: string; expiresAt: Date };
      }) => {
        const session: AuthSessionRow = { ...data, createdAt: new Date() };
        authSessions.set(session.idHash, session);
        return session;
      },
      findUnique: async ({ where }: { where: { idHash: string } }) =>
        authSessions.get(where.idHash) ?? null,
      deleteMany: async ({ where }: { where: { idHash: string } }) => {
        const existed = authSessions.delete(where.idHash);
        return { count: existed ? 1 : 0 };
      },
    },
    session: {
      create: async ({
        data,
      }: {
        data: {
          masterId: string;
          format: SessionFormat;
          title: string;
          description: string;
          maxPlayers: number;
          plannedSessions: number | null;
          startDate: Date;
          endDate: Date | null;
        };
      }) => {
        const now = nextTimestamp();
        const session: GameSessionRow = {
          id: randomUUID(),
          ...data,
          createdAt: now,
          updatedAt: now,
        };
        gameSessions.set(session.id, session);
        return withPlayers(session);
      },
      findMany: async ({
        where,
        orderBy,
      }: {
        where?: { masterId?: string };
        orderBy?: { createdAt?: "asc" | "desc"; startDate?: "asc" | "desc" };
      } = {}) => {
        const sessions = [...gameSessions.values()].filter(
          (session) =>
            where?.masterId === undefined ||
            session.masterId === where.masterId,
        );

        if (orderBy?.startDate) {
          const direction = orderBy.startDate === "desc" ? -1 : 1;
          return sessions
            .toSorted(
              (a, b) =>
                (a.startDate.getTime() - b.startDate.getTime()) * direction,
            )
            .map(withPlayers);
        }

        if (orderBy?.createdAt) {
          const direction = orderBy.createdAt === "desc" ? -1 : 1;
          return sessions
            .toSorted(
              (a, b) =>
                (a.createdAt.getTime() - b.createdAt.getTime()) * direction,
            )
            .map(withPlayers);
        }

        return sessions.map(withPlayers);
      },
      findFirst: async ({
        where,
      }: {
        where: { id: string; masterId?: string };
      }) => {
        const session = gameSessions.get(where.id);
        return (
          (session &&
          (where.masterId === undefined || session.masterId === where.masterId)
            ? withPlayers(session)
            : null) ?? null
        );
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<
          Omit<GameSessionRow, "id" | "masterId" | "createdAt" | "updatedAt">
        >;
      }) => {
        const existing = gameSessions.get(where.id);

        if (!existing) {
          throw new Prisma.PrismaClientKnownRequestError(
            "Record to update not found.",
            {
              code: "P2025",
              clientVersion: "7.10.1",
            },
          );
        }

        const updated: GameSessionRow = {
          ...existing,
          ...data,
          updatedAt: nextTimestamp(),
        };
        gameSessions.set(updated.id, updated);
        return withPlayers(updated);
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const existing = gameSessions.get(where.id);

        if (!existing) {
          throw new Prisma.PrismaClientKnownRequestError(
            "Record to delete does not exist.",
            {
              code: "P2025",
              clientVersion: "7.10.1",
            },
          );
        }

        gameSessions.delete(where.id);
        for (const player of sessionPlayers.values()) {
          if (player.sessionId === where.id) {
            sessionPlayers.delete(player.id);
          }
        }
        return withPlayers(existing);
      },
    },
    sessionPlayer: {
      create: async ({
        data,
      }: {
        data: { sessionId: string; userId: string };
      }) => {
        const exists = [...sessionPlayers.values()].some(
          (player) =>
            player.sessionId === data.sessionId &&
            player.userId === data.userId,
        );

        if (exists) {
          throw new Prisma.PrismaClientKnownRequestError(
            "Unique constraint failed",
            {
              code: "P2002",
              clientVersion: "7.10.1",
            },
          );
        }

        const player: SessionPlayerRow = {
          id: randomUUID(),
          ...data,
          joinedAt: nextTimestamp(),
        };
        sessionPlayers.set(player.id, player);
        return player;
      },
    },
  };
};
