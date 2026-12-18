import type { FC, ReactElement } from "react";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII } from "@/shared/theme";

import { Box, SvgIcon, Typography } from "@mui/material";

import { SOCIAL_LINKS } from "../model/socialLinks.constants";

export const SocialLinks: FC = (): ReactElement => {
  const { t } = useTranslation();

  return (
    <Box sx={{ mt: 2 }}>
      <Typography
        variant="overline"
        component="h2"
        color="primary.light"
        sx={{ display: "block", mb: 1 }}
      >
        {t("footer.social.title")}
      </Typography>
      <Box
        component="ul"
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          m: 0,
          p: 0,
          listStyle: "none",
        }}
      >
        {SOCIAL_LINKS.map((social) => (
          <Box
            component="li"
            key={social.id}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              px: 1.25,
              py: 0.5,
              border: `1px solid ${BORDER_COLORS.subtle}`,
              borderRadius: `${RADII.pill}px`,
              color: "text.secondary",
            }}
          >
            <SvgIcon
              viewBox="0 0 24 24"
              aria-hidden="true"
              sx={{ fontSize: 18 }}
            >
              <path d={social.path} />
            </SvgIcon>
            <Typography variant="caption" component="span">
              {t(social.labelKey)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
