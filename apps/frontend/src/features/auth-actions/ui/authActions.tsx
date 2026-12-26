import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { Avatar, Box, Button, Stack } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

const AuthActionsComponent: FC = (): ReactElement | null => {
  const { t } = useTranslation();
  const store = useAuthStore();

  if (!store.isInitialized) {
    return null;
  }

  if (store.user) {
    const { login } = store.user;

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

export const AuthActions: FC = observer(AuthActionsComponent);
