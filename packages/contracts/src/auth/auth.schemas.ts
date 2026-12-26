import { z } from "zod";

import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_LOGIN_PATTERN,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "./auth.constants.js";
import { AUTH_VALIDATION_ERRORS } from "./auth.errors.js";

export const authLoginSchema = z
  .string({ error: AUTH_VALIDATION_ERRORS.loginRequired })
  .min(1, AUTH_VALIDATION_ERRORS.loginRequired)
  .min(AUTH_LOGIN_MIN_LENGTH, AUTH_VALIDATION_ERRORS.loginLength)
  .max(AUTH_LOGIN_MAX_LENGTH, AUTH_VALIDATION_ERRORS.loginLength)
  .regex(AUTH_LOGIN_PATTERN, AUTH_VALIDATION_ERRORS.loginFormat);

export const authEmailSchema = z
  .string({ error: AUTH_VALIDATION_ERRORS.emailRequired })
  .min(1, AUTH_VALIDATION_ERRORS.emailRequired)
  .max(AUTH_EMAIL_MAX_LENGTH, AUTH_VALIDATION_ERRORS.emailLength)
  .email(AUTH_VALIDATION_ERRORS.emailInvalid);

export const authPasswordSchema = z
  .string({ error: AUTH_VALIDATION_ERRORS.passwordRequired })
  .min(1, AUTH_VALIDATION_ERRORS.passwordRequired)
  .min(AUTH_PASSWORD_MIN_LENGTH, AUTH_VALIDATION_ERRORS.passwordLength)
  .max(AUTH_PASSWORD_MAX_LENGTH, AUTH_VALIDATION_ERRORS.passwordLength);

export const registerRequestSchema = z
  .object({
    login: authLoginSchema,
    email: authEmailSchema,
    password: authPasswordSchema,
  })
  .strict();

export const loginRequestSchema = z
  .object({
    login: authLoginSchema,
    password: authPasswordSchema,
  })
  .strict();

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
