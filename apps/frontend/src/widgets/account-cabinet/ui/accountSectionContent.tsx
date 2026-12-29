import type * as React from "react";

import { ACCOUNT_SECTION_IDS } from "../model/account.constants";
import type { AccountSectionId } from "../model/account.types";
import { AccountSettingsSectionComponent } from "./sections/accountSettingsSection";
import { MyAdventuresSectionComponent } from "./sections/myAdventuresSection";
import { MyCharactersSectionComponent } from "./sections/myCharactersSection";
import { MyGamesSectionComponent } from "./sections/myGamesSection";

type AccountSectionContentProps = {
  sectionId: AccountSectionId;
};

export const AccountSectionContentComponent: React.FC<
  AccountSectionContentProps
> = ({ sectionId }) => {
  switch (sectionId) {
    case ACCOUNT_SECTION_IDS.adventures: {
      return <MyAdventuresSectionComponent />;
    }

    case ACCOUNT_SECTION_IDS.characters: {
      return <MyCharactersSectionComponent />;
    }

    case ACCOUNT_SECTION_IDS.games: {
      return <MyGamesSectionComponent />;
    }

    case ACCOUNT_SECTION_IDS.settings: {
      return <AccountSettingsSectionComponent />;
    }
  }
};
