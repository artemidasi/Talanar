import type * as React from "react";

import { SnackbarProvider } from "notistack";
import type { SnackbarProviderProps } from "notistack";

import { AlertSnackbarComponent } from "./alertSnackbar";
import { NOTIFICATION_CONFIG } from "./notifications.constants";

const SNACKBAR_COMPONENTS: NonNullable<SnackbarProviderProps["Components"]> = {
  default: AlertSnackbarComponent,
  error: AlertSnackbarComponent,
  info: AlertSnackbarComponent,
  success: AlertSnackbarComponent,
  warning: AlertSnackbarComponent,
};

export const NotificationsProviderComponent: React.FC<
  React.PropsWithChildren
> = ({ children }) => {
  return (
    <SnackbarProvider {...NOTIFICATION_CONFIG} Components={SNACKBAR_COMPONENTS}>
      {children}
    </SnackbarProvider>
  );
};
