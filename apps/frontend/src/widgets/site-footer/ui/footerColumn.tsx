import type { FC, ReactElement } from "react";
import { Link } from "react-router";

import { Box, Link as MuiLink, Stack, Typography } from "@mui/material";

import { observer } from "mobx-react-lite";

import { useAuthStore } from "@/entities/auth";

import { useTranslation } from "@/shared/i18n";

import type { FooterColumnProps } from "./footerColumn.types";

const FooterColumnComponent: FC<FooterColumnProps> = ({
  group,
}): ReactElement | null => {
  const { t } = useTranslation();
  const authStore = useAuthStore();
  const title = t(group.titleKey);
  const visibleLinks = group.links.filter(
    (link) => !link.requiresAuth || Boolean(authStore.user),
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
        sx={{ display: "block", mb: 1.5 }}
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

export const FooterColumn: FC<FooterColumnProps> = observer(
  FooterColumnComponent,
);
