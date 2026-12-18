import type { SupportedLanguage } from "./i18n.types";

export const SUPPORTED_LANGUAGES = [
  "ru",
  "en",
] as const satisfies readonly SupportedLanguage[];

export const DEFAULT_LANGUAGE: SupportedLanguage = "ru";
export const LANGUAGE_STORAGE_KEY = "talanar.language";
