import type * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router";

import {
  Alert,
  Box,
  Button,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSnackbar } from "notistack";

import {
  AUTH_ERROR_MESSAGES,
  getAuthErrorCode,
  getAuthValidationMessageKey,
  useLogin,
} from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";
import { PasswordField } from "@/shared/ui";

import { INITIAL_LOGIN_FORM_VALUES } from "./loginForm.constants";
import type { LoginFormValues } from "./loginForm.types";
import { loginFormSchema } from "./loginForm.utils";

export const LoginFormComponent: React.FC = () => {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();

  const loginMutation = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: INITIAL_LOGIN_FORM_VALUES,
    resolver: zodResolver(loginFormSchema),
  });

  const authError = loginMutation.error
    ? getAuthErrorCode(loginMutation.error)
    : null;

  const submitForm = handleSubmit((values): void => {
    loginMutation.mutate(values, {
      onSuccess: () => {
        enqueueSnackbar(t("notifications.auth.loggedIn"), {
          variant: "success",
        });
      },
    });
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        loginMutation.reset();
        void submitForm(event);
      }}
      sx={{
        maxWidth: 520,
        p: { xs: 2, md: 3 },
        border: `1px solid ${BORDER_COLORS.subtle}`,
        borderRadius: `${RADII.xl}px`,
        background: SURFACE_COLORS.glass,
        display: "grid",
        gap: 2,
      }}
    >
      {authError && (
        <Alert severity="error" variant="outlined">
          {t(AUTH_ERROR_MESSAGES[authError])}
        </Alert>
      )}

      <Controller
        control={control}
        name="login"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            autoComplete="username"
            label={t("auth.fields.login.label")}
            placeholder={t("auth.fields.login.placeholder")}
            error={Boolean(errors.login)}
            helperText={
              errors.login?.message
                ? t(getAuthValidationMessageKey(errors.login.message))
                : undefined
            }
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <PasswordField
            {...field}
            fullWidth
            required
            autoComplete="current-password"
            label={t("auth.fields.password.label")}
            placeholder={t("auth.fields.password.placeholder")}
            error={Boolean(errors.password)}
            helperText={
              errors.password?.message
                ? t(getAuthValidationMessageKey(errors.password.message))
                : undefined
            }
            showPasswordLabel={t("auth.fields.password.show")}
            hidePasswordLabel={t("auth.fields.password.hide")}
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        disabled={loginMutation.isPending}
        sx={{ justifySelf: "start" }}
      >
        {t("auth.login.submit")}
      </Button>

      <Typography variant="body2" color="text.secondary">
        {t("auth.login.noAccount")}{" "}
        <MuiLink
          component={Link}
          to={`${ROUTES.account}?mode=register`}
          underline="hover"
        >
          {t("auth.login.registerLink")}
        </MuiLink>
      </Typography>
    </Box>
  );
};
