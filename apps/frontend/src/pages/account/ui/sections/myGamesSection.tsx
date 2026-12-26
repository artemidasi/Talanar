import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { Box, Button, Typography } from "@mui/material";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

export const MyGamesSection: FC = (): ReactElement => {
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

      <Typography variant="h3" sx={{ mt: 2 }}>
        {t("account.myGames.joinTitle")}
      </Typography>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          maxWidth: 760,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
        }}
      >
        <Box sx={{ display: "grid", gap: 2, justifyItems: "start" }}>
          <Typography color="text.secondary">
            {t("account.myGames.joinText")}
          </Typography>
          <Button component={Link} to={ROUTES.adventures} variant="contained">
            {t("account.myGames.allAdventures")}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};
