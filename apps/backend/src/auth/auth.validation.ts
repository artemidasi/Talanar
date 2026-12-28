import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "@talanar/contracts/auth";
import type { AuthValidationError } from "@talanar/contracts/auth";

const AUTH_VALIDATION_MESSAGES: Record<AuthValidationError, string> = {
  emailInvalid: "email must be a valid email address",
  emailLength: `email must be at most ${AUTH_EMAIL_MAX_LENGTH} characters`,
  emailRequired: "email is required",
  loginFormat: "login must contain only letters, digits and underscore",
  loginLength: `login must be between ${AUTH_LOGIN_MIN_LENGTH} and ${AUTH_LOGIN_MAX_LENGTH} characters`,
  loginRequired: "login is required",
  passwordLength: `password must be between ${AUTH_PASSWORD_MIN_LENGTH} and ${AUTH_PASSWORD_MAX_LENGTH} characters`,
  passwordRequired: "password is required",
};

export const getAuthValidationMessage = (code: string): string => {
  return Object.hasOwn(AUTH_VALIDATION_MESSAGES, code)
    ? AUTH_VALIDATION_MESSAGES[code as AuthValidationError]
    : "invalid value";
};
