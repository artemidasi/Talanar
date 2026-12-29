import {
  SESSION_FORMATS,
  sessionFormatSchema,
} from "@talanar/contracts/sessions";
import type {
  CreateSessionRequest,
  Session,
  SessionFormat,
} from "@talanar/contracts/sessions";

import { ApiError } from "@/shared/api";

import {
  SESSION_ERROR_MESSAGES,
  SESSION_VALIDATION_MESSAGE_KEYS,
} from "./session.constants";
import type {
  MasterSessionFormValues,
  SessionClientErrorCode,
  SessionStatus,
} from "./session.types";

export const isSessionFormat = (value: unknown): value is SessionFormat => {
  return (
    SESSION_FORMATS.some((format) => format === value) &&
    sessionFormatSchema.safeParse(value).success
  );
};

export const toCreateSessionRequest = (
  values: MasterSessionFormValues & { format: SessionFormat },
): CreateSessionRequest => {
  return {
    format: values.format,
    title: values.title.trim(),
    description: values.description.trim(),
    maxPlayers: values.maxPlayers,
    plannedSessions:
      values.format === "campaign" ? values.plannedSessions : null,
    startDate: values.startDate.trim(),
    endDate: values.endDate.trim() === "" ? null : values.endDate.trim(),
  };
};

export const toMasterSessionFormValues = (
  session: Session,
): MasterSessionFormValues => {
  return {
    format: session.format,
    title: session.title,
    description: session.description,
    maxPlayers: session.maxPlayers,
    plannedSessions:
      session.format === "oneShot" ? 1 : (session.plannedSessions ?? 4),
    startDate: session.startDate,
    endDate: session.endDate ?? "",
  };
};

export const getLocalDateString = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const formatSessionDate = (
  dateString: string,
  language: string,
): string => {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString(language);
};

export const getSessionStatus = (
  session: Pick<Session, "startDate" | "endDate">,
  today: string = getLocalDateString(),
): SessionStatus => {
  if (session.startDate > today) {
    return "recruiting";
  }

  if (session.endDate !== null && session.endDate < today) {
    return "finished";
  }

  return "ongoing";
};

export const groupSessionsByStatus = (
  sessions: readonly Session[],
  today: string = getLocalDateString(),
): Record<SessionStatus, Session[]> => {
  const groups: Record<SessionStatus, Session[]> = {
    recruiting: [],
    ongoing: [],
    finished: [],
  };

  sessions.forEach((session) => {
    groups[getSessionStatus(session, today)].push(session);
  });

  return groups;
};

export const getSessionErrorCode = (error: unknown): SessionClientErrorCode => {
  if (
    error instanceof ApiError &&
    Object.hasOwn(SESSION_ERROR_MESSAGES, error.code)
  ) {
    return error.code as SessionClientErrorCode;
  }

  return "UNKNOWN_ERROR";
};

export const getSessionValidationMessageKey = (code: string): string => {
  return Object.hasOwn(SESSION_VALIDATION_MESSAGE_KEYS, code)
    ? SESSION_VALIDATION_MESSAGE_KEYS[
        code as keyof typeof SESSION_VALIDATION_MESSAGE_KEYS
      ]
    : SESSION_ERROR_MESSAGES.VALIDATION_ERROR;
};
