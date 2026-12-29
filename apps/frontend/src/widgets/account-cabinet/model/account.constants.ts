import type { AccountSection, AccountSectionId } from "./account.types";

export const ACCOUNT_SECTION_IDS = {
  settings: "settings",
  adventures: "my-adventures",
  games: "my-games",
} as const satisfies Record<string, AccountSectionId>;

export const ACCOUNT_SECTIONS: readonly AccountSection[] = [
  {
    id: ACCOUNT_SECTION_IDS.settings,
    labelKey: "account.sections.settings",
  },
  {
    id: ACCOUNT_SECTION_IDS.adventures,
    labelKey: "account.sections.adventures",
    feature: "masterSession",
  },
  {
    id: ACCOUNT_SECTION_IDS.games,
    labelKey: "account.sections.games",
    feature: "playerCharacter",
  },
];
