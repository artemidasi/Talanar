import * as React from "react";

import { Alert } from "@mui/material";

import { SnackbarContent, useSnackbar } from "notistack";
import type { CustomContentProps } from "notistack";

export const AlertSnackbarComponent = React.forwardRef<
  HTMLDivElement,
  CustomContentProps
>(function AlertSnackbar({ id, message, variant }, ref) {
  const { closeSnackbar } = useSnackbar();

  const severity = variant === "default" ? "info" : variant;

  return (
    <SnackbarContent ref={ref} role="alert">
      <Alert
        severity={severity}
        variant="filled"
        onClose={() => closeSnackbar(id)}
        sx={{
          width: "100%",
          maxWidth: 360,
          borderRadius: 2,
          boxShadow: 6,
          alignItems: "center",
          "& .MuiAlert-message": { py: 0.75 },
        }}
      >
        {message}
      </Alert>
    </SnackbarContent>
  );
});
