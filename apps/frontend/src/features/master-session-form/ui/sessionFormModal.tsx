import type * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  SvgIcon,
} from "@mui/material";

import type { Session } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { ACTION_COLORS, TRANSITIONS } from "@/shared/theme";

import { MasterSessionFormComponent } from "./masterSessionForm";

type SessionFormModalProps = {
  open: boolean;
  session?: Session | null;
  onClose: () => void;
};

const CloseIcon = () => (
  <SvgIcon sx={{ fontSize: 18 }}>
    <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
  </SvgIcon>
);

export const SessionFormModalComponent: React.FC<SessionFormModalProps> = ({
  open,
  session = null,
  onClose,
}) => {
  const { t } = useTranslation();
  const title = session
    ? t("masterSession.modal.editTitle")
    : t("masterSession.modal.createTitle");

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ px: 2.5, py: 1.5, pr: 6 }}>{title}</DialogTitle>

      <IconButton
        aria-label={t("masterSession.modal.close")}
        onClick={onClose}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          width: 32,
          height: 32,
          p: 0,
          borderRadius: "50%",
          color: ACTION_COLORS.close,
          backgroundColor: ACTION_COLORS.closeSoft,
          border: `1px solid ${ACTION_COLORS.closeBorder}`,
          transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}`,
          "&:hover": {
            backgroundColor: ACTION_COLORS.closeHover,
            borderColor: ACTION_COLORS.close,
          },
        }}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent dividers sx={{ px: 2.5, py: 2 }}>
        <MasterSessionFormComponent
          key={session?.id ?? "new"}
          session={session ?? undefined}
          onSuccess={onClose}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};
