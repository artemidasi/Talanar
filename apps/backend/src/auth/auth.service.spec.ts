import { ConflictException, UnauthorizedException } from "@nestjs/common";

import { describe, expect, it } from "@jest/globals";

import type { PrismaService } from "../prisma/prisma.service.js";
import { createFakePrisma } from "../testing/fakePrisma.js";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_LOGIN,
  DEMO_USER_PASSWORD,
} from "./auth.constants.js";
import { AuthService } from "./auth.service.js";

const createAuthService = () => {
  const prisma = createFakePrisma();
  const authService = new AuthService(prisma as unknown as PrismaService);
  return { authService, prisma };
};

describe("AuthService", () => {
  it("logs in the seeded demo user", async () => {
    const { authService } = createAuthService();
    await authService.onModuleInit();

    const user = await authService.login({
      login: DEMO_USER_LOGIN.toUpperCase(),
      password: DEMO_USER_PASSWORD,
    });

    expect(user.login).toBe(DEMO_USER_LOGIN);
    expect(user.email).toBe(DEMO_USER_EMAIL);
    expect(user.id).toBeTruthy();
    expect(await authService.findById(user.id)).toEqual(user);
  });

  it("rejects an invalid password", async () => {
    const { authService } = createAuthService();
    await authService.onModuleInit();

    await expect(
      authService.login({ login: DEMO_USER_LOGIN, password: "wrong-password" }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("registers a new user and rejects a duplicate login", async () => {
    const { authService } = createAuthService();
    const user = await authService.register({
      login: "New_Player",
      email: "Player@Example.com",
      password: "secret123",
    });

    expect(user.login).toBe("new_player");
    expect(user.email).toBe("player@example.com");
    await expect(
      authService.register({
        login: "new_player",
        email: "another@example.com",
        password: "secret123",
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("does not store the password in plain text", async () => {
    const { authService, prisma } = createAuthService();
    const user = await authService.register({
      login: "hash_check",
      password: "secret123",
      email: "hash_check@example.com",
    });

    const storedUser = prisma.users.get(user.id);
    expect(storedUser?.passwordHash).not.toContain("secret123");
    expect(storedUser?.passwordHash).toContain(":");
  });

  it("rejects a duplicate email", async () => {
    const { authService } = createAuthService();
    await authService.register({
      login: "first_player",
      email: "player@example.com",
      password: "secret123",
    });

    await expect(
      authService.register({
        login: "second_player",
        email: "Player@Example.com",
        password: "secret123",
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
