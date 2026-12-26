import type { AuthValidationError } from "@talanar/contracts/auth";

import type { AuthClientErrorCode } from "./auth.types";

export const AUTH_ERROR_MESSAGES: Record<AuthClientErrorCode, string> = {
  INVALID_CREDENTIALS: "auth.errors.invalidCredentials",
  LOGIN_ALREADY_EXISTS: "auth.errors.loginAlreadyExists",
  EMAIL_ALREADY_EXISTS: "auth.errors.emailAlreadyExists",
  UNAUTHORIZED: "auth.errors.unauthorized",
  VALIDATION_ERROR: "auth.errors.validationError",
  NETWORK_ERROR: "auth.errors.networkError",
  UNKNOWN_ERROR: "auth.errors.unknownError",
};

export type AuthFormValidationError =
  AuthValidationError | "confirmRequired" | "confirmMismatch";

export const AUTH_VALIDATION_MESSAGE_KEYS: Record<
  AuthFormValidationError,
  string
> = {
  emailInvalid: "auth.errors.emailInvalid",
  emailLength: "auth.errors.emailLength",
  emailRequired: "auth.errors.emailRequired",
  loginFormat: "auth.errors.loginFormat",
  loginLength: "auth.errors.loginLength",
  loginRequired: "auth.errors.loginRequired",
  passwordLength: "auth.errors.passwordLength",
  passwordRequired: "auth.errors.passwordRequired",
  confirmRequired: "auth.errors.confirmRequired",
  confirmMismatch: "auth.errors.confirmMismatch",
};
