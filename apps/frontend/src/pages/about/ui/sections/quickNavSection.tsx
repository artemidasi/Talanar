import type * as React from "react";

import { Box, Button } from "@mui/material";

import { useAuthUser } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { QUICK_LINKS } from "./quickNavSection.constants";

const QuickNavSectionComponent: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthUser();
  const visibleLinks = QUICK_LINKS.filter(
    (link) => !("requiresAuth" in link) || Boolean(user),
  );

  return (
    <Box
      component="nav"
      aria-label={t("home.quickNav.label")}
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        p: 2,
        border: `1px solid ${BORDER_COLORS.subtle}`,
        borderRadius: `${RADII.lg}px`,
        background: SURFACE_COLORS.glass,
      }}
    >
      {visibleLinks.map((link) => (
        <Button
          key={link.href}
          href={link.href}
          size="small"
          color="secondary"
          sx={{ px: 2 }}
        >
          {t(link.labelKey)}
        </Button>
      ))}
    </Box>
  );
};

export const QuickNavSection: React.FC = QuickNavSectionComponent;
