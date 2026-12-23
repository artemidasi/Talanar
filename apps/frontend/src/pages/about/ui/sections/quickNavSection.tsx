import type { FC, ReactElement } from "react";

import { Box, Button } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { QUICK_LINKS } from "./quickNavSection.constants";

const QuickNavSectionComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const authStore = useAuthStore();
  const visibleLinks = QUICK_LINKS.filter(
    (link) => !("requiresAuth" in link) || Boolean(authStore.user),
  );

  return (
    <Box
      component="nav"
      aria-label={t("home.quickNav.label")}
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        p: 1.5,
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
          sx={{ px: 1.75 }}
        >
          {t(link.labelKey)}
        </Button>
      ))}
    </Box>
  );
};

export const QuickNavSection: FC = observer(QuickNavSectionComponent);
