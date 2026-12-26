import type { ComponentType } from "react";

import type { AudienceFeature } from "@/entities/audience";

import { ACCOUNT_SECTION_IDS } from "../model/account.constants";
import type { AccountSectionId } from "../model/account.types";
import { AccountSettingsSection } from "./sections/accountSettingsSection";
import { MyAdventuresSection } from "./sections/myAdventuresSection";
import { MyGamesSection } from "./sections/myGamesSection";

export type AccountSectionConfig = {
  id: AccountSectionId;
  labelKey: string;
  feature?: AudienceFeature;
  component: ComponentType;
};

// To add a section, add its id to AccountSectionId and one entry here.
export const ACCOUNT_SECTIONS: readonly AccountSectionConfig[] = [
  {
    id: ACCOUNT_SECTION_IDS.settings,
    labelKey: "account.sections.settings",
    component: AccountSettingsSection,
  },
  {
    id: ACCOUNT_SECTION_IDS.adventures,
    labelKey: "account.sections.adventures",
    feature: "masterSession",
    component: MyAdventuresSection,
  },
  {
    id: ACCOUNT_SECTION_IDS.games,
    labelKey: "account.sections.games",
    feature: "playerCharacter",
    component: MyGamesSection,
  },
];
