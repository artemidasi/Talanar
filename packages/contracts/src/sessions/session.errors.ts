export const SESSION_ERROR_CODES = {
  notFound: "SESSION_NOT_FOUND",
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
  startDateInvalid: "startDateInvalid",
  startDateRequired: "startDateRequired",
  titleMaxLength: "titleMaxLength",
  titleMinLength: "titleMinLength",
  titleRequired: "titleRequired",
} as const;

export type SessionValidationError =
  (typeof SESSION_VALIDATION_ERRORS)[keyof typeof SESSION_VALIDATION_ERRORS];
