import type { FC, ReactElement } from "react";

import { Box, Container } from "@mui/material";

import { observer } from "mobx-react-lite";

import { hasAudienceFeature, useAudience } from "@/entities/audience";
import { useAuthStore } from "@/entities/auth";

import { AboutMasterSection } from "./sections/aboutMasterSection";
import { AboutProjectSection } from "./sections/aboutProjectSection";
import { CtaSection } from "./sections/ctaSection";
import { FormatsSection } from "./sections/formatsSection";
import { HomeHero } from "./sections/homeHero";
import { LegalAudienceSection } from "./sections/legalAudienceSection";
import { QuickNavSection } from "./sections/quickNavSection";
import { SessionStartSection } from "./sections/sessionStartSection";

const AboutPageComponent: FC = (): ReactElement => {
  const { audience } = useAudience();
  const authStore = useAuthStore();
  const showIndividualContent = hasAudienceFeature(
    audience,
    "individualContent",
  );
  const isAuthenticated = Boolean(authStore.user);

  return (
    <Box component="main" sx={{ py: { xs: 4, md: 7 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: { xs: 5, md: 7 } }}>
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
};

export const AboutPage: FC = observer(AboutPageComponent);
