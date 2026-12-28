import { storageService } from "@/shared/storage";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from "./i18n.constants";
import type { SupportedLanguage } from "./i18n.types";

export const isSupportedLanguage = (
  value: unknown,
): value is SupportedLanguage => {
  return (
    typeof value === "string" &&
    (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
  );
};

export const detectLanguage = (): SupportedLanguage => {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  const stored = storageService.readString(LANGUAGE_STORAGE_KEY);
  if (isSupportedLanguage(stored)) {
    return stored;
  }

  const browserLanguages =
    window.navigator.languages.length > 0
      ? window.navigator.languages
      : [window.navigator.language];

  for (const language of browserLanguages) {
    const code = language.split("-")[0]?.toLowerCase();
    if (isSupportedLanguage(code)) {
      return code;
    }
  }

  return DEFAULT_LANGUAGE;
};

export const applyDocumentLanguage = (language: SupportedLanguage): void => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
  }
};
