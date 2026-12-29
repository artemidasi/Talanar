import type * as React from "react";
import { Controller, useForm } from "react-hook-form";

import { Box, Button, TextField, Typography } from "@mui/material";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "notistack";

import {
  SESSION_ERROR_MESSAGES,
  addSessionPlayerRequestSchema,
  getSessionErrorCode,
  getSessionValidationMessageKey,
  useAddSessionPlayer,
} from "@/entities/session";
import type { AddSessionPlayerRequest, Session } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";

type AddSessionPlayerFormProps = {
  session: Session;
};

export const AddSessionPlayerFormComponent: React.FC<
  AddSessionPlayerFormProps
> = ({ session }) => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const addPlayerMutation = useAddSessionPlayer();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddSessionPlayerRequest>({
    defaultValues: { login: "" },
    resolver: zodResolver(addSessionPlayerRequestSchema),
  });

  const isFull = session.players.length >= session.maxPlayers;

  const submitForm = handleSubmit((values) => {
    addPlayerMutation.mutate(
      {
        sessionId: session.id,
        payload: { login: values.login.trim() },
      },
      {
        onSuccess: () => {
          enqueueSnackbar(t("notifications.session.playerAdded"), {
            variant: "success",
          });
          reset({ login: "" });
        },
        onError: (error) => {
          enqueueSnackbar(
            t(SESSION_ERROR_MESSAGES[getSessionErrorCode(error)]),
            { variant: "error" },
          );
        },
      },
    );
  });

  if (isFull) {
    return (
      <Box sx={{ display: "grid", gap: 1 }}>
        <Typography variant="h4" component="h3">
          {t("sessionPage.addPlayerTitle")}
        </Typography>

        <Typography color="text.secondary">
          {t("sessionPage.playersLimitReached")}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        addPlayerMutation.reset();
        void submitForm(event);
      }}
      sx={{ display: "grid", gap: 1.5 }}
    >
      <Typography variant="h4" component="h3">
        {t("sessionPage.addPlayerTitle")}
      </Typography>

      <Controller
        control={control}
        name="login"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size="small"
            label={t("sessionPage.addPlayerLabel")}
            error={Boolean(errors.login)}
            helperText={
              errors.login?.message
                ? t(getSessionValidationMessageKey(errors.login.message))
                : t("sessionPage.addPlayerHint")
            }
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        size="small"
        disabled={addPlayerMutation.isPending}
        sx={{ justifySelf: "start" }}
      >
        {addPlayerMutation.isPending
          ? t("sessionPage.addPlayerPending")
          : t("sessionPage.addPlayerSubmit")}
      </Button>
    </Box>
  );
};
