import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Stack,
  Typography,
} from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";
import { useAuthStore } from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, TRANSITIONS } from "@/shared/theme";

import { MAIN_LINKS, NEWS_TOPICS } from "./mainPage.constants";

const MainPageComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const { audience } = useAudience();
  const authStore = useAuthStore();
  const isAuthenticated = Boolean(authStore.user);
  const showStartButton = hasAudienceFeature(audience, "individualContent");
  const visibleLinks = MAIN_LINKS.filter((link) => {
    if ("feature" in link && !hasAudienceFeature(audience, link.feature)) {
      return false;
    }

    if ("requiresAuth" in link && !isAuthenticated) {
      return false;
    }

    if ("guestOnly" in link && isAuthenticated) {
      return false;
    }

    return true;
  });

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: { xs: 4, md: 5 } }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="overline" component="p" color="primary.light">
            {t("main.eyebrow")}
          </Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 1.5 }}>
            {t("main.title")}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ fontSize: { xs: "1rem", md: "1.125rem" } }}
          >
            {t("main.lead")}
          </Typography>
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
              md: "minmax(0, 1.7fr) minmax(280px, 1fr)",
            },
          }}
        >
          <Box
            component="section"
            aria-labelledby="news-list-title"
            sx={{ display: "grid", gap: 2 }}
          >
            <Typography id="news-list-title" variant="h2">
              {t("main.feed.title")}
            </Typography>
            <Card sx={{ borderRadius: `${RADII.lg}px` }}>
              <CardContent
                sx={{
                  gap: 1.5,
                  p: { xs: 2.5, md: 3.5 },
                  minHeight: { xs: 220, md: 280 },
                }}
              >
                <Chip
                  label={t("main.feed.soon")}
                  size="small"
                  sx={{ alignSelf: "flex-start" }}
                />
                <Typography variant="h3" sx={{ mt: 1 }}>
                  {t("main.feed.placeholderTitle")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("main.feed.placeholderText")}
                </Typography>
                <Stack
                  component="ul"
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{
                    mt: "auto",
                    pt: 2,
                    flexWrap: "wrap",
                    listStyle: "none",
                    m: 0,
                    p: 0,
                  }}
                >
                  {NEWS_TOPICS.map((topic) => (
                    <Box component="li" key={topic}>
                      <Chip
                        label={t(`main.feed.topics.${topic}`)}
                        size="small"
                      />
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Box
            component="aside"
            aria-labelledby="main-links-title"
            sx={{ display: "grid", gap: 2 }}
          >
            <Typography id="main-links-title" variant="h2">
              {t("main.links.title")}
            </Typography>
            <Box
              component="nav"
              aria-label={t("main.links.title")}
              sx={{ display: "grid", gap: 1.5 }}
            >
              {visibleLinks.map((link) => (
                <Card
                  key={link.to}
                  component={Link}
                  to={link.to}
                  sx={{
                    display: "block",
                    textDecoration: "none",
                    transition: `border-color ${TRANSITIONS.fast}`,
                    "&:hover": {
                      borderColor: BORDER_COLORS.accent,
                    },
                  }}
                >
                  <CardContent sx={{ p: 2, gap: 0.5 }}>
                    <Typography variant="h3">{t(link.labelKey)}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t(link.textKey)}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export const MainPage: FC = observer(MainPageComponent);
