import {
  getPlannedSessionsValidationError,
  getSessionDatesValidationError,
  nullableSessionEndDateSchema,
  nullableSessionPlannedSessionsSchema,
  sessionDescriptionSchema,
  sessionFormatSchema,
  sessionMaxPlayersSchema,
  sessionStartDateSchema,
  sessionTitleSchema,
} from "@talanar/contracts/sessions";
import type { SessionFormat } from "@talanar/contracts/sessions";
import { registerDecorator } from "class-validator";
import type { ValidationArguments } from "class-validator";

import { MatchesContractField } from "../../common/contractField.decorator.js";
import { getSessionValidationMessage } from "../sessions.validation.js";

const getPlannedSessionsError = (args: ValidationArguments): string | null => {
  const parsedFormat = sessionFormatSchema.safeParse(
    (args.object as { format?: unknown }).format,
  );
  const parsedPlanned = nullableSessionPlannedSessionsSchema.safeParse(
    args.value,
  );

  if (!parsedFormat.success || !parsedPlanned.success) {
    return null;
  }

  return getPlannedSessionsValidationError(
    parsedFormat.data,
    parsedPlanned.data,
  );
};

const getDatesError = (args: ValidationArguments): string | null => {
  const parsedStart = sessionStartDateSchema.safeParse(
    (args.object as { startDate?: unknown }).startDate,
  );
  const parsedEnd = nullableSessionEndDateSchema.safeParse(args.value);

  if (!parsedStart.success || !parsedEnd.success) {
    return null;
  }

  return getSessionDatesValidationError(parsedStart.data, parsedEnd.data);
};

const MatchesSessionPlannedSessions = () => {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      name: "matchesSessionPlannedSessions",
      target: object.constructor,
      propertyName,
      validator: {
        validate: (_value: unknown, args: ValidationArguments): boolean =>
          getPlannedSessionsError(args) === null,
        defaultMessage: (args: ValidationArguments): string => {
          const code = getPlannedSessionsError(args);
          return code ? getSessionValidationMessage(code) : "invalid value";
        },
      },
    });
  };
};

const MatchesSessionDates = () => {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      name: "matchesSessionDates",
      target: object.constructor,
      propertyName,
      validator: {
        validate: (_value: unknown, args: ValidationArguments): boolean =>
          getDatesError(args) === null,
        defaultMessage: (args: ValidationArguments): string => {
          const code = getDatesError(args);
          return code ? getSessionValidationMessage(code) : "invalid value";
        },
      },
    });
  };
};

export class CreateSessionDto {
  @MatchesContractField(sessionFormatSchema, getSessionValidationMessage)
  format!: SessionFormat;

  @MatchesContractField(sessionTitleSchema, getSessionValidationMessage)
  title!: string;

  @MatchesContractField(sessionDescriptionSchema, getSessionValidationMessage)
  description!: string;

  @MatchesContractField(sessionMaxPlayersSchema, getSessionValidationMessage)
  maxPlayers!: number;

  @MatchesContractField(
    nullableSessionPlannedSessionsSchema,
    getSessionValidationMessage,
  )
  @MatchesSessionPlannedSessions()
  plannedSessions!: number | null;

  @MatchesContractField(sessionStartDateSchema, getSessionValidationMessage)
  startDate!: string;

  @MatchesContractField(
    nullableSessionEndDateSchema,
    getSessionValidationMessage,
  )
  @MatchesSessionDates()
  endDate!: string | null;
}
