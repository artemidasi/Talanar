import type { FC, ReactElement } from "react";

import { Box, Button, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

const AccountSettingsSectionComponent: FC = (): ReactElement | null => {
  const { t, i18n } = useTranslation();
  const store = useAuthStore();
  const user = store.user;
  const titleId = `account-${ACCOUNT_SECTION_IDS.settings}-title`;

  if (!user) {
    return null;
  }

  const rows = [
    { labelKey: "account.settings.login", value: user.login },
    { labelKey: "account.settings.email", value: user.email },
    {
      labelKey: "account.settings.registeredAt",
      value: new Date(user.createdAt).toLocaleDateString(i18n.language),
    },
  ];

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography id={titleId} variant="h2">
        {t("account.settings.title")}
      </Typography>
      <Typography color="text.secondary">
        {t("account.settings.lead")}
      </Typography>

      <Box
        component="dl"
        sx={{
          m: 0,
          p: { xs: 2, md: 3 },
          display: "grid",
          gap: 2,
          maxWidth: 560,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
        }}
      >
        {rows.map((row) => (
          <Box
            key={row.labelKey}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t(row.labelKey)}
            </Typography>
            <Typography component="dd" sx={{ m: 0, wordBreak: "break-word" }}>
              {row.value}
            </Typography>
          </Box>
        ))}
      </Box>

      <Box>
        <Button
          variant="outlined"
          color="secondary"
          disabled={store.isLoading}
          onClick={() => {
            void store.logout();
          }}
        >
          {t("account.settings.logout")}
        </Button>
      </Box>
    </Box>
  );
};

export const AccountSettingsSection: FC = observer(
  AccountSettingsSectionComponent,
);
