import type * as React from "react";

import { Box, CircularProgress, Container, Typography } from "@mui/material";

import { useAuthUser } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

import { AccountAuth } from "./accountAuth";
import { AccountCabinet } from "./accountCabinet";

const AccountPageComponent: React.FC = () => {
  const { t } = useTranslation();
  const { user, isInitialized } = useAuthUser();

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: 3 }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="h1" sx={{ mb: 2 }}>
            {t("account.title")}
          </Typography>
          <Typography color="text.secondary">
            {user
              ? t("account.leadAuth", { login: user.login })
              : t("account.leadGuest")}
          </Typography>
        </Box>

        {!isInitialized ? (
          <Box sx={{ minHeight: 200, display: "grid", placeItems: "center" }}>
            <CircularProgress color="primary" />
          </Box>
        ) : user ? (
          <AccountCabinet />
        ) : (
          <AccountAuth />
        )}
      </Container>
    </Box>
  );
};

export const AccountPage: React.FC = AccountPageComponent;
