import type * as React from "react";

import { Box, Card, CardContent, Stack, Typography } from "@mui/material";

export type SessionCardMetaItem = {
  label: string;
  value: string | number;
};

type SessionCardProps = {
  title: string;
  titleVariant: "h3" | "h4";
  actions: React.ReactNode;
  meta: readonly SessionCardMetaItem[];
};

type SessionCardsGridProps = {
  children: React.ReactNode;
};

export const SessionCardsGridComponent: React.FC<SessionCardsGridProps> = ({
  children,
}) => {
  return (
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
          sm: "repeat(2, minmax(0, 1fr))",
        },
        alignItems: "stretch",
      }}
    >
      {children}
    </Box>
  );
};

export const SessionCardComponent: React.FC<SessionCardProps> = ({
  title,
  titleVariant,
  actions,
  meta,
}) => {
  return (
    <Card sx={{ flex: 1, minWidth: 0, height: "100%" }}>
      <CardContent
        sx={{
          p: { xs: 1.5, md: 2 },
          gap: { xs: 1.5, md: 2 },
          "&:last-child": {
            pb: { xs: 1.5, md: 2 },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1,
            minWidth: 0,
          }}
        >
          <Typography
            variant={titleVariant}
            sx={{ minWidth: 0, overflowWrap: "anywhere" }}
          >
            {title}
          </Typography>

          <Stack
            direction="row"
            spacing={0.75}
            sx={{ alignItems: "center", flexShrink: 0 }}
          >
            {actions}
          </Stack>
        </Box>

        <Box
          component="dl"
          sx={{
            m: 0,
            display: "flex",
            flexWrap: "wrap",
            columnGap: 2,
            rowGap: 1,
            minWidth: 0,
          }}
        >
          {meta.map((item) => (
            <Box key={item.label} sx={{ minWidth: 0 }}>
              <Typography component="dt" variant="body2" color="text.secondary">
                {item.label}
              </Typography>

              <Typography
                component="dd"
                sx={{ m: 0, overflowWrap: "anywhere" }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};
