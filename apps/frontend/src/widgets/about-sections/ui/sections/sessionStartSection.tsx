import type * as React from "react";
import { Link } from "react-router";

import { Box, Button, Card, CardContent, Typography } from "@mui/material";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

export const SessionStartSectionComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      id="start"
      aria-labelledby="home-start-title"
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography id="home-start-title" variant="h2">
        {t("home.start.title")}
      </Typography>

      <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
        {t("home.start.lead")}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
        }}
      >
        <Card
          sx={{
            borderColor: BORDER_COLORS.accent,
            background: SURFACE_COLORS.glass,
            borderRadius: `${RADII.xl}px`,
            display: "flex",
          }}
        >
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              p: { xs: 2, md: 3 },
            }}
          >
            <Typography variant="h3">{t("home.start.master.title")}</Typography>

            <Typography color="text.secondary" sx={{ flexGrow: 1 }}>
              {t("home.start.master.text")}
            </Typography>

            <Button
              component={Link}
              to={`${ROUTES.account}#my-adventures`}
              variant="contained"
              sx={{ alignSelf: "flex-start" }}
            >
              {t("home.start.master.cta")}
            </Button>
          </CardContent>
        </Card>

        <Card
          sx={{
            background: SURFACE_COLORS.glass,
            borderRadius: `${RADII.xl}px`,
            display: "flex",
          }}
        >
          <CardContent
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              p: { xs: 2, md: 3 },
            }}
          >
            <Typography variant="h3">{t("home.start.player.title")}</Typography>

            <Typography color="text.secondary" sx={{ flexGrow: 1 }}>
              {t("home.start.player.text")}
            </Typography>

            <Button
              component={Link}
              to={`${ROUTES.account}#my-games`}
              variant="outlined"
              sx={{ alignSelf: "flex-start" }}
            >
              {t("home.start.player.cta")}
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};
