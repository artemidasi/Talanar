import type * as React from "react";

import { Box, Card, CardContent, Typography } from "@mui/material";

export type CharacterCardMetaItem = {
  label: string;
  value: string;
};

type CharacterCardProps = {
  backstory: string;
  meta: readonly CharacterCardMetaItem[];
  title: string;
};

type CharacterCardsGridProps = {
  children: React.ReactNode;
};

export const CharacterCardsGridComponent: React.FC<CharacterCardsGridProps> = ({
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

export const CharacterCardComponent: React.FC<CharacterCardProps> = ({
  backstory,
  meta,
  title,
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
        <Typography variant="h4" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
          {title}
        </Typography>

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

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}
        >
          {backstory}
        </Typography>
      </CardContent>
    </Card>
  );
};
