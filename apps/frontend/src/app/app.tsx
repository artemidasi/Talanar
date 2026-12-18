import { useEffect } from "react";
import type { FC, ReactElement } from "react";

import { authStore } from "@/entities/auth";

import { AppThemeProvider } from "./providers/appThemeProvider";
import { AppRouter } from "./router/appRouter";

export const App: FC = (): ReactElement => {
  useEffect(() => {
    void authStore.fetchMe();
  }, []);

  return (
    <AppThemeProvider>
      <AppRouter />
    </AppThemeProvider>
  );
};
