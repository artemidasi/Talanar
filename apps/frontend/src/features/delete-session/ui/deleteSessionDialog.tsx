import type * as React from "react";

import { useSnackbar } from "notistack";

import {
  SESSION_ERROR_MESSAGES,
  getSessionErrorCode,
  useDeleteSession,
} from "@/entities/session";
import type { Session } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { ConfirmDialog } from "@/shared/ui";

type DeleteSessionDialogProps = {
  onClose: () => void;
  session: Session | null;
};

export const DeleteSessionDialogComponent: React.FC<
  DeleteSessionDialogProps
> = ({ onClose, session }) => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const deleteSessionMutation = useDeleteSession();

  const handleClose = (): void => {
    if (deleteSessionMutation.isPending) {
      return;
    }

    deleteSessionMutation.reset();
    onClose();
  };

  const handleConfirm = (): void => {
    if (!session) {
      return;
    }

    deleteSessionMutation.mutate(session.id, {
      onSuccess: () => {
        enqueueSnackbar(t("notifications.session.deleted"), {
          variant: "error",
        });
        onClose();
      },
      onError: (error) => {
        enqueueSnackbar(t(SESSION_ERROR_MESSAGES[getSessionErrorCode(error)]), {
          variant: "error",
        });
      },
    });
  };

  return (
    <ConfirmDialog
      open={session !== null}
      tone="danger"
      title={t("masterSession.deleteDialog.title")}
      description={t("masterSession.deleteDialog.text", {
        title: session?.title ?? "",
      })}
      confirmLabel={t("masterSession.deleteDialog.confirm")}
      cancelLabel={t("masterSession.deleteDialog.cancel")}
      isPending={deleteSessionMutation.isPending}
      onConfirm={handleConfirm}
      onClose={handleClose}
    />
  );
};
