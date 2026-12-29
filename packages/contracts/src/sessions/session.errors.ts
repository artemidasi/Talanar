export const SESSION_ERROR_CODES = {
  notFound: "SESSION_NOT_FOUND",
  playerAlreadyJoined: "SESSION_PLAYER_ALREADY_JOINED",
  playerIsMaster: "SESSION_PLAYER_IS_MASTER",
  playerNotFound: "SESSION_PLAYER_NOT_FOUND",
  playersLimitReached: "SESSION_PLAYERS_LIMIT_REACHED",
  validationError: "VALIDATION_ERROR",
} as const;

export type SessionErrorCode =
  (typeof SESSION_ERROR_CODES)[keyof typeof SESSION_ERROR_CODES];

export type SessionErrorResponse = {
  statusCode: number;
  code: SessionErrorCode;
  message: string;
  errors?: string[];
};

export const SESSION_VALIDATION_ERRORS = {
  descriptionInvalid: "descriptionInvalid",
  descriptionMaxLength: "descriptionMaxLength",
  endDateBeforeStart: "endDateBeforeStart",
  endDateInvalid: "endDateInvalid",
  formatRequired: "formatRequired",
  maxPlayersInvalid: "maxPlayersInvalid",
  plannedSessionsInvalid: "plannedSessionsInvalid",
  plannedSessionsNotAllowed: "plannedSessionsNotAllowed",
  plannedSessionsRequired: "plannedSessionsRequired",
  playerLoginMaxLength: "playerLoginMaxLength",
  playerLoginRequired: "playerLoginRequired",
  startDateInvalid: "startDateInvalid",
  startDateRequired: "startDateRequired",
  titleMaxLength: "titleMaxLength",
  titleMinLength: "titleMinLength",
  titleRequired: "titleRequired",
} as const;

export type SessionValidationError =
  (typeof SESSION_VALIDATION_ERRORS)[keyof typeof SESSION_VALIDATION_ERRORS];
