import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BACKGROUNDS, BORDER_COLORS, RADII } from "@/shared/theme";

import { Box, Button, Stack, Typography } from "@mui/material";

export const CtaSection: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      aria-labelledby="home-cta-title"
      sx={{
        p: { xs: 3, md: 4 },
        border: `1px solid ${BORDER_COLORS.accent}`,
        borderRadius: `${RADII.xl}px`,
        background: BACKGROUNDS.cta,
        display: "grid",
        gap: 1.5,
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
        spacing={1.5}
        useFlexGap
        sx={{ mt: 1.5, flexWrap: "wrap" }}
      >
        <Button
          component={Link}
          to={`${ROUTES.account}#master-session`}
          variant="contained"
        >
          {t("home.cta.master")}
        </Button>
        <Button
          component={Link}
          to={`${ROUTES.account}#player-character`}
          variant="outlined"
        >
          {t("home.cta.player")}
        </Button>
      </Stack>
    </Box>
  );
};
