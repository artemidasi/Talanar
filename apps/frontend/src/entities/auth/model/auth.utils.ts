import { ApiError } from "@/shared/api";

import {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_MESSAGE_KEYS,
} from "./auth.constants";
import type { AuthFormValidationError } from "./auth.constants";
import type { AuthClientErrorCode } from "./auth.types";

export const getAuthErrorCode = (error: unknown): AuthClientErrorCode => {
  if (
    error instanceof ApiError &&
    Object.hasOwn(AUTH_ERROR_MESSAGES, error.code)
  ) {
    return error.code as AuthClientErrorCode;
  }

  return "UNKNOWN_ERROR";
};

export const getAuthValidationMessageKey = (code: string): string => {
  return Object.hasOwn(AUTH_VALIDATION_MESSAGE_KEYS, code)
    ? AUTH_VALIDATION_MESSAGE_KEYS[code as AuthFormValidationError]
    : AUTH_ERROR_MESSAGES.VALIDATION_ERROR;
};
