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

import {
  AUTH_ERROR_MESSAGES,
  getAuthErrorCode,
  getAuthValidationMessageKey,
  useRegister,
} from "@/entities/auth";

import { ROUTES } from "@/shared/config";
import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { INITIAL_REGISTER_FORM_VALUES } from "./registerForm.constants";
import type { RegisterFormValues } from "./registerForm.types";
import { registerFormSchema } from "./registerForm.utils";

const RegisterFormComponent: React.FC = () => {
  const { t } = useTranslation();
  const registerMutation = useRegister();
  const authError = registerMutation.error
    ? getAuthErrorCode(registerMutation.error)
    : null;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: INITIAL_REGISTER_FORM_VALUES,
    resolver: zodResolver(registerFormSchema),
  });

  const submitForm = handleSubmit((values): void => {
    registerMutation.mutate({
      login: values.login,
      email: values.email,
      password: values.password,
    });
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        registerMutation.reset();
        void submitForm(event);
      }}
      sx={{
        maxWidth: 520,
        p: { xs: 2, md: 4 },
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
        name="email"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            type="email"
            autoComplete="email"
            label={t("auth.fields.email.label")}
            placeholder={t("auth.fields.email.placeholder")}
            error={Boolean(errors.email)}
            helperText={
              errors.email?.message
                ? t(getAuthValidationMessageKey(errors.email.message))
                : undefined
            }
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            type="password"
            autoComplete="new-password"
            label={t("auth.fields.password.label")}
            placeholder={t("auth.fields.password.placeholder")}
            error={Boolean(errors.password)}
            helperText={
              errors.password?.message
                ? t(getAuthValidationMessageKey(errors.password.message))
                : undefined
            }
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            type="password"
            autoComplete="new-password"
            label={t("auth.fields.confirmPassword.label")}
            placeholder={t("auth.fields.confirmPassword.placeholder")}
            error={Boolean(errors.confirmPassword)}
            helperText={
              errors.confirmPassword?.message
                ? t(getAuthValidationMessageKey(errors.confirmPassword.message))
                : undefined
            }
          />
        )}
      />

      <Box>
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={registerMutation.isPending}
        >
          {t("auth.register.submit")}
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary">
        {t("auth.register.haveAccount")}{" "}
        <MuiLink component={Link} to={ROUTES.account} underline="hover">
          {t("auth.register.loginLink")}
        </MuiLink>
      </Typography>
    </Box>
  );
};

export const RegisterForm: React.FC = RegisterFormComponent;
