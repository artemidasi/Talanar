import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { AppBar, Box, Container, Stack, Toolbar } from "@mui/material";

import { AudienceSwitcher } from "@/features/audience-switch";
import { AuthActions } from "@/features/auth-actions";
import { LanguageSwitcher } from "@/features/language-switch";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { LAYOUT, TRANSITIONS } from "@/shared/theme";

import { SiteNav } from "./siteNav";

export const SiteHeader: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <AppBar position="sticky">
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: "auto", md: LAYOUT.headerHeight },
            py: { xs: 1, md: 0 },
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 3,
          }}
        >
          <Box
            component={Link}
            to={ROUTES.main}
            sx={{
              flexShrink: 0,
              color: "text.primary",
              fontFamily: "h6.fontFamily",
              fontSize: "1.05rem",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              textDecoration: "none",
              transition: `color ${TRANSITIONS.fast}`,
              "&:hover": {
                color: "primary.light",
              },
            }}
          >
            {t("common.brand")}
          </Box>
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <SiteNav />
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap", alignItems: "center" }}
            >
              <AuthActions />
              <AudienceSwitcher />
              <LanguageSwitcher />
            </Stack>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
