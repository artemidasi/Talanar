import * as React from "react";

import { Alert, Box, Button, Typography } from "@mui/material";

import { SessionFormModal } from "@/features/master-session-form";

import {
  SESSION_ERROR_MESSAGES,
  formatSessionDate,
  getSessionErrorCode,
  useSessions,
} from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";
import { EditIconButton } from "@/shared/ui";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

export const MyAdventuresSectionComponent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const sessionsQuery = useSessions();
  const sessions = sessionsQuery.data ?? [];
  const [isModalOpen, setModalOpen] = React.useState(false);
  const [editingSessionId, setEditingSessionId] = React.useState<string | null>(
    null,
  );
  const editingSession =
    sessions.find((session) => session.id === editingSessionId) ?? null;

  const openCreateModal = (): void => {
    setEditingSessionId(null);
    setModalOpen(true);
  };

  const openEditModal = (sessionId: string): void => {
    setEditingSessionId(sessionId);
    setModalOpen(true);
  };

  const closeModal = (): void => {
    setModalOpen(false);
    setEditingSessionId(null);
  };

  const titleId = `account-${ACCOUNT_SECTION_IDS.adventures}-title`;

  return (
    <Box sx={{ display: "grid", gap: 2 }}>
      <Typography id={titleId} variant="h2">
        {t("account.myAdventures.title")}
      </Typography>

      <Typography color="text.secondary">
        {t("account.myAdventures.lead")}
      </Typography>

      <Box
        sx={{
          mt: 1,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Typography variant="h3">
          {t("account.myAdventures.createdTitle")}
        </Typography>

        <Button variant="contained" size="small" onClick={openCreateModal}>
          {t("account.myAdventures.create")}
        </Button>
      </Box>

      {sessionsQuery.isPending && (
        <Typography color="text.secondary">
          {t("account.myAdventures.loading")}
        </Typography>
      )}

      {sessionsQuery.isError && (
        <Alert severity="error" variant="outlined">
          {t(SESSION_ERROR_MESSAGES[getSessionErrorCode(sessionsQuery.error)])}
        </Alert>
      )}

      {sessionsQuery.isSuccess && sessions.length === 0 && (
        <Typography color="text.secondary">
          {t("account.myAdventures.empty")}
        </Typography>
      )}

      {sessionsQuery.isSuccess && sessions.length > 0 && (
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
          {sessions.map((session) => (
            <Box
              component="li"
              key={session.id}
              sx={{
                p: { xs: 1.5, md: 2 },
                display: "grid",
                gap: 1,
                border: `1px solid ${BORDER_COLORS.subtle}`,
                borderRadius: `${RADII.xl}px`,
                background: SURFACE_COLORS.glass,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Typography variant="h4" sx={{ minWidth: 0 }}>
                  {session.title}
                </Typography>

                <EditIconButton
                  ariaLabel={t("account.myAdventures.edit")}
                  title={t("account.myAdventures.edit")}
                  onClick={() => openEditModal(session.id)}
                />
              </Box>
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
                    {t("account.myAdventures.startDate")}
                  </Typography>

                  <Typography component="dd" sx={{ m: 0 }}>
                    {formatSessionDate(session.startDate, i18n.language)}
                  </Typography>
                </Box>
                {session.endDate !== null && (
                  <Box>
                    <Typography
                      component="dt"
                      variant="body2"
                      color="text.secondary"
                    >
                      {t("account.myAdventures.endDate")}
                    </Typography>

                    <Typography component="dd" sx={{ m: 0 }}>
                      {formatSessionDate(session.endDate, i18n.language)}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      <SessionFormModal
        open={isModalOpen}
        session={editingSession}
        onClose={closeModal}
      />
    </Box>
  );
};
