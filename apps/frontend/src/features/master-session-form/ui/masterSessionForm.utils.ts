import * as yup from "yup";

import {
  MAX_PLAYERS_OPTIONS,
  PLANNED_SESSIONS_OPTIONS,
  SESSION_DESCRIPTION_MAX_LENGTH,
  SESSION_TITLE_MAX_LENGTH,
  isSessionFormat,
} from "@/entities/session";
import type { SessionFormat } from "@/entities/session";

export const masterSessionSchema = yup.object({
  format: yup
    .mixed<SessionFormat>()
    .nullable()
    .default(null)
    .test("format-required", "masterSession.errors.formatRequired", (value) =>
      isSessionFormat(value),
    ),
  title: yup
    .string()
    .trim()
    .required("masterSession.errors.titleRequired")
    .min(2, "masterSession.errors.titleMinLength")
    .max(SESSION_TITLE_MAX_LENGTH, "masterSession.errors.titleMaxLength"),
  description: yup
    .string()
    .trim()
    .max(
      SESSION_DESCRIPTION_MAX_LENGTH,
      "masterSession.errors.descriptionMaxLength",
    )
    .default(""),
  maxPlayers: yup.number().required().oneOf(MAX_PLAYERS_OPTIONS),
  plannedSessions: yup.number().required().oneOf(PLANNED_SESSIONS_OPTIONS),
});
