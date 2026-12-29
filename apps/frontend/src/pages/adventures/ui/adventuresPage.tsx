import type * as React from "react";

import { Box, Container } from "@mui/material";

import { AdventureList } from "@/widgets/adventure-list";

export const AdventuresPageComponent: React.FC = () => {
  return (
    <Box component="main" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg" sx={{ display: "grid", gap: 3 }}>
        <AdventureList />
      </Container>
    </Box>
  );
};
