import { initReactI18next } from "react-i18next";

import i18n, { changeLanguage, init, use } from "i18next";

import { storageService } from "@/shared/storage";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from "./i18n.constants";
import type { SupportedLanguage } from "./i18n.types";
import {
  applyDocumentLanguage,
  detectLanguage,
  isSupportedLanguage,
} from "./i18n.utils";
import { en } from "./locales/en.constants";
import { ru } from "./locales/ru.constants";

const initialLanguage = detectLanguage();

use(initReactI18next);
void init({
  resources: {
    ru: { translation: ru },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

applyDocumentLanguage(initialLanguage);

i18n.on("languageChanged", (language) => {
  if (!isSupportedLanguage(language)) {
    return;
  }

  applyDocumentLanguage(language);

  storageService.writeString(LANGUAGE_STORAGE_KEY, language);
});

export const setLanguage = (language: SupportedLanguage): void => {
  void changeLanguage(language);
};

export { i18n };
