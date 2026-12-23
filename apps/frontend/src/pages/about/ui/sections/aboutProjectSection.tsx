import type { FC, ReactElement } from "react";

import { Box, Card, CardContent, Typography } from "@mui/material";

import { useTranslation } from "@/shared/i18n";

import { PROJECT_FEATURES } from "../../model/about.constants";

export const AboutProjectSection: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      id="about"
      aria-labelledby="about-project-title"
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography id="about-project-title" variant="h2">
        {t("home.about.title")}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
        {t("home.about.lead")}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        }}
      >
        {PROJECT_FEATURES.map((feature) => (
          <Card key={feature}>
            <CardContent>
              <Typography variant="h3">
                {t(`home.about.features.${feature}.title`)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t(`home.about.features.${feature}.text`)}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};
