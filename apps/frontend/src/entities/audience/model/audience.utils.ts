import { storageService } from "@/shared/storage";

import {
  AUDIENCE_STORAGE_KEY,
  AUDIENCE_VALUES,
  DEFAULT_AUDIENCE,
} from "./audience.constants";
import type { Audience } from "./audience.types";

export const isAudience = (value: unknown): value is Audience => {
  return (
    typeof value === "string" &&
    (AUDIENCE_VALUES as readonly string[]).includes(value)
  );
};

export const readStoredAudience = (): Audience => {
  const stored = storageService.readString(AUDIENCE_STORAGE_KEY);

  return isAudience(stored) ? stored : DEFAULT_AUDIENCE;
};

export const persistAudience = (audience: Audience): void => {
  storageService.writeString(AUDIENCE_STORAGE_KEY, audience);
};

export const applyDocumentAudience = (audience: Audience): void => {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.audience = audience;
  }
};
