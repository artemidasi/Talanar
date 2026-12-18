import { ApiError } from "@/shared/api";

import { AUTH_ERROR_MESSAGES } from "./auth.constants";
import type { AuthClientErrorCode } from "./auth.types";

export function getAuthErrorCode(error: unknown): AuthClientErrorCode {
  if (
    error instanceof ApiError &&
    Object.hasOwn(AUTH_ERROR_MESSAGES, error.code)
  ) {
    return error.code as AuthClientErrorCode;
  }

  return "UNKNOWN_ERROR";
}
