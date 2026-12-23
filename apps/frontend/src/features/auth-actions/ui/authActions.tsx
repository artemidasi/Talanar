import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { Button, Stack, Typography } from "@mui/material";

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
    return (
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{ alignItems: "center", flexWrap: "wrap" }}
      >
        <Typography variant="body2" color="text.secondary">
          {store.user.login}
        </Typography>
        <Button
          size="small"
          variant="outlined"
          color="secondary"
          disabled={store.isLoading}
          onClick={() => {
            void store.logout();
          }}
        >
          {t("auth.actions.logout")}
        </Button>
      </Stack>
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
