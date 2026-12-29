import * as React from "react";
import { Link, useParams } from "react-router";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  Typography,
} from "@mui/material";

import { AddSessionPlayerForm } from "@/features/add-session-player";
import { DeleteSessionDialog } from "@/features/delete-session";
import { useIsEntityOwner } from "@/features/entity-owner-guard";
import { SessionFormModal } from "@/features/master-session-form";

import {
  SESSION_ERROR_MESSAGES,
  formatSessionDate,
  getSessionErrorCode,
  getSessionStatus,
  usePublicSession,
} from "@/entities/session";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";
import { DeleteIconButton, EditIconButton } from "@/shared/ui";

type DetailItemProps = {
  children: React.ReactNode;
  label: string;
};

const DetailItem: React.FC<DetailItemProps> = ({ children, label }) => (
  <Box>
    <Typography component="dt" variant="body2" color="text.secondary">
      {label}
    </Typography>

    <Typography component="dd" sx={{ m: 0 }}>
      {children}
    </Typography>
  </Box>
);

export const SessionPageComponent: React.FC = () => {
  const { sessionId = "" } = useParams();
  const { t, i18n } = useTranslation();

  const sessionQuery = usePublicSession(sessionId);
  const session = sessionQuery.data ?? null;
  const isOwner = useIsEntityOwner(session?.masterId ?? "");

  const [isEditOpen, setEditOpen] = React.useState(false);
  const [isDeleteOpen, setDeleteOpen] = React.useState(false);

  const status = session ? getSessionStatus(session) : null;
  const errorCode = sessionQuery.isError
    ? getSessionErrorCode(sessionQuery.error)
    : null;

  return (
    <Box component="main" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: 3 }}>
        <Button
          component={Link}
          to={ROUTES.adventures}
          variant="text"
          size="small"
          sx={{ justifySelf: "start", px: 0 }}
        >
          {t("sessionPage.back")}
        </Button>

        {sessionQuery.isPending && (
          <Typography color="text.secondary">
            {t("sessionPage.loading")}
          </Typography>
        )}

        {errorCode && (
          <Alert severity="error" variant="outlined">
            {t(SESSION_ERROR_MESSAGES[errorCode])}
          </Alert>
        )}

        {session && (
          <>
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ display: "grid", gap: 1, minWidth: 0 }}>
                <Typography
                  variant="overline"
                  component="p"
                  color="primary.light"
                >
                  {t(`masterSession.formats.${session.format}.title`)}
                </Typography>

                <Typography
                  variant="h1"
                  sx={{ fontSize: { xs: "2rem", md: "2.6rem" } }}
                >
                  {session.title}
                </Typography>

                {status && (
                  <Typography color="text.secondary">
                    {t(`adventures.tabs.${status}`)}
                  </Typography>
                )}
              </Box>

              {isOwner && (
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", flexShrink: 0 }}
                >
                  <EditIconButton
                    ariaLabel={t("sessionPage.edit")}
                    title={t("sessionPage.edit")}
                    onClick={() => setEditOpen(true)}
                  />

                  <DeleteIconButton
                    ariaLabel={t("sessionPage.delete")}
                    title={t("sessionPage.delete")}
                    onClick={() => setDeleteOpen(true)}
                  />
                </Stack>
              )}
            </Box>

            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "minmax(0, 1fr) 340px",
                },
                alignItems: "start",
              }}
            >
              <Stack spacing={2}>
                <Card>
                  <CardContent sx={{ gap: 2 }}>
                    <Typography variant="h3" component="h2">
                      {t("sessionPage.detailsTitle")}
                    </Typography>

                    <Box
                      component="dl"
                      sx={{
                        m: 0,
                        display: "grid",
                        gap: 1.5,
                        gridTemplateColumns: {
                          xs: "1fr 1fr",
                          sm: "repeat(3, minmax(0, 1fr))",
                        },
                      }}
                    >
                      <DetailItem label={t("sessionPage.format")}>
                        {t(`masterSession.formats.${session.format}.title`)}
                      </DetailItem>

                      {status && (
                        <DetailItem label={t("sessionPage.status")}>
                          {t(`adventures.tabs.${status}`)}
                        </DetailItem>
                      )}

                      <DetailItem label={t("sessionPage.startDate")}>
                        {formatSessionDate(session.startDate, i18n.language)}
                      </DetailItem>

                      <DetailItem label={t("sessionPage.endDate")}>
                        {session.endDate !== null
                          ? formatSessionDate(session.endDate, i18n.language)
                          : t("sessionPage.endDateUnset")}
                      </DetailItem>

                      <DetailItem label={t("sessionPage.maxPlayers")}>
                        {session.maxPlayers}
                      </DetailItem>

                      {session.plannedSessions !== null && (
                        <DetailItem label={t("sessionPage.plannedSessions")}>
                          {session.plannedSessions}
                        </DetailItem>
                      )}
                    </Box>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ gap: 1.5 }}>
                    <Typography variant="h3" component="h2">
                      {t("sessionPage.descriptionTitle")}
                    </Typography>

                    <Typography
                      color={
                        session.description ? "text.primary" : "text.secondary"
                      }
                      sx={{ whiteSpace: "pre-line" }}
                    >
                      {session.description || t("sessionPage.descriptionEmpty")}
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ gap: 1 }}>
                    <Typography variant="h3" component="h2">
                      {t("sessionPage.upcomingTitle")}
                    </Typography>

                    <Typography color="text.secondary">
                      {t("sessionPage.upcomingText")}
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>

              <Card>
                <CardContent sx={{ gap: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography variant="h3" component="h2">
                      {t("sessionPage.playersTitle")}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {t("sessionPage.playersCount", {
                        count: session.players.length,
                        max: session.maxPlayers,
                      })}
                    </Typography>
                  </Box>

                  {session.players.length === 0 ? (
                    <Typography color="text.secondary">
                      {t("sessionPage.playersEmpty")}
                    </Typography>
                  ) : (
                    <Box
                      component="ul"
                      sx={{
                        m: 0,
                        p: 0,
                        listStyle: "none",
                        display: "grid",
                        gap: 1,
                      }}
                    >
                      {session.players.map((player) => (
                        <Box
                          component="li"
                          key={player.userId}
                          sx={{
                            p: 1.25,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                            border: `1px solid ${BORDER_COLORS.subtle}`,
                            borderRadius: `${RADII.md}px`,
                            background: SURFACE_COLORS.glass,
                          }}
                        >
                          <Typography>{player.login}</Typography>

                          <Typography variant="body2" color="text.secondary">
                            {t("sessionPage.joinedAt")}:{" "}
                            {new Date(player.joinedAt).toLocaleDateString(
                              i18n.language,
                            )}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}

                  {isOwner && <AddSessionPlayerForm session={session} />}
                </CardContent>
              </Card>
            </Box>

            <SessionFormModal
              open={isEditOpen}
              session={session}
              onClose={() => setEditOpen(false)}
            />
          </>
        )}

        <DeleteSessionDialog
          session={isDeleteOpen ? session : null}
          onClose={() => setDeleteOpen(false)}
        />
      </Container>
    </Box>
  );
};
