import {
  SESSION_DESCRIPTION_MAX_LENGTH,
  SESSION_PLAYER_LOGIN_MAX_LENGTH,
  SESSION_TITLE_MAX_LENGTH,
  SESSION_TITLE_MIN_LENGTH,
} from "@talanar/contracts/sessions";
import type { SessionValidationError } from "@talanar/contracts/sessions";

const SESSION_VALIDATION_MESSAGES: Record<SessionValidationError, string> = {
  descriptionInvalid: "description must be a string",
  descriptionMaxLength: `description must be at most ${SESSION_DESCRIPTION_MAX_LENGTH} characters`,
  endDateBeforeStart: "endDate must not be earlier than startDate",
  endDateInvalid: "endDate must be a valid date in YYYY-MM-DD format",
  formatRequired: "format must be one of: oneShot, campaign",
  maxPlayersInvalid: "maxPlayers must be a positive integer",
  plannedSessionsInvalid: "plannedSessions must be a positive integer",
  plannedSessionsNotAllowed:
    "plannedSessions must be null for a one-shot session",
  plannedSessionsRequired: "plannedSessions is required for a campaign",
  playerLoginMaxLength: `login must be at most ${SESSION_PLAYER_LOGIN_MAX_LENGTH} characters`,
  playerLoginRequired: "login is required",
  startDateInvalid: "startDate must be a valid date in YYYY-MM-DD format",
  startDateRequired: "startDate is required",
  titleMaxLength: `title must be at most ${SESSION_TITLE_MAX_LENGTH} characters`,
  titleMinLength: `title must be at least ${SESSION_TITLE_MIN_LENGTH} characters`,
  titleRequired: "title is required",
};

export const getSessionValidationMessage = (code: string): string => {
  return Object.hasOwn(SESSION_VALIDATION_MESSAGES, code)
    ? SESSION_VALIDATION_MESSAGES[code as SessionValidationError]
    : "invalid value";
};
