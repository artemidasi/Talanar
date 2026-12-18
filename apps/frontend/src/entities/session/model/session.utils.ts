import { createId } from "@/shared/lib";

import { SESSION_FORMATS, SESSION_STORAGE_KEY } from "./session.constants";
import type {
  MasterSessionDraft,
  MasterSessionFormValues,
  SessionFormat,
} from "./session.types";

export function isSessionFormat(value: unknown): value is SessionFormat {
  return SESSION_FORMATS.some((format) => format === value);
}

export function createMasterSession(
  values: MasterSessionFormValues,
): MasterSessionDraft {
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
}

export function readStoredSessions(): MasterSessionDraft[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MasterSessionDraft[]) : [];
  } catch {
    return [];
  }
}

export function persistSessions(sessions: MasterSessionDraft[]): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Drafts stay available for the current session if storage is unavailable.
  }
}
