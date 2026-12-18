import type { FC, PropsWithChildren, ReactElement } from "react";

import { appTheme } from "@/shared/theme";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";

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
