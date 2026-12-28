import { createId } from "@/shared/lib";
import { storageService } from "@/shared/storage";

import { SESSION_FORMATS, SESSION_STORAGE_KEY } from "./session.constants";
import type {
  MasterSessionDraft,
  MasterSessionFormValues,
  SessionFormat,
} from "./session.types";

export const isSessionFormat = (value: unknown): value is SessionFormat => {
  return SESSION_FORMATS.some((format) => format === value);
};

export const createMasterSession = (
  values: MasterSessionFormValues,
): MasterSessionDraft => {
  return {
    id: createId("session"),
    format: values.format ?? "oneShot",
    title: values.title.trim(),
    description: values.description.trim(),
    maxPlayers: values.maxPlayers,
    plannedSessions:
      values.format === "campaign" ? values.plannedSessions : null,
    createdAt: new Date().toISOString(),
  };
};

export const readStoredSessions = (): MasterSessionDraft[] => {
  const parsed = storageService.readJson<unknown>(SESSION_STORAGE_KEY, null);

  return Array.isArray(parsed) ? (parsed as MasterSessionDraft[]) : [];
};

export const persistSessions = (sessions: MasterSessionDraft[]): void => {
  storageService.writeJson(SESSION_STORAGE_KEY, sessions);
};
