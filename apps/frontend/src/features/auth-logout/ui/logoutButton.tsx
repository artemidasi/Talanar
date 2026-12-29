import type * as React from "react";

import { Button } from "@mui/material";

import { useSnackbar } from "notistack";

import { useLogout } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

export const LogoutButtonComponent: React.FC = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const logoutMutation = useLogout();

  return (
    <Button
      variant="outlined"
      color="secondary"
      disabled={logoutMutation.isPending}
      onClick={() => {
        logoutMutation.mutate(undefined, {
          onSuccess: () => {
            enqueueSnackbar(t("notifications.auth.loggedOut"), {
              variant: "success",
            });
          },
        });
      }}
      sx={{ justifySelf: "start" }}
    >
      {t("account.settings.logout")}
    </Button>
  );
};
