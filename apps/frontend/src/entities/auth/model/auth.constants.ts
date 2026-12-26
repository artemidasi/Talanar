import type { AuthClientErrorCode } from "./auth.types";

export const AUTH_LOGIN_MIN_LENGTH = 3;
export const AUTH_LOGIN_MAX_LENGTH = 32;
export const AUTH_LOGIN_PATTERN = /^[a-zA-Z0-9_]+$/;

export const AUTH_EMAIL_MAX_LENGTH = 254;

export const AUTH_PASSWORD_MIN_LENGTH = 6;
export const AUTH_PASSWORD_MAX_LENGTH = 64;

export const AUTH_ERROR_MESSAGES: Record<AuthClientErrorCode, string> = {
  INVALID_CREDENTIALS: "auth.errors.invalidCredentials",
  LOGIN_ALREADY_EXISTS: "auth.errors.loginAlreadyExists",
  EMAIL_ALREADY_EXISTS: "auth.errors.emailAlreadyExists",
  UNAUTHORIZED: "auth.errors.unauthorized",
  VALIDATION_ERROR: "auth.errors.validationError",
  NETWORK_ERROR: "auth.errors.networkError",
  UNKNOWN_ERROR: "auth.errors.unknownError",
};
