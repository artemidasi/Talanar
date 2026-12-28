import type * as React from "react";
import { Link } from "react-router";

import { Box, Link as MuiLink, Stack, Typography } from "@mui/material";

import { useAuthUser } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

import type { FooterColumnProps } from "./footerColumn.types";

const FooterColumnComponent: React.FC<FooterColumnProps> = ({ group }) => {
  const { t } = useTranslation();
  const { user } = useAuthUser();
  const title = t(group.titleKey);
  const visibleLinks = group.links.filter(
    (link) => !link.requiresAuth || Boolean(user),
  );

  if (visibleLinks.length === 0) {
    return null;
  }

  return (
    <Box component="nav" aria-label={title}>
      <Typography
        variant="overline"
        component="h2"
        color="primary.light"
        sx={{ display: "block", mb: 2 }}
      >
        {title}
      </Typography>
      <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
        {visibleLinks.map((link) => (
          <Box component="li" key={link.labelKey}>
            {link.to.startsWith("/") ? (
              <MuiLink
                component={Link}
                to={link.to}
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: "none" }}
              >
                {t(link.labelKey)}
              </MuiLink>
            ) : (
              <MuiLink
                href={link.to}
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: "none" }}
              >
                {t(link.labelKey)}
              </MuiLink>
            )}
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export const FooterColumn: React.FC<FooterColumnProps> = FooterColumnComponent;
