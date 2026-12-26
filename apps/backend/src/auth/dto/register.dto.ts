import { IsEmail, IsString, Length, Matches, MaxLength } from "class-validator";

import {
  AUTH_EMAIL_MAX_LENGTH,
  AUTH_LOGIN_MAX_LENGTH,
  AUTH_LOGIN_MIN_LENGTH,
  AUTH_LOGIN_PATTERN,
  AUTH_PASSWORD_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from "../auth.constants.js";

export class RegisterDto {
  @IsString({ message: "login must be a string" })
  @Length(AUTH_LOGIN_MIN_LENGTH, AUTH_LOGIN_MAX_LENGTH, {
    message: `login must be between ${AUTH_LOGIN_MIN_LENGTH} and ${AUTH_LOGIN_MAX_LENGTH} characters`,
  })
  @Matches(AUTH_LOGIN_PATTERN, {
    message: "login must contain only letters, digits and underscore",
  })
  login!: string;

  @IsString({ message: "password must be a string" })
  @Length(AUTH_PASSWORD_MIN_LENGTH, AUTH_PASSWORD_MAX_LENGTH, {
    message: `password must be between ${AUTH_PASSWORD_MIN_LENGTH} and ${AUTH_PASSWORD_MAX_LENGTH} characters`,
  })
  password!: string;

  @IsString({ message: "email must be a string" })
  @MaxLength(AUTH_EMAIL_MAX_LENGTH, {
    message: `email must be at most ${AUTH_EMAIL_MAX_LENGTH} characters`,
  })
  @IsEmail({}, { message: "email must be a valid email address" })
  email!: string;
}
