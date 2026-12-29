import type * as React from "react";

import { Box, Container, Divider, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, SURFACE_COLORS } from "@/shared/theme";

import { FOOTER_GROUPS } from "../model/footerLinks.constants";
import { FooterColumnComponent } from "./footerColumn";
import { CURRENT_YEAR } from "./siteFooter.constants";
import { SocialLinksComponent } from "./socialLinks";

export const SiteFooterComponent: React.FC = observer(() => {
  const { t } = useTranslation();
  const { audience } = useAudience();

  const showIndividualLinks = hasAudienceFeature(audience, "individualContent");

  return (
    <Box
      component="footer"
      sx={{
        borderTop: `1px solid ${BORDER_COLORS.subtle}`,
        background: SURFACE_COLORS.glass,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            py: { xs: 3, md: 4 },
            display: "grid",
            gap: 3,
            gridTemplateColumns: showIndividualLinks
              ? { xs: "1fr", md: "minmax(200px, 1fr) 2fr" }
              : "1fr",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              component="p"
              sx={{ mb: 1, letterSpacing: 1 }}
            >
              {t("common.brand")}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ maxWidth: 300 }}
            >
              {t("footer.note")}
            </Typography>

            <SocialLinksComponent />
          </Box>

          {showIndividualLinks && (
            <Box
              sx={{
                display: "grid",
                gap: 3,
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(3, minmax(0, 1fr))",
                },
              }}
            >
              {FOOTER_GROUPS.map((group) => (
                <FooterColumnComponent key={group.titleKey} group={group} />
              ))}
            </Box>
          )}
        </Box>
      </Container>

      <Divider />

      <Container maxWidth="lg">
        <Typography variant="caption" color="text.secondary" sx={{ py: 2 }}>
          {t("footer.copyright", { year: CURRENT_YEAR })}
        </Typography>
      </Container>
    </Box>
  );
});
