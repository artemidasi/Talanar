import type * as React from "react";
import { Link } from "react-router";

import { Box, Button, Container, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { MainFeed } from "@/widgets/main-feed";
import { MainLinks } from "@/widgets/main-links";

import { hasAudienceFeature, useAudience } from "@/entities/audience";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

export const MainPageComponent: React.FC = observer(() => {
  const { t } = useTranslation();
  const { audience } = useAudience();

  const showStartButton = hasAudienceFeature(audience, "individualContent");

  return (
    <Box component="main" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: { xs: 4, md: 5 } }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="overline" component="p" color="primary.light">
            {t("main.eyebrow")}
          </Typography>

          <Typography variant="h1" sx={{ mt: 1, mb: 2 }}>
            {t("main.title")}
          </Typography>

          <Typography color="text.secondary">{t("main.lead")}</Typography>
          {showStartButton && (
            <Button
              component={Link}
              to={ROUTES.account}
              variant="contained"
              size="large"
              sx={{ mt: 3 }}
            >
              {t("main.start")}
            </Button>
          )}
        </Box>

        <Box
          sx={{
            display: "grid",
            gap: 3,
            alignItems: "start",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(0, 5fr) minmax(280px, 3fr)",
            },
          }}
        >
          <MainFeed />

          <MainLinks />
        </Box>
      </Container>
    </Box>
  );
});
