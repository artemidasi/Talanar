import * as React from "react";
import { useSearchParams } from "react-router";

import { Alert, Box, Tab, Tabs, Typography } from "@mui/material";

import { DeleteSessionDialog } from "@/features/delete-session";
import { EntityOwnerGuard } from "@/features/entity-owner-guard";
import { SessionFormModal } from "@/features/master-session-form";

import {
  SESSION_STATUSES,
  SessionCardComponent,
  SessionCardsGridComponent,
  formatSessionDate,
  groupSessionsByStatus,
  usePublicSessions,
} from "@/entities/session";
import type { SessionCardMetaItem, SessionStatus } from "@/entities/session";

import { getSessionDetailPath } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { DeleteIconButton, EditIconButton, ViewIconButton } from "@/shared/ui";

const ADVENTURE_STATUS_TABS: readonly SessionStatus[] = [
  "ongoing",
  "recruiting",
  "finished",
];

export const AdventureListComponent: React.FC = () => {
  const { t, i18n } = useTranslation();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeStatus =
    SESSION_STATUSES.find((status) => status === searchParams.get("status")) ??
    "ongoing";

  const [editingSessionId, setEditingSessionId] = React.useState<string | null>(
    null,
  );
  const [deletingSessionId, setDeletingSessionId] = React.useState<
    string | null
  >(null);

  const sessionsQuery = usePublicSessions();
  const sessions = sessionsQuery.data ?? [];
  const groupedSessions = groupSessionsByStatus(sessions);

  const editingSession =
    sessions.find((session) => session.id === editingSessionId) ?? null;
  const deletingSession =
    sessions.find((session) => session.id === deletingSessionId) ?? null;

  if (sessionsQuery.isPending) {
    return (
      <Typography color="text.secondary">{t("adventures.loading")}</Typography>
    );
  }

  if (sessionsQuery.isError) {
    return (
      <Alert severity="error" variant="outlined">
        {t("adventures.loadError")}
      </Alert>
    );
  }

  if (sessions.length === 0) {
    return (
      <Typography color="text.secondary">{t("adventures.empty")}</Typography>
    );
  }

  const statusSessions = groupedSessions[activeStatus];

  const getMetaItems = (
    session: (typeof sessions)[number],
  ): SessionCardMetaItem[] => {
    const items: SessionCardMetaItem[] = [
      {
        label: t("adventures.format"),
        value: t(`masterSession.formats.${session.format}.title`),
      },
      {
        label: t("adventures.startDate"),
        value: formatSessionDate(session.startDate, i18n.language),
      },
    ];

    if (session.endDate !== null) {
      items.push({
        label: t("adventures.endDate"),
        value: formatSessionDate(session.endDate, i18n.language),
      });
    }

    return items;
  };

  return (
    <Box sx={{ display: "grid", gap: 3, minWidth: 0 }}>
      <Tabs
        value={activeStatus}
        onChange={(_event, value: SessionStatus) => {
          setSearchParams({ status: value });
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

      {statusSessions.length === 0 ? (
        <Typography color="text.secondary">
          {t("adventures.emptyStatus")}
        </Typography>
      ) : (
        <SessionCardsGridComponent>
          {statusSessions.map((session) => (
            <Box
              component="li"
              key={session.id}
              sx={{ minWidth: 0, display: "flex" }}
            >
              <SessionCardComponent
                title={session.title}
                titleVariant="h3"
                meta={getMetaItems(session)}
                actions={
                  <>
                    <ViewIconButton
                      ariaLabel={t("adventures.open")}
                      title={t("adventures.open")}
                      to={getSessionDetailPath(session.id)}
                    />

                    <EntityOwnerGuard ownerId={session.masterId}>
                      <EditIconButton
                        ariaLabel={t("adventures.edit")}
                        title={t("adventures.edit")}
                        onClick={() => setEditingSessionId(session.id)}
                      />

                      <DeleteIconButton
                        ariaLabel={t("adventures.delete")}
                        title={t("adventures.delete")}
                        onClick={() => setDeletingSessionId(session.id)}
                      />
                    </EntityOwnerGuard>
                  </>
                }
              />
            </Box>
          ))}
        </SessionCardsGridComponent>
      )}

      <SessionFormModal
        open={editingSession !== null}
        session={editingSession}
        onClose={() => setEditingSessionId(null)}
      />

      <DeleteSessionDialog
        session={deletingSession}
        onClose={() => setDeletingSessionId(null)}
      />
    </Box>
  );
};
