import type * as React from "react";

import { Box, Button, Typography } from "@mui/material";

import { audienceStore } from "@/entities/audience";

import { useTranslation } from "@/shared/i18n";

export const LegalAudienceSectionComponent: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      aria-labelledby="legal-stub-title"
      sx={{ maxWidth: 720 }}
    >
      <Typography variant="overline" component="p" color="primary.light">
        {t("legal.eyebrow")}
      </Typography>

      <Typography id="legal-stub-title" variant="h1" sx={{ mt: 1 }}>
        {t("legal.title")}
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 640 }}>
        {t("legal.text")}
      </Typography>

      <Button
        variant="contained"
        onClick={() => audienceStore.setAudience("individual")}
        sx={{ mt: 3 }}
      >
        {t("legal.back")}
      </Button>
    </Box>
  );
};
