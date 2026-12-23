import type { FC, PropsWithChildren, ReactElement } from "react";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

import { appTheme } from "@/shared/theme";

export const AppThemeProvider: FC<PropsWithChildren> = ({
  children,
}): ReactElement => {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};
