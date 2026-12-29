import type * as React from "react";
import { Link } from "react-router";

import { Box, Button, Stack, Typography } from "@mui/material";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BACKGROUNDS, BORDER_COLORS, RADII } from "@/shared/theme";

export const CtaSectionComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      aria-labelledby="home-cta-title"
      sx={{
        p: { xs: 2, md: 3 },
        border: `1px solid ${BORDER_COLORS.accent}`,
        borderRadius: `${RADII.xl}px`,
        background: BACKGROUNDS.cta,
        display: "grid",
        gap: 2,
      }}
    >
      <Typography id="home-cta-title" variant="h2">
        {t("home.cta.title")}
      </Typography>

      <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
        {t("home.cta.text")}
      </Typography>

      <Stack
        direction="row"
        spacing={2}
        useFlexGap
        sx={{ mt: 1, flexWrap: "wrap" }}
      >
        <Button
          component={Link}
          to={`${ROUTES.account}#my-adventures`}
          variant="contained"
        >
          {t("home.cta.master")}
        </Button>

        <Button
          component={Link}
          to={`${ROUTES.account}#my-games`}
          variant="outlined"
        >
          {t("home.cta.player")}
        </Button>
      </Stack>
    </Box>
  );
};
