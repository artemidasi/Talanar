import type * as React from "react";

import { EditOutlined } from "@mui/icons-material";
import { Box, Button, TextField, Typography } from "@mui/material";

import { LogoutButton } from "@/features/auth-logout";

import { useAuthUser } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

export const AccountSettingsSectionComponent: React.FC = () => {
  const { t, i18n } = useTranslation();

  const { user } = useAuthUser();

  const titleId = `account-${ACCOUNT_SECTION_IDS.settings}-title`;

  if (!user) {
    return null;
  }

  const fields = [
    {
      name: "login",
      labelKey: "account.settings.login",
      value: user.login,
    },
    {
      name: "email",
      labelKey: "account.settings.email",
      value: user.email,
    },
    {
      name: "registeredAt",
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
        component="form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
        }}
        sx={{
          p: { xs: 2, md: 3 },
          display: "grid",
          gap: 2,
          maxWidth: 560,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
        }}
      >
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            alignItems: "start",
          }}
        >
          {fields.map((field) => (
            <TextField
              key={field.name}
              id={`account-settings-${field.name}`}
              name={field.name}
              label={t(field.labelKey)}
              value={field.value}
              disabled
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
          ))}
        </Box>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Button
            type="button"
            variant="outlined"
            disabled
            startIcon={<EditOutlined aria-hidden="true" />}
            sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
          >
            {t("account.settings.edit")}
          </Button>

          <Typography variant="body2" color="text.secondary">
            {t("account.settings.editHint")}
          </Typography>
        </Box>
      </Box>

      <LogoutButton />
    </Box>
  );
};
