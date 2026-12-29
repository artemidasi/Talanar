import type * as React from "react";

import { Button } from "@mui/material";

import { useLogout } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

export const LogoutButtonComponent: React.FC = () => {
  const { t } = useTranslation();
  const logoutMutation = useLogout();

  return (
    <Button
      variant="outlined"
      color="secondary"
      disabled={logoutMutation.isPending}
      onClick={() => {
        logoutMutation.mutate();
      }}
      sx={{ justifySelf: "start" }}
    >
      {t("account.settings.logout")}
    </Button>
  );
};
