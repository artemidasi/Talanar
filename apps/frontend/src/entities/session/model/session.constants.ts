import type { SessionFormat } from "./session.types";

export const SESSION_FORMATS = [
  "oneShot",
  "campaign",
] as const satisfies readonly SessionFormat[];

export const MAX_PLAYERS_OPTIONS = [2, 3, 4, 5, 6, 7, 8] as const;
export const PLANNED_SESSIONS_OPTIONS = [2, 3, 4, 5, 6, 8, 10, 12] as const;

export const SESSION_TITLE_MAX_LENGTH = 80;
export const SESSION_DESCRIPTION_MAX_LENGTH = 600;
export const SESSION_STORAGE_KEY = "talanar.sessions";
