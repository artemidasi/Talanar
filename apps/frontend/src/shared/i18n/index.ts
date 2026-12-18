export type { SupportedLanguage } from "./i18n.types";
export { isSupportedLanguage } from "./i18n.utils";

export {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
} from "./i18n.constants";

export { i18n, setLanguage } from "./i18n";
export { useTranslation } from "react-i18next";
