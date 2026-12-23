import type { FC, ReactElement } from "react";

import { Box, Button, Typography } from "@mui/material";

import { audienceStore } from "@/entities/audience";

import { useTranslation } from "@/shared/i18n";

export const LegalAudienceSection: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box
      component="section"
      aria-labelledby="legal-stub-title"
      sx={{ maxWidth: 720, py: { xs: 4, md: 6 } }}
    >
      <Typography variant="overline" component="p" color="primary.light">
        {t("legal.eyebrow")}
      </Typography>
      <Typography id="legal-stub-title" variant="h1" sx={{ mt: 1 }}>
        {t("legal.title")}
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ mt: 2, maxWidth: 640, fontSize: "1.125rem" }}
      >
        {t("legal.text")}
      </Typography>
      <Box sx={{ mt: 3 }}>
        <Button
          variant="contained"
          onClick={() => audienceStore.setAudience("individual")}
        >
          {t("legal.back")}
        </Button>
      </Box>
    </Box>
  );
};
