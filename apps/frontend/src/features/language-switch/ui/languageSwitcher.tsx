import type { FC, MouseEvent, ReactElement } from "react";

import {
  isSupportedLanguage,
  setLanguage,
  SUPPORTED_LANGUAGES,
  useTranslation,
} from "@/shared/i18n";

import { ToggleButton, ToggleButtonGroup } from "@mui/material";

import { LANGUAGE_LABELS } from "./languageSwitcher.constants";

const handleLanguageChange = (
  _event: MouseEvent<HTMLElement>,
  value: unknown,
): void => {
  if (isSupportedLanguage(value)) {
    setLanguage(value);
  }
};

export const LanguageSwitcher: FC = (): ReactElement => {
  const { t, i18n } = useTranslation();
  const currentLanguage = isSupportedLanguage(i18n.resolvedLanguage)
    ? i18n.resolvedLanguage
    : isSupportedLanguage(i18n.language)
      ? i18n.language
      : "ru";

  return (
    <ToggleButtonGroup
      value={currentLanguage}
      exclusive
      size="small"
      aria-label={t("language.label")}
      onChange={handleLanguageChange}
    >
      {SUPPORTED_LANGUAGES.map((language) => (
        <ToggleButton
          key={language}
          value={language}
          lang={language}
          title={t(`language.${language}`)}
        >
          {LANGUAGE_LABELS[language]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
