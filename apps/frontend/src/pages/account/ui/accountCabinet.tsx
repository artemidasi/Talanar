import type { FC, ReactElement } from "react";
import { Link, useLocation } from "react-router";

import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../model/account.constants";
import { ACCOUNT_SECTIONS } from "./accountSections";

const AccountCabinetComponent: FC = (): ReactElement | null => {
  const { t } = useTranslation();
  const { audience } = useAudience();
  const { hash } = useLocation();
  const visibleSections = ACCOUNT_SECTIONS.filter(
    (section) =>
      !section.feature || hasAudienceFeature(audience, section.feature),
  );
  const requestedId = hash.replace(/^#/, "");
  const activeSection =
    visibleSections.find((section) => section.id === requestedId) ??
    visibleSections.find(
      (section) => section.id === ACCOUNT_SECTION_IDS.settings,
    ) ??
    visibleSections[0];

  if (!activeSection) {
    return null;
  }

  const ActiveSection = activeSection.component;
  const hasFeatureSections = visibleSections.some((section) =>
    Boolean(section.feature),
  );

  return (
    <Box
      sx={{
        display: "grid",
        gap: 3,
        alignItems: "start",
        maxWidth: 1120,
        gridTemplateColumns: {
          xs: "1fr",
          md: "260px minmax(0, 1fr)",
        },
      }}
    >
      <Box
        component="nav"
        aria-label={t("account.nav.label")}
        sx={{
          p: 1,
          border: `1px solid ${BORDER_COLORS.subtle}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
        }}
      >
        <List disablePadding sx={{ display: "grid", gap: 1 }}>
          {visibleSections.map((section) => {
            const isActive = section.id === activeSection.id;

            return (
              <ListItemButton
                key={section.id}
                component={Link}
                to={`${ROUTES.account}#${section.id}`}
                selected={isActive}
                aria-current={isActive ? "page" : undefined}
                sx={{ borderRadius: `${RADII.lg}px` }}
              >
                <ListItemText
                  primary={t(section.labelKey)}
                  slotProps={{
                    primary: {
                      variant: "body2",
                      sx: { fontWeight: isActive ? 700 : 500 },
                    },
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Box sx={{ minWidth: 0, display: "grid", gap: 2 }}>
        <Box
          component="section"
          id={activeSection.id}
          aria-labelledby={`account-${activeSection.id}-title`}
          sx={{ display: "grid", gap: 2 }}
        >
          <ActiveSection />
        </Box>

        {!hasFeatureSections && (
          <Typography color="text.secondary">
            {t("account.legalNotice")}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export const AccountCabinet: FC = observer(AccountCabinetComponent);
