import type * as React from "react";
import { Link } from "react-router";

import { Box, Button, Typography } from "@mui/material";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

export const MyGamesSectionComponent: React.FC = () => {
  const { t } = useTranslation();

  const titleId = `account-${ACCOUNT_SECTION_IDS.games}-title`;

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography id={titleId} variant="h2">
        {t("account.myGames.title")}
      </Typography>

      <Typography color="text.secondary">
        {t("account.myGames.lead")}
      </Typography>

      <Typography variant="h3" sx={{ mt: 1 }}>
        {t("account.myGames.currentTitle")}
      </Typography>

      <Typography color="text.secondary">
        {t("account.myGames.currentEmpty")}
      </Typography>

      <Button
        component={Link}
        to={`${ROUTES.adventures}?status=recruiting`}
        variant="contained"
        size="small"
        sx={{ justifySelf: "start" }}
      >
        {t("account.myGames.joinGame")}
      </Button>
    </Box>
  );
};
