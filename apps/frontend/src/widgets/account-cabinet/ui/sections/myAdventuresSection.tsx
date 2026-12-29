import * as React from "react";

import { Alert, Box, Button, Tab, Tabs, Typography } from "@mui/material";

import { DeleteSessionDialog } from "@/features/delete-session";
import { SessionFormModal } from "@/features/master-session-form";

import {
  SESSION_ERROR_MESSAGES,
  SESSION_STATUSES,
  SessionCardComponent,
  SessionCardsGridComponent,
  formatSessionDate,
  getSessionErrorCode,
  groupSessionsByStatus,
  useSessions,
} from "@/entities/session";
import type { SessionCardMetaItem, SessionStatus } from "@/entities/session";

import { getSessionDetailPath } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { DeleteIconButton, EditIconButton, ViewIconButton } from "@/shared/ui";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

const ADVENTURE_STATUS_TABS: readonly SessionStatus[] = [
  "ongoing",
  "recruiting",
  "finished",
];

export const MyAdventuresSectionComponent: React.FC = () => {
  const { t, i18n } = useTranslation();

  const sessionsQuery = useSessions();
  const sessions = sessionsQuery.data ?? [];
  const groupedSessions = React.useMemo(
    () => groupSessionsByStatus(sessions),
    [sessions],
  );

  const [selectedStatus, setSelectedStatus] =
    React.useState<SessionStatus | null>(null);
  const activeStatus =
    selectedStatus ??
    ADVENTURE_STATUS_TABS.find(
      (status) => groupedSessions[status].length > 0,
    ) ??
    "ongoing";
  const activeSessions = groupedSessions[activeStatus];

  const [isModalOpen, setModalOpen] = React.useState(false);
  const [editingSessionId, setEditingSessionId] = React.useState<string | null>(
    null,
  );
  const [deletingSessionId, setDeletingSessionId] = React.useState<
    string | null
  >(null);

  const editingSession =
    sessions.find((session) => session.id === editingSessionId) ?? null;
  const deletingSession =
    sessions.find((session) => session.id === deletingSessionId) ?? null;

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

  const getMetaItems = (
    session: (typeof sessions)[number],
  ): SessionCardMetaItem[] => {
    const items: SessionCardMetaItem[] = [
      {
        label: t("account.myAdventures.format"),
        value: t(`masterSession.formats.${session.format}.title`),
      },
      {
        label: t("account.myAdventures.players"),
        value: session.maxPlayers,
      },
    ];

    if (session.plannedSessions !== null) {
      items.push({
        label: t("account.myAdventures.plannedSessions"),
        value: session.plannedSessions,
      });
    }

    items.push({
      label: t("account.myAdventures.startDate"),
      value: formatSessionDate(session.startDate, i18n.language),
    });

    if (session.endDate !== null) {
      items.push({
        label: t("account.myAdventures.endDate"),
        value: formatSessionDate(session.endDate, i18n.language),
      });
    }

    return items;
  };

  const titleId = `account-${ACCOUNT_SECTION_IDS.adventures}-title`;

  return (
    <Box sx={{ display: "grid", gap: 2, minWidth: 0 }}>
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
        <>
          <Tabs
            value={activeStatus}
            onChange={(_event, value: SessionStatus) => {
              if (SESSION_STATUSES.includes(value)) {
                setSelectedStatus(value);
              }
            }}
            aria-label={t("adventures.tabs.label")}
            variant="scrollable"
            allowScrollButtonsMobile
            sx={{ alignSelf: "flex-start", maxWidth: "100%" }}
          >
            {ADVENTURE_STATUS_TABS.map((status) => (
              <Tab
                key={status}
                value={status}
                label={t(`adventures.tabs.${status}`)}
              />
            ))}
          </Tabs>

          {activeSessions.length === 0 ? (
            <Typography color="text.secondary">
              {t("adventures.emptyStatus")}
            </Typography>
          ) : (
            <SessionCardsGridComponent>
              {activeSessions.map((session) => (
                <Box
                  component="li"
                  key={session.id}
                  sx={{ minWidth: 0, display: "flex" }}
                >
                  <SessionCardComponent
                    title={session.title}
                    titleVariant="h4"
                    meta={getMetaItems(session)}
                    actions={
                      <>
                        <ViewIconButton
                          ariaLabel={t("account.myAdventures.open")}
                          title={t("account.myAdventures.open")}
                          to={getSessionDetailPath(session.id)}
                        />

                        <EditIconButton
                          ariaLabel={t("account.myAdventures.edit")}
                          title={t("account.myAdventures.edit")}
                          onClick={() => openEditModal(session.id)}
                        />

                        <DeleteIconButton
                          ariaLabel={t("account.myAdventures.delete")}
                          title={t("account.myAdventures.delete")}
                          onClick={() => setDeletingSessionId(session.id)}
                        />
                      </>
                    }
                  />
                </Box>
              ))}
            </SessionCardsGridComponent>
          )}
        </>
      )}

      <SessionFormModal
        open={isModalOpen}
        session={editingSession}
        onClose={closeModal}
      />

      <DeleteSessionDialog
        session={deletingSession}
        onClose={() => setDeletingSessionId(null)}
      />
    </Box>
  );
};
