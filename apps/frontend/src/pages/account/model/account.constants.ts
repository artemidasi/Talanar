import type { AccountSectionId } from "./account.types";

export const ACCOUNT_SECTION_IDS = {
  settings: "settings",
  adventures: "my-adventures",
  games: "my-games",
} as const satisfies Record<string, AccountSectionId>;
