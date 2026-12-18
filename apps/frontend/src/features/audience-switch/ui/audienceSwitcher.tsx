import { observer } from "mobx-react-lite";
import type { FC, MouseEvent, ReactElement } from "react";

import { AUDIENCE_VALUES, isAudience, useAudience } from "@/entities/audience";
import { useTranslation } from "@/shared/i18n";

import { ToggleButton, ToggleButtonGroup } from "@mui/material";

const AudienceSwitcherComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const store = useAudience();

  const handleAudienceChange = (
    _event: MouseEvent<HTMLElement>,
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

export const AudienceSwitcher: FC = observer(AudienceSwitcherComponent);
