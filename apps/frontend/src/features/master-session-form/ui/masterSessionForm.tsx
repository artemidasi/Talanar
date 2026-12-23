import type { FC, ReactElement } from "react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import {
  Box,
  Button,
  FormHelperText,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { observer } from "mobx-react-lite";

import { yupResolver } from "@hookform/resolvers/yup";

import {
  MAX_PLAYERS_OPTIONS,
  PLANNED_SESSIONS_OPTIONS,
  SESSION_FORMATS,
  isSessionFormat,
  useSessionStore,
} from "@/entities/session";
import type {
  MasterSessionDraft,
  MasterSessionFormValues,
} from "@/entities/session";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { INITIAL_MASTER_SESSION_FORM_VALUES } from "./masterSessionForm.constants";
import { masterSessionSchema } from "./masterSessionForm.utils";

const MasterSessionFormComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const store = useSessionStore();
  const [createdSession, setCreatedSession] =
    useState<MasterSessionDraft | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MasterSessionFormValues>({
    defaultValues: INITIAL_MASTER_SESSION_FORM_VALUES,
    resolver: yupResolver(masterSessionSchema),
  });
  const format = useWatch({ control, name: "format" });

  const submitForm = handleSubmit((values): void => {
    setCreatedSession(store.addSession(values));
  });

  const handleCreateAnother = (): void => {
    reset(INITIAL_MASTER_SESSION_FORM_VALUES);
    setCreatedSession(null);
  };

  if (createdSession) {
    const formatTitle = t(
      `masterSession.formats.${createdSession.format}.title`,
    );

    return (
      <Box
        component="section"
        aria-labelledby="master-session-success-title"
        sx={{
          maxWidth: 760,
          p: { xs: 2.5, md: 3.5 },
          border: `1px solid ${BORDER_COLORS.accent}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
          display: "grid",
          gap: 2,
        }}
      >
        <Typography variant="overline" component="p" color="primary.light">
          {t("masterSession.success.eyebrow")}
        </Typography>
        <Typography
          id="master-session-success-title"
          variant="h2"
          sx={{ fontSize: { xs: "1.5rem", md: "1.9rem" } }}
        >
          {t("masterSession.success.title")}
        </Typography>
        <Typography variant="h3" sx={{ fontSize: "1.25rem" }}>
          {createdSession.title}
        </Typography>
        {createdSession.description && (
          <Typography color="text.secondary">
            {createdSession.description}
          </Typography>
        )}
        <Stack
          component="dl"
          spacing={1}
          sx={{ m: 0, display: "grid", gap: 1 }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t("masterSession.success.format")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {formatTitle}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t("masterSession.success.players")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {createdSession.maxPlayers}
            </Typography>
          </Box>
          {createdSession.plannedSessions !== null && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Typography component="dt" color="text.secondary">
                {t("masterSession.success.plannedSessions")}
              </Typography>
              <Typography component="dd" sx={{ m: 0 }}>
                {createdSession.plannedSessions}
              </Typography>
            </Box>
          )}
        </Stack>
        <Box>
          <Button variant="outlined" onClick={handleCreateAnother}>
            {t("masterSession.success.createAnother")}
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        void submitForm(event);
      }}
      sx={{
        maxWidth: 760,
        p: { xs: 2.5, md: 3.5 },
        border: `1px solid ${BORDER_COLORS.subtle}`,
        borderRadius: `${RADII.xl}px`,
        background: SURFACE_COLORS.glass,
        display: "grid",
        gap: 3,
      }}
    >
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
                if (isSessionFormat(value)) {
                  field.onChange(value);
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
                  p: 2,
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
                  <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                    <Typography
                      component="span"
                      variant="subtitle2"
                      color="text.primary"
                      sx={{ fontWeight: 600 }}
                    >
                      {t(`masterSession.formats.${sessionFormat}.title`)}
                    </Typography>
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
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
          <FormHelperText error>{t(errors.format.message)}</FormHelperText>
        )}
      </Box>

      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            label={t("masterSession.fields.title.label")}
            placeholder={t("masterSession.fields.title.placeholder")}
            error={Boolean(errors.title)}
            helperText={
              errors.title?.message ? t(errors.title.message) : undefined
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
            multiline
            minRows={4}
            label={t("masterSession.fields.description.label")}
            placeholder={t("masterSession.fields.description.placeholder")}
            error={Boolean(errors.description)}
            helperText={
              errors.description?.message
                ? t(errors.description.message)
                : undefined
            }
          />
        )}
      />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          alignItems: "start",
        }}
      >
        <Controller
          control={control}
          name="maxPlayers"
          render={({ field }) => (
            <TextField
              select
              fullWidth
              label={t("masterSession.fields.maxPlayers.label")}
              value={field.value}
              onChange={(event) => {
                field.onChange(Number(event.target.value));
              }}
              onBlur={field.onBlur}
              name={field.name}
            >
              {MAX_PLAYERS_OPTIONS.map((count) => (
                <MenuItem key={count} value={count}>
                  {count}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {format === "campaign" && (
          <Controller
            control={control}
            name="plannedSessions"
            render={({ field }) => (
              <TextField
                select
                fullWidth
                label={t("masterSession.fields.plannedSessions.label")}
                helperText={t("masterSession.hints.plannedSessions")}
                value={field.value}
                onChange={(event) => {
                  field.onChange(Number(event.target.value));
                }}
                onBlur={field.onBlur}
                name={field.name}
              >
                {PLANNED_SESSIONS_OPTIONS.map((count) => (
                  <MenuItem key={count} value={count}>
                    {count}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        )}
      </Box>

      <Box>
        <Button type="submit" variant="contained" size="large">
          {t("masterSession.submit")}
        </Button>
      </Box>
    </Box>
  );
};

export const MasterSessionForm: FC = observer(MasterSessionFormComponent);
