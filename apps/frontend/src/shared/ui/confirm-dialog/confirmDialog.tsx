import type * as React from "react";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";

import { CONFIRM_DIALOG_TONES } from "./confirmDialog.constants";
import type { ConfirmDialogTone } from "./confirmDialog.constants";

export type { ConfirmDialogTone };

type ConfirmDialogProps = {
  cancelLabel: string;
  confirmLabel: string;
  description: string;
  isPending?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
  tone?: ConfirmDialogTone;
};

export const ConfirmDialogComponent: React.FC<ConfirmDialogProps> = ({
  cancelLabel,
  confirmLabel,
  description,
  isPending = false,
  onClose,
  onConfirm,
  open,
  title,
  tone = "danger",
}) => {
  const toneConfig = CONFIRM_DIALOG_TONES[tone];
  const ToneIcon = toneConfig.icon;

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      sx={{
        "& .MuiDialog-paper": {
          border: `1px solid ${toneConfig.border}`,
          borderTop: `4px solid ${toneConfig.color}`,
          boxShadow: `0 24px 60px rgba(0, 0, 0, 0.55), 0 0 32px ${toneConfig.soft}`,
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 2.5,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          color: toneConfig.color,
        }}
      >
        <Box
          component="span"
          aria-hidden="true"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: 32,
            height: 32,
            borderRadius: "50%",
            color: toneConfig.color,
            backgroundColor: toneConfig.soft,
            border: `1px solid ${toneConfig.border}`,
            lineHeight: 0,
          }}
        >
          <ToneIcon aria-hidden="true" sx={{ fontSize: 20 }} />
        </Box>

        {title}
      </DialogTitle>

      <DialogContent
        dividers
        sx={{ px: 2.5, py: 2, borderColor: toneConfig.border }}
      >
        <Typography color="text.secondary">{description}</Typography>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, py: 1.5 }}>
        <Button variant="outlined" onClick={onClose} disabled={isPending}>
          {cancelLabel}
        </Button>

        <Button
          variant="contained"
          color={toneConfig.buttonColor}
          onClick={onConfirm}
          disabled={isPending}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
