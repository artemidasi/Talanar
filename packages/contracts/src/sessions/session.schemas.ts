import { z } from "zod";

import {
  SESSION_DESCRIPTION_MAX_LENGTH,
  SESSION_FORMATS,
  SESSION_PLAYER_LOGIN_MAX_LENGTH,
  SESSION_TITLE_MAX_LENGTH,
  SESSION_TITLE_MIN_LENGTH,
} from "./session.constants.js";
import { SESSION_VALIDATION_ERRORS } from "./session.errors.js";
import type { SessionValidationError } from "./session.errors.js";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isValidDateOnly = (value: string): boolean => {
  if (!DATE_ONLY_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

export const sessionFormatSchema = z.enum(SESSION_FORMATS, {
  error: SESSION_VALIDATION_ERRORS.formatRequired,
});

export const sessionTitleSchema = z
  .string({ error: SESSION_VALIDATION_ERRORS.titleRequired })
  .trim()
  .min(1, SESSION_VALIDATION_ERRORS.titleRequired)
  .min(SESSION_TITLE_MIN_LENGTH, SESSION_VALIDATION_ERRORS.titleMinLength)
  .max(SESSION_TITLE_MAX_LENGTH, SESSION_VALIDATION_ERRORS.titleMaxLength);

export const sessionDescriptionSchema = z
  .string({ error: SESSION_VALIDATION_ERRORS.descriptionInvalid })
  .trim()
  .max(
    SESSION_DESCRIPTION_MAX_LENGTH,
    SESSION_VALIDATION_ERRORS.descriptionMaxLength,
  );

export const sessionMaxPlayersSchema = z
  .number({ error: SESSION_VALIDATION_ERRORS.maxPlayersInvalid })
  .int(SESSION_VALIDATION_ERRORS.maxPlayersInvalid)
  .positive(SESSION_VALIDATION_ERRORS.maxPlayersInvalid);

export const sessionPlannedSessionsSchema = z
  .number({ error: SESSION_VALIDATION_ERRORS.plannedSessionsInvalid })
  .int(SESSION_VALIDATION_ERRORS.plannedSessionsInvalid)
  .positive(SESSION_VALIDATION_ERRORS.plannedSessionsInvalid);

export const nullableSessionPlannedSessionsSchema =
  sessionPlannedSessionsSchema.nullable();

export const sessionStartDateSchema = z
  .string({ error: SESSION_VALIDATION_ERRORS.startDateRequired })
  .trim()
  .min(1, SESSION_VALIDATION_ERRORS.startDateRequired)
  .refine(isValidDateOnly, SESSION_VALIDATION_ERRORS.startDateInvalid);

export const sessionEndDateSchema = z
  .string({ error: SESSION_VALIDATION_ERRORS.endDateInvalid })
  .trim()
  .refine(isValidDateOnly, SESSION_VALIDATION_ERRORS.endDateInvalid);

export const nullableSessionEndDateSchema = sessionEndDateSchema.nullable();

export const sessionPlayerLoginSchema = z
  .string({ error: SESSION_VALIDATION_ERRORS.playerLoginRequired })
  .trim()
  .min(1, SESSION_VALIDATION_ERRORS.playerLoginRequired)
  .max(
    SESSION_PLAYER_LOGIN_MAX_LENGTH,
    SESSION_VALIDATION_ERRORS.playerLoginMaxLength,
  );

export type SessionFormat = (typeof SESSION_FORMATS)[number];

/** Правило связи дат начала и окончания, общее для схемы, DTO и сервиса. */
export const getSessionDatesValidationError = (
  startDate: string,
  endDate: string | null,
): SessionValidationError | null => {
  if (endDate !== null && endDate < startDate) {
    return SESSION_VALIDATION_ERRORS.endDateBeforeStart;
  }

  return null;
};

/** Правило связи формата и числа встреч, общее для схемы, DTO и сервиса. */
export const getPlannedSessionsValidationError = (
  format: SessionFormat,
  plannedSessions: number | null,
): SessionValidationError | null => {
  if (format === "campaign") {
    if (plannedSessions === null) {
      return SESSION_VALIDATION_ERRORS.plannedSessionsRequired;
    }

    if (!Number.isInteger(plannedSessions) || plannedSessions <= 0) {
      return SESSION_VALIDATION_ERRORS.plannedSessionsInvalid;
    }

    return null;
  }

  return plannedSessions === null
    ? null
    : SESSION_VALIDATION_ERRORS.plannedSessionsNotAllowed;
};

export const createSessionRequestSchema = z
  .object({
    format: sessionFormatSchema,
    title: sessionTitleSchema,
    description: sessionDescriptionSchema,
    maxPlayers: sessionMaxPlayersSchema,
    plannedSessions: nullableSessionPlannedSessionsSchema.default(null),
    startDate: sessionStartDateSchema,
    endDate: nullableSessionEndDateSchema.default(null),
  })
  .strict()
  .superRefine((values, ctx) => {
    const plannedError = getPlannedSessionsValidationError(
      values.format,
      values.plannedSessions,
    );

    if (plannedError) {
      ctx.addIssue({
        code: "custom",
        message: plannedError,
        path: ["plannedSessions"],
      });
    }

    const datesError = getSessionDatesValidationError(
      values.startDate,
      values.endDate,
    );

    if (datesError) {
      ctx.addIssue({
        code: "custom",
        message: datesError,
        path: ["endDate"],
      });
    }
  });

export const addSessionPlayerRequestSchema = z
  .object({
    login: sessionPlayerLoginSchema,
  })
  .strict();

export const updateSessionRequestSchema = createSessionRequestSchema;

export type CreateSessionRequest = z.infer<typeof createSessionRequestSchema>;
export type UpdateSessionRequest = z.infer<typeof updateSessionRequestSchema>;
export type AddSessionPlayerRequest = z.infer<
  typeof addSessionPlayerRequestSchema
>;
