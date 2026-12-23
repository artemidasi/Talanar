import type { FC, ReactElement } from "react";
import { useSearchParams } from "react-router";

import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { LoginForm } from "@/features/auth-login";
import { RegisterForm } from "@/features/auth-register";

import { useTranslation } from "@/shared/i18n";

import type { AccountAuthMode } from "../model/account.types";

export const AccountAuth: FC = (): ReactElement => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: AccountAuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";

  const setMode = (nextMode: AccountAuthMode): void => {
    setSearchParams(nextMode === "register" ? { mode: "register" } : {});
  };

  return (
    <Box
      component="section"
      aria-labelledby="account-auth-title"
      sx={{ display: "grid", gap: 2.5, maxWidth: 520 }}
    >
      <ToggleButtonGroup
        exclusive
        value={mode}
        aria-label={t("account.auth.label")}
        onChange={(_, value: AccountAuthMode | null) => {
          if (value) {
            setMode(value);
          }
        }}
        sx={{ alignSelf: "flex-start" }}
      >
        <ToggleButton value="login">{t("account.auth.loginTab")}</ToggleButton>
        <ToggleButton value="register">
          {t("account.auth.registerTab")}
        </ToggleButton>
      </ToggleButtonGroup>

      <Box>
        <Typography id="account-auth-title" variant="h2">
          {mode === "register"
            ? t("auth.register.title")
            : t("auth.login.title")}
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {mode === "register" ? t("auth.register.lead") : t("auth.login.lead")}
        </Typography>
      </Box>

      {mode === "register" ? <RegisterForm /> : <LoginForm />}
    </Box>
  );
};
