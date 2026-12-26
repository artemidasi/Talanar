import type { AuthErrorCode } from "@talanar/contracts/auth";

export type AuthClientErrorCode =
  AuthErrorCode | "NETWORK_ERROR" | "UNKNOWN_ERROR";
