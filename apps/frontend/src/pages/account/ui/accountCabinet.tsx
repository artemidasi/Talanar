import type { FC, ReactElement } from "react";
import { useLocation, useNavigate } from "react-router";

import {
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { MasterSessionForm } from "@/features/master-session-form";
import { PlayerCharacterForm } from "@/features/player-character-form";

import { hasAudienceFeature, useAudience } from "@/entities/audience";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";

import { ACCOUNT_SECTION_IDS } from "../model/account.constants";
import type { AccountRole } from "../model/account.types";

export const AccountCabinet: FC = (): ReactElement => {
  const { t } = useTranslation();
  const { audience } = useAudience();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const showMasterSession = hasAudienceFeature(audience, "masterSession");
  const showPlayerCharacter = hasAudienceFeature(audience, "playerCharacter");
  const roleFromHash: AccountRole =
    hash === `#${ACCOUNT_SECTION_IDS.player}` ? "player" : "master";
  const isHashRoleAvailable =
    (roleFromHash === "master" && showMasterSession) ||
    (roleFromHash === "player" && showPlayerCharacter);
  const activeRole: AccountRole = isHashRoleAvailable
    ? roleFromHash
    : showMasterSession
      ? "master"
      : "player";

  return (
    <Box sx={{ display: "grid", gap: 3, maxWidth: 860 }}>
      {showMasterSession && showPlayerCharacter && (
        <ToggleButtonGroup
          exclusive
          value={activeRole}
          aria-label={t("account.roles.label")}
          onChange={(_event, nextRole: AccountRole | null) => {
            if (nextRole) {
              navigate(`${ROUTES.account}#${ACCOUNT_SECTION_IDS[nextRole]}`, {
                replace: true,
              });
            }
          }}
          sx={{ alignSelf: "flex-start" }}
        >
          <ToggleButton value="master">
            {t("account.roles.master")}
          </ToggleButton>
          <ToggleButton value="player">
            {t("account.roles.player")}
          </ToggleButton>
        </ToggleButtonGroup>
      )}

      {activeRole === "master" && showMasterSession && (
        <Box
          component="section"
          id={ACCOUNT_SECTION_IDS.master}
          aria-labelledby="account-master-title"
          sx={{ display: "grid", gap: 2 }}
        >
          <Typography variant="overline" component="p" color="primary.light">
            {t("account.sections.master")}
          </Typography>
          <Typography id="account-master-title" variant="h2">
            {t("masterSession.title")}
          </Typography>
          <Typography color="text.secondary">
            {t("masterSession.lead")}
          </Typography>
          <MasterSessionForm />
        </Box>
      )}

      {activeRole === "player" && showPlayerCharacter && (
        <Box
          component="section"
          id={ACCOUNT_SECTION_IDS.player}
          aria-labelledby="account-player-title"
          sx={{ display: "grid", gap: 2 }}
        >
          <Typography variant="overline" component="p" color="primary.light">
            {t("account.sections.player")}
          </Typography>
          <Typography id="account-player-title" variant="h2">
            {t("playerCharacter.title")}
          </Typography>
          <Typography color="text.secondary">
            {t("playerCharacter.lead")}
          </Typography>
          <PlayerCharacterForm />
        </Box>
      )}

      {!showMasterSession && !showPlayerCharacter && (
        <Typography color="text.secondary">
          {t("account.legalNotice")}
        </Typography>
      )}
    </Box>
  );
};
