import type { FC, ReactElement } from "react";

import { Box, CircularProgress, Container, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

import { AccountAuth } from "./accountAuth";
import { AccountCabinet } from "./accountCabinet";

const AccountPageComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const authStore = useAuthStore();
  const user = authStore.user;

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: 3 }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="overline" component="p" color="primary.light">
            {t("account.eyebrow")}
          </Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 1.5 }}>
            {t("account.title")}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ fontSize: { xs: "1rem", md: "1.125rem" } }}
          >
            {user
              ? t("account.leadAuth", { login: user.login })
              : t("account.leadGuest")}
          </Typography>
        </Box>

        {!authStore.isInitialized ? (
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

export const AccountPage: FC = observer(AccountPageComponent);
