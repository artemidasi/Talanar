import type * as React from "react";

import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";

import { useTranslation } from "@/shared/i18n";
import { RADII } from "@/shared/theme";

import { NEWS_TOPICS } from "../model/mainFeed.constants";

export const MainFeedComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      aria-labelledby="news-list-title"
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography id="news-list-title" variant="h2">
        {t("main.feed.title")}
      </Typography>

      <Card sx={{ borderRadius: `${RADII.lg}px` }}>
        <CardContent
          sx={{
            gap: 2,
            p: { xs: 2, md: 3 },
            minHeight: { xs: 200, md: 240 },
          }}
        >
          <Chip
            label={t("main.feed.soon")}
            size="small"
            sx={{ alignSelf: "flex-start" }}
          />

          <Typography variant="h3" sx={{ mt: 1 }}>
            {t("main.feed.placeholderTitle")}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {t("main.feed.placeholderText")}
          </Typography>

          <Stack
            component="ul"
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              mt: "auto",
              pt: 2,
              flexWrap: "wrap",
              listStyle: "none",
              m: 0,
              p: 0,
            }}
          >
            {NEWS_TOPICS.map((topic) => (
              <Box component="li" key={topic}>
                <Chip label={t(`main.feed.topics.${topic}`)} size="small" />
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};
