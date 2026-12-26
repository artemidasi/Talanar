import type { FC, ReactElement } from "react";

import { Box, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { MasterSessionForm } from "@/features/master-session-form";

import { useSessionStore } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

const MyAdventuresSectionComponent: FC = (): ReactElement => {
  const { t, i18n } = useTranslation();
  const store = useSessionStore();
  const titleId = `account-${ACCOUNT_SECTION_IDS.adventures}-title`;

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography id={titleId} variant="h2">
        {t("account.myAdventures.title")}
      </Typography>
      <Typography color="text.secondary">
        {t("account.myAdventures.lead")}
      </Typography>

      <Typography variant="h3" sx={{ mt: 1 }}>
        {t("account.myAdventures.formTitle")}
      </Typography>
      <MasterSessionForm />

      <Typography variant="h3" sx={{ mt: 2 }}>
        {t("account.myAdventures.createdTitle")}
      </Typography>

      {store.sessions.length === 0 ? (
        <Typography color="text.secondary">
          {t("account.myAdventures.empty")}
        </Typography>
      ) : (
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: "none",
            display: "grid",
            gap: 2,
            maxWidth: 760,
          }}
        >
          {store.sessions.map((session) => (
            <Box
              component="li"
              key={session.id}
              sx={{
                p: { xs: 2, md: 3 },
                display: "grid",
                gap: 1,
                border: `1px solid ${BORDER_COLORS.subtle}`,
                borderRadius: `${RADII.xl}px`,
                background: SURFACE_COLORS.glass,
              }}
            >
              <Typography variant="h4">{session.title}</Typography>
              {session.description && (
                <Typography color="text.secondary">
                  {session.description}
                </Typography>
              )}
              <Box
                component="dl"
                sx={{
                  m: 0,
                  mt: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                }}
              >
                <Box>
                  <Typography
                    component="dt"
                    variant="body2"
                    color="text.secondary"
                  >
                    {t("account.myAdventures.format")}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0 }}>
                    {t(`masterSession.formats.${session.format}.title`)}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    component="dt"
                    variant="body2"
                    color="text.secondary"
                  >
                    {t("account.myAdventures.players")}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0 }}>
                    {session.maxPlayers}
                  </Typography>
                </Box>
                {session.plannedSessions !== null && (
                  <Box>
                    <Typography
                      component="dt"
                      variant="body2"
                      color="text.secondary"
                    >
                      {t("account.myAdventures.plannedSessions")}
                    </Typography>
                    <Typography component="dd" sx={{ m: 0 }}>
                      {session.plannedSessions}
                    </Typography>
                  </Box>
                )}
                <Box>
                  <Typography
                    component="dt"
                    variant="body2"
                    color="text.secondary"
                  >
                    {t("account.myAdventures.createdAt")}
                  </Typography>
                  <Typography component="dd" sx={{ m: 0 }}>
                    {new Date(session.createdAt).toLocaleDateString(
                      i18n.language,
                    )}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export const MyAdventuresSection: FC = observer(MyAdventuresSectionComponent);
