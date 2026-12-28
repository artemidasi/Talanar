export type { AuthClientErrorCode } from "./model/auth.types";
export {
  getAuthErrorCode,
  getAuthValidationMessageKey,
} from "./model/auth.utils";

export {
  AUTH_ERROR_MESSAGES,
  AUTH_VALIDATION_MESSAGE_KEYS,
} from "./model/auth.constants";
export type { AuthFormValidationError } from "./model/auth.constants";

export {
  authKeys,
  useAuthUser,
  useLogin,
  useLogout,
  useRegister,
} from "./model/useAuth.hooks";
export type { AuthUserState } from "./model/useAuth.hooks";
export type {
  AuthErrorCode,
  AuthErrorResponse,
  AuthResponse,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "@talanar/contracts/auth";
export {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_LOGIN_PATTERN,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "@talanar/contracts/auth";
