import type { ru } from "./locales/ru.constants";

export type SupportedLanguage = "ru" | "en";

export type DeepString<T> = T extends string
  ? string
  : {
      readonly [Key in keyof T]: DeepString<T[Key]>;
    };

export type TranslationSchema = DeepString<typeof ru>;
