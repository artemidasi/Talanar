export type AuthUser = {
  id: string;
  login: string;
  email: string | null;
  createdAt: string;
};

export type RegisterRequest = {
  login: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  login: string;
  password: string;
};

export type AuthResponse = {
  user: AuthUser;
};

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "LOGIN_ALREADY_EXISTS"
  | "EMAIL_ALREADY_EXISTS"
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR";

export type AuthErrorResponse = {
  statusCode: number;
  code: AuthErrorCode;
  message: string;
  errors?: string[];
};

export type AuthClientErrorCode =
  AuthErrorCode | "NETWORK_ERROR" | "UNKNOWN_ERROR";
