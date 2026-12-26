import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { Box, Button, Chip, Stack, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BACKGROUNDS, BORDER_COLORS, RADII } from "@/shared/theme";

const HomeHeroComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const authStore = useAuthStore();

  return (
    <Box
      component="section"
      aria-labelledby="home-hero-title"
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "minmax(0, 3fr) minmax(280px, 2fr)",
        },
        gap: 4,
        alignItems: "center",
        pt: { xs: 1, md: 2 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="overline" component="p" color="primary.light">
          {t("home.hero.eyebrow")}
        </Typography>
        <Typography id="home-hero-title" variant="h1" sx={{ mt: 1, mb: 2 }}>
          {t("home.hero.title")}
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ maxWidth: 640 }}
        >
          {t("home.hero.lead")}
        </Typography>
        {authStore.user && (
          <Stack
            direction="row"
            spacing={2}
            useFlexGap
            sx={{ mt: 3, flexWrap: "wrap" }}
          >
            <Button
              component={Link}
              to={`${ROUTES.account}#my-adventures`}
              variant="contained"
              size="large"
            >
              {t("home.hero.primaryCta")}
            </Button>
            <Button
              component={Link}
              to={`${ROUTES.account}#my-games`}
              variant="outlined"
              size="large"
            >
              {t("home.hero.secondaryCta")}
            </Button>
          </Stack>
        )}
      </Box>

      <Box
        component="aside"
        aria-label={t("home.hero.panelLabel")}
        sx={{
          position: "relative",
          overflow: "hidden",
          p: { xs: 3, md: 4 },
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: `${RADII.lg}px`,
          background: BACKGROUNDS.card,
        }}
      >
        <Typography
          variant="overline"
          component="p"
          color="primary.light"
          sx={{ position: "relative" }}
        >
          {t("home.hero.panelMark")}
        </Typography>
        <Typography variant="h2" sx={{ position: "relative", mt: 1, mb: 2 }}>
          {t("home.hero.panelTitle")}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ position: "relative" }}
        >
          {t("home.hero.panelText")}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ position: "relative", mt: 3, flexWrap: "wrap" }}
        >
          <Chip label={t("home.hero.panelTagAdventures")} size="small" />
          <Chip label={t("home.hero.panelTagCampaigns")} size="small" />
          <Chip label={t("home.hero.panelTagCharacters")} size="small" />
        </Stack>
      </Box>
    </Box>
  );
};

export const HomeHero: FC = observer(HomeHeroComponent);
