import type * as React from "react";

import { Box, Container } from "@mui/material";

import { observer } from "mobx-react-lite";

import {
  AboutMasterSection,
  AboutProjectSection,
  CtaSection,
  FormatsSection,
  HomeHero,
  LegalAudienceSection,
  QuickNavSection,
  SessionStartSection,
} from "@/widgets/about-sections";

import { hasAudienceFeature, useAudience } from "@/entities/audience";
import { useAuthUser } from "@/entities/auth";

export const AboutPageComponent: React.FC = observer(() => {
  const { audience } = useAudience();
  const { user } = useAuthUser();

  const showIndividualContent = hasAudienceFeature(
    audience,
    "individualContent",
  );
  const isAuthenticated = Boolean(user);

  return (
    <Box component="main" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: { xs: 4, md: 5 } }}>
        {showIndividualContent ? (
          <>
            <HomeHero />

            <QuickNavSection />

            <AboutProjectSection />

            <FormatsSection />

            {isAuthenticated && (
              <>
                <SessionStartSection />

                <AboutMasterSection />

                <CtaSection />
              </>
            )}
          </>
        ) : (
          <LegalAudienceSection />
        )}
      </Container>
    </Box>
  );
});
