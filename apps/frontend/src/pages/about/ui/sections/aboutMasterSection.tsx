import type { FC, ReactElement } from "react";

import { useTranslation } from "@/shared/i18n";

import { Box, Card, CardContent, Typography } from "@mui/material";

import { MASTER_POINTS } from "../../model/about.constants";

export const AboutMasterSection: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      id="master"
      aria-labelledby="about-master-title"
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography id="about-master-title" variant="h2">
        {t("home.master.title")}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
        {t("home.master.lead")}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        }}
      >
        {MASTER_POINTS.map((point) => (
          <Card key={point}>
            <CardContent>
              <Typography variant="h3">
                {t(`home.master.points.${point}.title`)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t(`home.master.points.${point}.text`)}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};
