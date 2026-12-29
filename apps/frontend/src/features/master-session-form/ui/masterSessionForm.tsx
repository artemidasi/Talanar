import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import {
  Alert,
  Box,
  Button,
  FormHelperText,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "notistack";

import {
  SESSION_ERROR_MESSAGES,
  SESSION_FORMATS,
  getSessionErrorCode,
  getSessionValidationMessageKey,
  isSessionFormat,
  toCreateSessionRequest,
  toMasterSessionFormValues,
  useCreateSession,
  useUpdateSession,
} from "@/entities/session";
import type { MasterSessionFormValues, Session } from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII } from "@/shared/theme";

import { INITIAL_MASTER_SESSION_FORM_VALUES } from "./masterSessionForm.constants";
import { masterSessionSchema } from "./masterSessionForm.utils";

type MasterSessionFormProps = {
  session?: Session;
  onSuccess?: (session: Session) => void;
  onCancel?: () => void;
};

const handlePositiveIntegerChange = (
  event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  onChange: (value: number | "") => void,
): void => {
  const { value } = event.target;

  if (/^\d*$/.test(value)) {
    onChange(value === "" ? "" : Number(value));
  }
};

export const MasterSessionFormComponent: React.FC<MasterSessionFormProps> = ({
  session,
  onSuccess,
  onCancel,
}) => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const createSessionMutation = useCreateSession();
  const updateSessionMutation = useUpdateSession();
  const activeMutation = session
    ? updateSessionMutation
    : createSessionMutation;

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<MasterSessionFormValues>({
    defaultValues: session
      ? toMasterSessionFormValues(session)
      : INITIAL_MASTER_SESSION_FORM_VALUES,
    resolver: zodResolver(masterSessionSchema),
  });

  const format = useWatch({ control, name: "format" });

  const submitForm = handleSubmit((values) => {
    if (!values.format) {
      return;
    }

    const payload = toCreateSessionRequest({
      ...values,
      format: values.format,
    });

    if (session) {
      updateSessionMutation.mutate(
        { sessionId: session.id, payload },
        {
          onSuccess: ({ session: updatedSession }) => {
            enqueueSnackbar(t("notifications.session.updated"), {
              variant: "success",
            });
            onSuccess?.(updatedSession);
          },
        },
      );
      return;
    }

    createSessionMutation.mutate(payload, {
      onSuccess: ({ session: createdSession }) => {
        enqueueSnackbar(t("notifications.session.created"), {
          variant: "success",
        });
        onSuccess?.(createdSession);
      },
    });
  });

  const sessionError = activeMutation.error
    ? getSessionErrorCode(activeMutation.error)
    : null;

  return (
    <Box
      component="form"
      sx={{
        display: "grid",
        gap: 2,
        "& .MuiFormHelperText-root": {
          mt: 0.5,
          fontSize: "0.72rem",
          lineHeight: 1.35,
        },
        "& .MuiFormHelperText-root:not(.Mui-error)": {
          color: "text.secondary",
          opacity: 0.65,
        },
      }}
      onSubmit={(event) => {
        activeMutation.reset();
        void submitForm(event);
      }}
      noValidate
    >
      {sessionError && (
        <Alert severity="error" variant="outlined">
          {t(SESSION_ERROR_MESSAGES[sessionError])}
        </Alert>
      )}

      <Box>
        <Typography
          id="master-session-format-label"
          variant="subtitle1"
          component="p"
          sx={{ fontWeight: 600, mb: 1.5 }}
        >
          {t("masterSession.formatLabel")}
        </Typography>

        <Controller
          control={control}
          name="format"
          render={({ field }) => (
            <ToggleButtonGroup
              value={field.value ?? ""}
              exclusive
              aria-labelledby="master-session-format-label"
              onChange={(_event, value: unknown) => {
                if (!isSessionFormat(value)) {
                  return;
                }

                field.onChange(value);

                if (value === "oneShot") {
                  setValue("plannedSessions", 1);
                } else if (format === "oneShot") {
                  setValue("plannedSessions", 4);
                }
              }}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
                width: "100%",
                p: 0,
                border: 0,
                borderRadius: 0,
                background: "none",
                "& .MuiToggleButtonGroup-grouped": {
                  border: `1px solid ${BORDER_COLORS.subtle}`,
                  borderRadius: `${RADII.lg}px !important`,
                  margin: 0,
                  p: 1.5,
                  textAlign: "left",
                  alignItems: "flex-start",
                  justifyContent: "flex-start",
                  whiteSpace: "normal",
                  "&.Mui-selected": {
                    borderColor: BORDER_COLORS.accent,
                  },
                },
              }}
            >
              {SESSION_FORMATS.map((sessionFormat) => (
                <ToggleButton key={sessionFormat} value={sessionFormat}>
                  <Stack spacing={0.75} sx={{ alignItems: "flex-start" }}>
                    <Typography
                      component="span"
                      variant="subtitle2"
                      color="text.primary"
                      sx={{ fontWeight: 600, fontSize: "0.85rem" }}
                    >
                      {t(`masterSession.formats.${sessionFormat}.title`)}
                    </Typography>

                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: "0.8rem", lineHeight: 1.45 }}
                    >
                      {t(`masterSession.formats.${sessionFormat}.text`)}
                    </Typography>
                  </Stack>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
        />
        {errors.format?.message && (
          <FormHelperText error>
            {t(getSessionValidationMessageKey(errors.format.message))}
          </FormHelperText>
        )}
      </Box>

      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size="small"
            required
            label={t("masterSession.fields.title.label")}
            placeholder={t("masterSession.fields.title.placeholder")}
            error={Boolean(errors.title)}
            helperText={
              errors.title?.message
                ? t(getSessionValidationMessageKey(errors.title.message))
                : undefined
            }
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size="small"
            multiline
            minRows={3}
            label={t("masterSession.fields.description.label")}
            placeholder={t("masterSession.fields.description.placeholder")}
            error={Boolean(errors.description)}
            helperText={
              errors.description?.message
                ? t(getSessionValidationMessageKey(errors.description.message))
                : undefined
            }
          />
        )}
      />

      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          alignItems: "start",
        }}
      >
        <Controller
          control={control}
          name="startDate"
          render={({ field }) => (
            <TextField
              {...field}
              type="date"
              fullWidth
              size="small"
              required
              label={t("masterSession.fields.startDate.label")}
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.startDate)}
              helperText={
                errors.startDate?.message
                  ? t(getSessionValidationMessageKey(errors.startDate.message))
                  : undefined
              }
            />
          )}
        />

        <Controller
          control={control}
          name="endDate"
          render={({ field }) => (
            <TextField
              {...field}
              type="date"
              fullWidth
              size="small"
              label={t("masterSession.fields.endDate.label")}
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.endDate)}
              helperText={
                errors.endDate?.message
                  ? t(getSessionValidationMessageKey(errors.endDate.message))
                  : t("masterSession.hints.endDate")
              }
            />
          )}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 1.5,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          alignItems: "start",
        }}
      >
        <Controller
          control={control}
          name="maxPlayers"
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              size="small"
              type="text"
              label={t("masterSession.fields.maxPlayers.label")}
              slotProps={{
                htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
              }}
              onChange={(event) => {
                handlePositiveIntegerChange(event, field.onChange);
              }}
              error={Boolean(errors.maxPlayers)}
              helperText={
                errors.maxPlayers?.message
                  ? t(getSessionValidationMessageKey(errors.maxPlayers.message))
                  : undefined
              }
            />
          )}
        />

        <Controller
          control={control}
          name="plannedSessions"
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              size="small"
              type="text"
              disabled={format !== "campaign"}
              label={t("masterSession.fields.plannedSessions.label")}
              placeholder={format === null ? "—" : undefined}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { inputMode: "numeric", pattern: "[0-9]*" },
              }}
              value={
                format === "campaign"
                  ? field.value
                  : format === "oneShot"
                    ? 1
                    : ""
              }
              onChange={(event) => {
                if (format === "campaign") {
                  handlePositiveIntegerChange(event, field.onChange);
                }
              }}
              error={Boolean(errors.plannedSessions)}
              helperText={
                errors.plannedSessions?.message
                  ? t(
                      getSessionValidationMessageKey(
                        errors.plannedSessions.message,
                      ),
                    )
                  : format === "campaign"
                    ? t("masterSession.hints.plannedSessions")
                    : format === "oneShot"
                      ? t("masterSession.hints.plannedSessionsOneShot")
                      : t("masterSession.hints.plannedSessionsUnavailable")
              }
            />
          )}
        />
      </Box>

      <Stack direction="row" spacing={1.5} sx={{ justifySelf: "start" }}>
        <Button
          type="submit"
          variant="contained"
          disabled={activeMutation.isPending}
        >
          {session
            ? t("masterSession.updateSubmit")
            : t("masterSession.submit")}
        </Button>
        {onCancel && (
          <Button
            variant="outlined"
            onClick={onCancel}
            disabled={activeMutation.isPending}
          >
            {t("masterSession.cancel")}
          </Button>
        )}
      </Stack>
    </Box>
  );
};
