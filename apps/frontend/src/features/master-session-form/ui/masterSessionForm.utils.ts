import {
  SESSION_VALIDATION_ERRORS,
  getSessionDatesValidationError,
  sessionDescriptionSchema,
  sessionEndDateSchema,
  sessionFormatSchema,
  sessionMaxPlayersSchema,
  sessionPlannedSessionsSchema,
  sessionStartDateSchema,
  sessionTitleSchema,
} from "@talanar/contracts/sessions";
import { z } from "zod";

export const masterSessionSchema = z
  .object({
    format: sessionFormatSchema.nullable(),
    title: z.string().trim().pipe(sessionTitleSchema),
    description: z.string().trim().pipe(sessionDescriptionSchema),
    maxPlayers: sessionMaxPlayersSchema,
    plannedSessions: sessionPlannedSessionsSchema,
    startDate: sessionStartDateSchema,
    endDate: z.union([z.literal(""), sessionEndDateSchema]),
  })
  .superRefine((values, ctx) => {
    if (values.format === null) {
      ctx.addIssue({
        code: "custom",
        message: SESSION_VALIDATION_ERRORS.formatRequired,
        path: ["format"],
      });
    }

    const parsedStart = sessionStartDateSchema.safeParse(values.startDate);

    if (!parsedStart.success) {
      return;
    }

    let endDate: string | null = null;

    if (values.endDate !== "") {
      const parsedEnd = sessionEndDateSchema.safeParse(values.endDate);

      if (!parsedEnd.success) {
        return;
      }

      endDate = parsedEnd.data;
    }

    const datesError = getSessionDatesValidationError(
      parsedStart.data,
      endDate,
    );

    if (datesError) {
      ctx.addIssue({
        code: "custom",
        message: datesError,
        path: ["endDate"],
      });
    }
  });
