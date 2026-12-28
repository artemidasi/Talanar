import "reflect-metadata";
import { describe, expect, it } from "@jest/globals";
import {
  loginRequestSchema,
  registerRequestSchema,
} from "@talanar/contracts/auth";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";

type DtoClass = new () => object;

const isValidDto = async (
  dtoClass: DtoClass,
  payload: Record<string, unknown>,
): Promise<boolean> => {
  const errors = await validate(plainToInstance(dtoClass, payload), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  return errors.length === 0;
};

const getDtoMessages = async (
  dtoClass: DtoClass,
  payload: Record<string, unknown>,
): Promise<string[]> => {
  const errors = await validate(plainToInstance(dtoClass, payload), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  return errors.flatMap((error) => Object.values(error.constraints ?? {}));
};

const registerCases: { payload: Record<string, unknown>; valid: boolean }[] = [
  {
    payload: {
      login: "new_hero",
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: true,
  },
  {
    payload: {
      login: "",
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: {
      login: "ab",
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: {
      login: "a".repeat(33),
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: {
      login: "bad-login",
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: { login: "new_hero", email: "", password: "secret123" },
    valid: false,
  },
  {
    payload: {
      login: "new_hero",
      email: "not-an-email",
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: {
      login: "new_hero",
      email: `${"a".repeat(243)}@example.com`,
      password: "secret123",
    },
    valid: false,
  },
  {
    payload: { login: "new_hero", email: "new.hero@example.com", password: "" },
    valid: false,
  },
  {
    payload: {
      login: "new_hero",
      email: "new.hero@example.com",
      password: "12345",
    },
    valid: false,
  },
  {
    payload: {
      login: "new_hero",
      email: "new.hero@example.com",
      password: "a".repeat(65),
    },
    valid: false,
  },
  {
    payload: {
      login: "new_hero",
      email: "new.hero@example.com",
      password: "secret123",
      extra: true,
    },
    valid: false,
  },
  {
    payload: { login: "new_hero", password: "secret123" },
    valid: false,
  },
  {
    payload: {
      login: 42,
      email: "new.hero@example.com",
      password: "secret123",
    },
    valid: false,
  },
];

const loginCases: { payload: Record<string, unknown>; valid: boolean }[] = [
  { payload: { login: "master", password: "talanar123" }, valid: true },
  { payload: { login: "", password: "talanar123" }, valid: false },
  { payload: { login: "master", password: "" }, valid: false },
  {
    payload: { login: "master", password: "talanar123", extra: true },
    valid: false,
  },
];

describe("Auth validation contract", () => {
  it.each(registerCases)(
    "keeps RegisterDto and registerRequestSchema in sync: $payload",
    async ({ payload, valid }) => {
      expect(registerRequestSchema.safeParse(payload).success).toBe(valid);
      expect(await isValidDto(RegisterDto, payload)).toBe(valid);
    },
  );

  it.each(loginCases)(
    "keeps LoginDto and loginRequestSchema in sync: $payload",
    async ({ payload, valid }) => {
      expect(loginRequestSchema.safeParse(payload).success).toBe(valid);
      expect(await isValidDto(LoginDto, payload)).toBe(valid);
    },
  );

  it("returns clear messages from the shared validation codes", async () => {
    expect(
      await getDtoMessages(RegisterDto, {
        login: "bad-login",
        email: "not-an-email",
        password: "12345",
      }),
    ).toEqual([
      "login must contain only letters, digits and underscore",
      "email must be a valid email address",
      "password must be between 6 and 64 characters",
    ]);
  });
});
