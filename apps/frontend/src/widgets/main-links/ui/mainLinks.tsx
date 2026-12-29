import type * as React from "react";
import { Link } from "react-router";

import { Box, Card, CardContent, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";
import { useAuthUser } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, TRANSITIONS } from "@/shared/theme";

import { MAIN_LINKS } from "../model/mainLinks.constants";

export const MainLinksComponent: React.FC = observer(() => {
  const { t } = useTranslation();
  const { audience } = useAudience();
  const { user } = useAuthUser();

  const isAuthenticated = Boolean(user);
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
        sx={{ display: "grid", gap: 2 }}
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
            <CardContent sx={{ p: 2, gap: 1 }}>
              <Typography variant="h3">{t(link.labelKey)}</Typography>

              <Typography variant="body2" color="text.secondary">
                {t(link.textKey)}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
});
