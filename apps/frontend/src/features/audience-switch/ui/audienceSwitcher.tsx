import type * as React from "react";

import { ToggleButton, ToggleButtonGroup } from "@mui/material";

import { observer } from "mobx-react-lite";

import { AUDIENCE_VALUES, isAudience, useAudience } from "@/entities/audience";

import { useTranslation } from "@/shared/i18n";

const AudienceSwitcherComponent: React.FC = () => {
  const { t } = useTranslation();
  const store = useAudience();

  const handleAudienceChange = (
    _event: React.MouseEvent<HTMLElement>,
    value: unknown,
  ): void => {
    if (isAudience(value)) {
      store.setAudience(value);
    }
  };

  return (
    <ToggleButtonGroup
      value={store.audience}
      exclusive
      size="small"
      aria-label={t("audience.label")}
      onChange={handleAudienceChange}
    >
      {AUDIENCE_VALUES.map((audience) => (
        <ToggleButton key={audience} value={audience}>
          {t(`audience.${audience}`)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export const AudienceSwitcher: React.FC = observer(AudienceSwitcherComponent);
