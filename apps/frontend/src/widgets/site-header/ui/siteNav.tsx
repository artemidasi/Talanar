import type { FC, ReactElement } from "react";
import { Link, useLocation } from "react-router";

import { Button, Stack } from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";
import { useAuthStore } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

import { MAIN_NAV } from "../model/nav.constants";

const SiteNavComponent: FC = (): ReactElement | null => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { audience } = useAudience();
  const authStore = useAuthStore();
  const visibleItems = MAIN_NAV.filter(
    (item) =>
      (!item.feature || hasAudienceFeature(audience, item.feature)) &&
      (!item.requiresAuth || Boolean(authStore.user)),
  );

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <Stack
      component="nav"
      direction="row"
      spacing={0.5}
      useFlexGap
      aria-label={t("nav.label")}
      sx={{ flexWrap: "wrap", alignItems: "center" }}
    >
      {visibleItems.map((item) => {
        const isActive = item.end
          ? pathname === item.to
          : pathname.startsWith(item.to);

        return (
          <Button
            key={item.to}
            component={Link}
            to={item.to}
            size="small"
            variant={isActive ? "contained" : "text"}
            color="primary"
            sx={{
              minWidth: 0,
              px: 1.5,
              color: isActive ? "primary.contrastText" : "text.secondary",
            }}
          >
            {t(item.labelKey)}
          </Button>
        );
      })}
    </Stack>
  );
};

export const SiteNav: FC = observer(SiteNavComponent);
