export type AuthUser = {
  id: string;
  login: string;
  createdAt: string;
};

export type RegisterRequest = {
  login: string;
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
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR";

export type AuthErrorResponse = {
  statusCode: number;
  code: AuthErrorCode;
  message: string;
  errors?: string[];
};

export type StoredUser = AuthUser & {
  passwordHash: string;
};

export type SessionRecord = {
  userId: string;
  expiresAt: Date;
};
