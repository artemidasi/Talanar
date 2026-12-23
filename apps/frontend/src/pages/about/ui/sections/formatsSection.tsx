import type { FC, ReactElement } from "react";

import { Box, Card, CardContent, Typography } from "@mui/material";

import { useTranslation } from "@/shared/i18n";

import { SESSION_FORMATS } from "../../model/about.constants";

export const FormatsSection: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      id="formats"
      aria-labelledby="formats-title"
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography id="formats-title" variant="h2">
        {t("home.formats.title")}
      </Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 720 }}>
        {t("home.formats.lead")}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        }}
      >
        {SESSION_FORMATS.map((format, index) => (
          <Card key={format}>
            <CardContent>
              <Typography
                variant="overline"
                component="span"
                color="primary.light"
                aria-hidden="true"
                sx={{ fontFamily: "mono.fontFamily" }}
              >
                {String(index + 1).padStart(2, "0")}
              </Typography>
              <Typography variant="h3">
                {t(`home.formats.items.${format}.title`)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t(`home.formats.items.${format}.text`)}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
};
