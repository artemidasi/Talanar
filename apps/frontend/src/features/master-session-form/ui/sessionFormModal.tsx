import type * as React from "react";

import { CloseRounded } from "@mui/icons-material";
import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

import type { Session } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { ACTION_COLORS, TRANSITIONS } from "@/shared/theme";

import { MasterSessionFormComponent } from "./masterSessionForm";

type SessionFormModalProps = {
  open: boolean;
  session?: Session | null;
  onClose: () => void;
};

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
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 26,
          height: 26,
          p: 0,
          borderRadius: "50%",
          color: ACTION_COLORS.close,
          backgroundColor: ACTION_COLORS.closeSoft,
          border: `1px solid ${ACTION_COLORS.closeBorder}`,
          lineHeight: 0,
          transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}`,
          "& .MuiSvgIcon-root": {
            fontSize: 16,
          },
          "&:hover": {
            backgroundColor: ACTION_COLORS.closeHover,
            borderColor: ACTION_COLORS.close,
          },
        }}
      >
        <CloseRounded aria-hidden="true" />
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
