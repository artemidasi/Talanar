import * as React from "react";
import { useSearchParams } from "react-router";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { EntityOwnerGuard } from "@/features/entity-owner-guard";
import { SessionFormModal } from "@/features/master-session-form";

import {
  SESSION_STATUSES,
  formatSessionDate,
  groupSessionsByStatus,
  usePublicSessions,
} from "@/entities/session";
import type { SessionStatus } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { EditIconButton } from "@/shared/ui";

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
  const sessionsQuery = usePublicSessions();
  const sessions = sessionsQuery.data ?? [];
  const groupedSessions = groupSessionsByStatus(sessions);
  const editingSession =
    sessions.find((session) => session.id === editingSessionId) ?? null;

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

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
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
        <Box
          component="ul"
          sx={{
            m: 0,
            p: 0,
            listStyle: "none",
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, minmax(0, 1fr))",
            },
          }}
        >
          {statusSessions.map((session) => (
            <Box component="li" key={session.id} sx={{ minWidth: 0 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent sx={{ gap: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography variant="h3" sx={{ minWidth: 0 }}>
                      {session.title}
                    </Typography>

                    <EntityOwnerGuard ownerId={session.masterId}>
                      <EditIconButton
                        ariaLabel={t("adventures.edit")}
                        title={t("adventures.edit")}
                        onClick={() => setEditingSessionId(session.id)}
                      />
                    </EntityOwnerGuard>
                  </Box>

                  {session.description && (
                    <Typography variant="body2" color="text.secondary">
                      {session.description}
                    </Typography>
                  )}

                  <Box
                    component="dl"
                    sx={{
                      m: 0,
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
                        {t("adventures.format")}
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
                        {t("adventures.startDate")}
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
                          {t("adventures.endDate")}
                        </Typography>

                        <Typography component="dd" sx={{ m: 0 }}>
                          {formatSessionDate(session.endDate, i18n.language)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      )}

      <SessionFormModal
        open={editingSession !== null}
        session={editingSession}
        onClose={() => setEditingSessionId(null)}
      />
    </Box>
  );
};
