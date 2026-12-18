import type { Audience } from "./audience.types";

export const AUDIENCE_VALUES = [
  "individual",
  "legal",
] as const satisfies readonly Audience[];

export const DEFAULT_AUDIENCE: Audience = "individual";
export const AUDIENCE_STORAGE_KEY = "talanar.audience";
