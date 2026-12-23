import type { FC, ReactElement } from "react";
import { Outlet } from "react-router";

import { Box } from "@mui/material";

import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";

import { useScrollToHash } from "@/shared/lib";

export const AppLayout: FC = (): ReactElement => {
  useScrollToHash();

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <SiteHeader />
      <Box sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <SiteFooter />
    </Box>
  );
};
