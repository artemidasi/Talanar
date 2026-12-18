import { DEMO_USER_LOGIN, DEMO_USER_PASSWORD } from "./auth.constants.js";
import { AuthService } from "./auth.service.js";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { ConflictException, UnauthorizedException } from "@nestjs/common";

describe("AuthService", () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("logs in the seeded demo user", () => {
    const user = authService.login({
      login: DEMO_USER_LOGIN.toUpperCase(),
      password: DEMO_USER_PASSWORD,
    });

    expect(user.login).toBe(DEMO_USER_LOGIN);
    expect(user.id).toBeTruthy();
    expect(authService.findById(user.id)).toEqual(user);
  });

  it("rejects an invalid password", () => {
    expect(() =>
      authService.login({ login: DEMO_USER_LOGIN, password: "wrong-password" }),
    ).toThrow(UnauthorizedException);
  });

  it("registers a new user and rejects a duplicate login", () => {
    const user = authService.register({
      login: "New_Player",
      password: "secret123",
    });

    expect(user.login).toBe("new_player");
    expect(() =>
      authService.register({ login: "new_player", password: "secret123" }),
    ).toThrow(ConflictException);
  });

  it("does not store the password in plain text", () => {
    authService.register({ login: "hash_check", password: "secret123" });

    const storedUser = authService["usersByLogin"].get("hash_check");
    expect(storedUser?.passwordHash).not.toContain("secret123");
    expect(storedUser?.passwordHash).toContain(":");
  });
});
