import type * as React from "react";

import { AppQueryProvider } from "./providers/appQueryProvider";
import { AppThemeProvider } from "./providers/appThemeProvider";
import { AppRouter } from "./router/appRouter";

export const App: React.FC = () => {
  return (
    <AppQueryProvider>
      <AppThemeProvider>
        <AppRouter />
      </AppThemeProvider>
    </AppQueryProvider>
  );
};
