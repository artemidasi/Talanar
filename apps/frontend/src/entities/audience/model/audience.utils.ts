import {
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VALUES,
  DEFAULT_AUDIENCE,
} from "./audience.constants";
import type { Audience } from "./audience.types";

export function isAudience(value: unknown): value is Audience {
  return (
    typeof value === "string" &&
    (AUDIENCE_VALUES as readonly string[]).includes(value)
  );
}

export function readStoredAudience(): Audience {
  if (typeof window === "undefined") {
    return DEFAULT_AUDIENCE;
  }

  try {
    const stored = window.localStorage.getItem(AUDIENCE_STORAGE_KEY);
    return isAudience(stored) ? stored : DEFAULT_AUDIENCE;
  } catch {
    return DEFAULT_AUDIENCE;
  }
}

export function persistAudience(audience: Audience): void {
  try {
    window.localStorage.setItem(AUDIENCE_STORAGE_KEY, audience);
  } catch {
    // The audience still switches for the current session.
  }
}

export function applyDocumentAudience(audience: Audience): void {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.audience = audience;
  }
}
