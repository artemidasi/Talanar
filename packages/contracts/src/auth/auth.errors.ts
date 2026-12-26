export const AUTH_ERROR_CODES = {
  emailAlreadyExists: "EMAIL_ALREADY_EXISTS",
  invalidCredentials: "INVALID_CREDENTIALS",
  loginAlreadyExists: "LOGIN_ALREADY_EXISTS",
  unauthorized: "UNAUTHORIZED",
  validationError: "VALIDATION_ERROR",
} as const;

export type AuthErrorCode =
  (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES];

export type AuthErrorResponse = {
  statusCode: number;
  code: AuthErrorCode;
  message: string;
  errors?: string[];
};

export const AUTH_VALIDATION_ERRORS = {
  emailInvalid: "emailInvalid",
  emailLength: "emailLength",
  emailRequired: "emailRequired",
  loginFormat: "loginFormat",
  loginLength: "loginLength",
  loginRequired: "loginRequired",
  passwordLength: "passwordLength",
  passwordRequired: "passwordRequired",
} as const;

export type AuthValidationError =
  (typeof AUTH_VALIDATION_ERRORS)[keyof typeof AUTH_VALIDATION_ERRORS];
