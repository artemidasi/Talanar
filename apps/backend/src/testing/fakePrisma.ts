import { randomUUID } from "node:crypto";

import { Prisma } from "../generated/prisma/client.js";

type UserRow = {
  id: string;
  login: string;
  passwordHash: string;
  createdAt: Date;
};

type SessionRow = {
  idHash: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
};

export function createFakePrisma() {
  const users = new Map<string, UserRow>();
  const sessions = new Map<string, SessionRow>();

  const findUser = (where: { id?: string; login?: string }): UserRow | null => {
    for (const user of users.values()) {
      if (where.id !== undefined && user.id === where.id) {
        return user;
      }
      if (where.login !== undefined && user.login === where.login) {
        return user;
      }
    }
    return null;
  };

  const createUser = (data: {
    login: string;
    passwordHash: string;
  }): UserRow => {
    if (findUser({ login: data.login })) {
      throw new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed",
        { code: "P2002", clientVersion: "7.10.1" },
      );
    }

    const user: UserRow = {
      id: randomUUID(),
      login: data.login,
      passwordHash: data.passwordHash,
      createdAt: new Date(),
    };
    users.set(user.id, user);
    return user;
  };

  return {
    users,
    user: {
      findUnique: async ({
        where,
      }: {
        where: { id?: string; login?: string };
      }) => findUser(where),
      create: async ({
        data,
      }: {
        data: { login: string; passwordHash: string };
      }) => createUser(data),
      upsert: async ({
        where,
        create,
      }: {
        where: { login: string };
        create: { login: string; passwordHash: string };
      }) => findUser(where) ?? createUser(create),
    },
    session: {
      create: async ({
        data,
      }: {
        data: { idHash: string; userId: string; expiresAt: Date };
      }) => {
        const session: SessionRow = { ...data, createdAt: new Date() };
        sessions.set(session.idHash, session);
        return session;
      },
      findUnique: async ({ where }: { where: { idHash: string } }) =>
        sessions.get(where.idHash) ?? null,
      deleteMany: async ({ where }: { where: { idHash: string } }) => {
        const existed = sessions.delete(where.idHash);
        return { count: existed ? 1 : 0 };
      },
    },
  };
}
