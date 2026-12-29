import type { SessionValidationError } from "@talanar/contracts/sessions";

import type { SessionClientErrorCode, SessionStatus } from "./session.types";

export {
  SESSION_DESCRIPTION_MAX_LENGTH,
  SESSION_FORMATS,
  SESSION_PLAYER_LOGIN_MAX_LENGTH,
  SESSION_TITLE_MAX_LENGTH,
} from "@talanar/contracts/sessions";

export const SESSION_STATUSES: readonly SessionStatus[] = [
  "recruiting",
  "ongoing",
  "finished",
];

export const SESSION_ERROR_MESSAGES: Record<SessionClientErrorCode, string> = {
  SESSION_NOT_FOUND: "masterSession.errors.notFound",
  SESSION_PLAYER_ALREADY_JOINED: "masterSession.errors.playerAlreadyJoined",
  SESSION_PLAYER_IS_MASTER: "masterSession.errors.playerIsMaster",
  SESSION_PLAYER_NOT_FOUND: "masterSession.errors.playerNotFound",
  SESSION_PLAYERS_LIMIT_REACHED: "masterSession.errors.playersLimitReached",
  VALIDATION_ERROR: "masterSession.errors.validationError",
  UNAUTHORIZED: "masterSession.errors.unauthorized",
  NETWORK_ERROR: "masterSession.errors.networkError",
  UNKNOWN_ERROR: "masterSession.errors.unknownError",
};

export const SESSION_VALIDATION_MESSAGE_KEYS: Record<
  SessionValidationError,
  string
> = {
  descriptionInvalid: "masterSession.errors.descriptionInvalid",
  descriptionMaxLength: "masterSession.errors.descriptionMaxLength",
  endDateBeforeStart: "masterSession.errors.endDateBeforeStart",
  endDateInvalid: "masterSession.errors.endDateInvalid",
  formatRequired: "masterSession.errors.formatRequired",
  maxPlayersInvalid: "masterSession.errors.maxPlayersInvalid",
  plannedSessionsInvalid: "masterSession.errors.plannedSessionsInvalid",
  plannedSessionsNotAllowed: "masterSession.errors.plannedSessionsNotAllowed",
  plannedSessionsRequired: "masterSession.errors.plannedSessionsRequired",
  playerLoginMaxLength: "masterSession.errors.playerLoginMaxLength",
  playerLoginRequired: "masterSession.errors.playerLoginRequired",
  startDateInvalid: "masterSession.errors.startDateInvalid",
  startDateRequired: "masterSession.errors.startDateRequired",
  titleMaxLength: "masterSession.errors.titleMaxLength",
  titleMinLength: "masterSession.errors.titleMinLength",
  titleRequired: "masterSession.errors.titleRequired",
};
