import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from "./i18n.constants";
import type { SupportedLanguage } from "./i18n.types";

export function isSupportedLanguage(
  value: unknown,
): value is SupportedLanguage {
  return (
    typeof value === "string" &&
    (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
  );
}

export function detectLanguage(): SupportedLanguage {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(stored)) {
      return stored;
    }
  } catch {
    // Storage can be unavailable in privacy mode; browser language still works.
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
}

export function applyDocumentLanguage(language: SupportedLanguage): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
  }
}
