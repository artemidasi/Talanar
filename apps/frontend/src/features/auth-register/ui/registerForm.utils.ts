import * as yup from "yup";

import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_LOGIN_PATTERN,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "@/entities/auth";

export const registerSchema = yup.object({
  login: yup
    .string()
    .trim()
    .required("auth.errors.loginRequired")
    .min(AUTH_LOGIN_MIN_LENGTH, "auth.errors.loginLength")
    .max(AUTH_LOGIN_MAX_LENGTH, "auth.errors.loginLength")
    .matches(AUTH_LOGIN_PATTERN, "auth.errors.loginFormat"),
  email: yup
    .string()
    .trim()
    .required("auth.errors.emailRequired")
    .max(AUTH_EMAIL_MAX_LENGTH, "auth.errors.emailLength")
    .email("auth.errors.emailInvalid"),
  password: yup
    .string()
    .required("auth.errors.passwordRequired")
    .min(AUTH_PASSWORD_MIN_LENGTH, "auth.errors.passwordLength")
    .max(AUTH_PASSWORD_MAX_LENGTH, "auth.errors.passwordLength"),
  confirmPassword: yup
    .string()
    .required("auth.errors.confirmRequired")
    .oneOf([yup.ref("password")], "auth.errors.confirmMismatch"),
});
