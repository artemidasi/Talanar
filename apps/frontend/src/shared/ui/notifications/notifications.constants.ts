import type { SnackbarProviderProps } from "notistack";

export const NOTIFICATION_CONFIG: Pick<
  SnackbarProviderProps,
  "anchorOrigin" | "autoHideDuration" | "maxSnack"
> = {
  anchorOrigin: { horizontal: "right", vertical: "bottom" },
  autoHideDuration: 4000,
  maxSnack: 3,
};
