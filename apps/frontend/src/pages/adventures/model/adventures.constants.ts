import type {
  AdventureStatusFilter,
  PublicAdventure,
} from "./adventures.types";

export const ADVENTURE_STATUS_FILTERS: readonly AdventureStatusFilter[] = [
  "all",
  "recruiting",
  "ongoing",
];

// Placeholder data: replace with the public adventures API when game types are ready.
export const PUBLIC_ADVENTURES: readonly PublicAdventure[] = [
  {
    id: "adventure-1",
    title: "Тени старого города",
    description:
      "Группа искателей приключений расследует странные исчезновения в портовом квартале.",
    status: "recruiting",
  },
  {
    id: "adventure-2",
    title: "Наследие драконьих пиков",
    description:
      "Длинный сценарий о древнем наследии и путешествии через горные перевалы.",
    status: "recruiting",
  },
  {
    id: "adventure-3",
    title: "Пепел забытого королевства",
    description:
      "Отряд исследует руины павшего королевства и ищет причину проклятия.",
    status: "ongoing",
  },
  {
    id: "adventure-4",
    title: "Тайна лунного озера",
    description:
      "Небольшое приключение о деревне у озера, где по ночам пропадает свет.",
    status: "ongoing",
  },
];
