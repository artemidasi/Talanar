import type * as React from "react";
import { Link } from "react-router";

import { Avatar, Box, Button, Stack } from "@mui/material";

import { useAuthUser } from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

const AuthActionsComponent: React.FC = () => {
  const { t } = useTranslation();
  const { user, isInitialized } = useAuthUser();

  if (!isInitialized) {
    return null;
  }

  if (user) {
    const { login } = user;

    return (
      <Button
        component={Link}
        to={ROUTES.account}
        size="small"
        color="primary"
        aria-label={t("account.header.label", { login })}
        sx={{
          minWidth: 0,
          px: 1,
          gap: 1,
          color: "text.primary",
          fontWeight: 600,
        }}
      >
        <Avatar
          sx={{
            width: 28,
            height: 28,
            fontSize: 14,
            fontWeight: 700,
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          {login.trim().charAt(0).toUpperCase()}
        </Avatar>
        <Box
          component="span"
          sx={{
            maxWidth: 160,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {login}
        </Box>
      </Button>
    );
  }

  return (
    <Stack
      direction="row"
      spacing={1}
      useFlexGap
      sx={{ alignItems: "center", flexWrap: "wrap" }}
    >
      <Button
        component={Link}
        to={ROUTES.account}
        size="small"
        color="secondary"
      >
        {t("auth.actions.login")}
      </Button>
      <Button
        component={Link}
        to={`${ROUTES.account}?mode=register`}
        size="small"
        variant="outlined"
      >
        {t("auth.actions.register")}
      </Button>
    </Stack>
  );
};

export const AuthActions: React.FC = AuthActionsComponent;
