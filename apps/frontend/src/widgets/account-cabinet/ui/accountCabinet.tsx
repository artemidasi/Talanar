import type * as React from "react";
import { useLocation, useNavigate } from "react-router";

import { TabContext, TabList, TabPanel } from "@mui/lab";
import { Box, Tab, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

import {
  ACCOUNT_SECTION_IDS,
  ACCOUNT_SECTIONS,
} from "../model/account.constants";
import type { AccountSectionId } from "../model/account.types";
import { AccountSectionContentComponent } from "./accountSectionContent";

export const AccountCabinetComponent: React.FC = observer(() => {
  const { t } = useTranslation();

  const { audience } = useAudience();

  const { hash } = useLocation();
  const navigate = useNavigate();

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

  const hasFeatureSections = visibleSections.some((section) =>
    Boolean(section.feature),
  );

  const handleSectionChange = (
    _event: React.SyntheticEvent,
    nextSectionId: AccountSectionId,
  ): void => {
    navigate(`${ROUTES.account}#${nextSectionId}`);
  };

  return (
    <TabContext value={activeSection.id}>
      <Box sx={{ display: "grid", gap: 2, maxWidth: 1120 }}>
        <TabList
          onChange={handleSectionChange}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label={t("account.nav.label")}
          sx={{ maxWidth: "100%" }}
        >
          {visibleSections.map((section) => (
            <Tab
              key={section.id}
              value={section.id}
              label={t(section.labelKey)}
            />
          ))}
        </TabList>

        {visibleSections.map((section) => (
          <TabPanel
            key={section.id}
            value={section.id}
            sx={{ p: 0, minWidth: 0 }}
          >
            <AccountSectionContentComponent sectionId={section.id} />
          </TabPanel>
        ))}

        {!hasFeatureSections && (
          <Typography color="text.secondary">
            {t("account.legalNotice")}
          </Typography>
        )}
      </Box>
    </TabContext>
  );
});
