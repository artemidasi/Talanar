import type { FC, ReactElement } from "react";
import { useState } from "react";

import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { useTranslation } from "@/shared/i18n";

import {
  ADVENTURE_STATUS_FILTERS,
  PUBLIC_ADVENTURES,
} from "../model/adventures.constants";
import type { AdventureStatusFilter } from "../model/adventures.types";

export const AdventuresPage: FC = (): ReactElement => {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] =
    useState<AdventureStatusFilter>("all");
  const visibleAdventures =
    statusFilter === "all"
      ? PUBLIC_ADVENTURES
      : PUBLIC_ADVENTURES.filter(
          (adventure) => adventure.status === statusFilter,
        );

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: 3 }}>
        <Box sx={{ maxWidth: 760 }}>
          <Typography variant="overline" component="p" color="primary.light">
            {t("adventures.eyebrow")}
          </Typography>
          <Typography variant="h1" sx={{ mt: 1, mb: 2 }}>
            {t("adventures.title")}
          </Typography>
          <Typography color="text.secondary">{t("adventures.lead")}</Typography>
        </Box>

        <ToggleButtonGroup
          exclusive
          value={statusFilter}
          aria-label={t("adventures.filters.label")}
          onChange={(_event, nextFilter: AdventureStatusFilter | null) => {
            if (nextFilter) {
              setStatusFilter(nextFilter);
            }
          }}
          sx={{ alignSelf: "flex-start" }}
        >
          {ADVENTURE_STATUS_FILTERS.map((filter) => (
            <ToggleButton key={filter} value={filter}>
              {t(`adventures.filters.${filter}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {visibleAdventures.length === 0 ? (
          <Typography color="text.secondary">
            {t("adventures.empty")}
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
            {visibleAdventures.map((adventure) => (
              <Box component="li" key={adventure.id} sx={{ minWidth: 0 }}>
                <Card sx={{ height: "100%" }}>
                  <CardContent sx={{ gap: 2 }}>
                    <Chip
                      label={t(`adventures.statuses.${adventure.status}`)}
                      color={
                        adventure.status === "recruiting"
                          ? "primary"
                          : "default"
                      }
                      size="small"
                      sx={{ alignSelf: "flex-start" }}
                    />
                    <Typography variant="h2">{adventure.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {adventure.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>
        )}

        <Typography variant="body2" color="text.secondary">
          {t("adventures.note")}
        </Typography>
      </Container>
    </Box>
  );
};
