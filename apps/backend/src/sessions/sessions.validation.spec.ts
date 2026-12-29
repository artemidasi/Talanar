import "reflect-metadata";
import { describe, expect, it } from "@jest/globals";
import {
  addSessionPlayerRequestSchema,
  createSessionRequestSchema,
  updateSessionRequestSchema,
} from "@talanar/contracts/sessions";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { AddSessionPlayerDto } from "./dto/addSessionPlayer.dto.js";
import { CreateSessionDto } from "./dto/createSession.dto.js";
import { UpdateSessionDto } from "./dto/updateSession.dto.js";

const isValidDto = async (
  DtoClass: new () => object,
  payload: Record<string, unknown>,
): Promise<boolean> => {
  const errors = await validate(plainToInstance(DtoClass, payload), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  return errors.length === 0;
};

const validOneShot = {
  format: "oneShot",
  title: "Shadows",
  description: "",
  maxPlayers: 4,
  plannedSessions: null,
  startDate: "2027-01-10",
  endDate: null,
};

const validCampaign = {
  format: "campaign",
  title: "Shadows",
  description: "A long story",
  maxPlayers: 6,
  plannedSessions: 8,
  startDate: "2027-01-10",
  endDate: "2027-06-01",
};

const fieldCases: { payload: Record<string, unknown>; valid: boolean }[] = [
  { payload: validOneShot, valid: true },
  { payload: validCampaign, valid: true },
  { payload: { ...validOneShot, format: "party" }, valid: false },
  { payload: { ...validOneShot, title: "a" }, valid: false },
  { payload: { ...validOneShot, title: "a".repeat(81) }, valid: false },
  {
    payload: { ...validOneShot, description: "a".repeat(601) },
    valid: false,
  },
  { payload: { ...validOneShot, maxPlayers: 9 }, valid: true },
  { payload: { ...validCampaign, plannedSessions: 7 }, valid: true },
  { payload: { ...validCampaign, plannedSessions: 25 }, valid: true },
  { payload: { ...validOneShot, maxPlayers: 0 }, valid: false },
  { payload: { ...validOneShot, maxPlayers: -1 }, valid: false },
  { payload: { ...validOneShot, maxPlayers: 2.5 }, valid: false },
  { payload: { ...validOneShot, maxPlayers: "4" }, valid: false },
  { payload: { ...validCampaign, plannedSessions: 0 }, valid: false },
  { payload: { ...validCampaign, plannedSessions: -2 }, valid: false },
  { payload: { ...validCampaign, plannedSessions: 2.5 }, valid: false },
  { payload: { ...validCampaign, plannedSessions: null }, valid: false },
  { payload: { ...validOneShot, plannedSessions: 4 }, valid: false },
  { payload: { ...validOneShot, startDate: undefined }, valid: false },
  { payload: { ...validOneShot, startDate: "" }, valid: false },
  { payload: { ...validOneShot, startDate: "2027-02-30" }, valid: false },
  { payload: { ...validOneShot, endDate: "2027-13-01" }, valid: false },
  { payload: { ...validCampaign, endDate: "2027-01-09" }, valid: false },
  { payload: { ...validOneShot, endDate: "2027-01-10" }, valid: true },
];

describe("CreateSessionDto and contract schema", () => {
  it.each(fieldCases)(
    "keeps DTO and schema in sync for $payload",
    async ({ payload, valid }) => {
      expect(createSessionRequestSchema.safeParse(payload).success).toBe(valid);
      expect(await isValidDto(CreateSessionDto, payload)).toBe(valid);
    },
  );
});

describe("UpdateSessionDto and contract schema", () => {
  it.each(fieldCases)(
    "keeps DTO and schema in sync for $payload",
    async ({ payload, valid }) => {
      expect(updateSessionRequestSchema.safeParse(payload).success).toBe(valid);
      expect(await isValidDto(UpdateSessionDto, payload)).toBe(valid);
    },
  );
});

describe("AddSessionPlayerDto and contract schema", () => {
  const playerCases: { payload: Record<string, unknown>; valid: boolean }[] = [
    { payload: { login: "player" }, valid: true },
    { payload: { login: "  Player  " }, valid: true },
    { payload: { login: "" }, valid: false },
    { payload: { login: "   " }, valid: false },
    { payload: { login: "a".repeat(33) }, valid: false },
    { payload: {}, valid: false },
    { payload: { login: "player", extra: true }, valid: false },
  ];

  it.each(playerCases)(
    "keeps DTO and schema in sync for $payload",
    async ({ payload, valid }) => {
      expect(addSessionPlayerRequestSchema.safeParse(payload).success).toBe(
        valid,
      );
      expect(await isValidDto(AddSessionPlayerDto, payload)).toBe(valid);
    },
  );
});
