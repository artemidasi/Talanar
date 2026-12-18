import { createId } from "@/shared/lib";

import {
  CHARACTER_CLASSES,
  CHARACTER_RACES,
  CHARACTER_STORAGE_KEY,
} from "./character.constants";
import type {
  CharacterClass,
  CharacterRace,
  PlayerCharacterDraft,
  PlayerCharacterFormValues,
} from "./character.types";

export function isCharacterRace(value: unknown): value is CharacterRace {
  return CHARACTER_RACES.some((race) => race === value);
}

export function isCharacterClass(value: unknown): value is CharacterClass {
  return CHARACTER_CLASSES.some((characterClass) => characterClass === value);
}

export function createPlayerCharacter(
  values: PlayerCharacterFormValues,
): PlayerCharacterDraft {
  return {
    id: createId("character"),
    name: values.name.trim(),
    race: values.race || "other",
    characterClass: values.characterClass || "other",
    backstory: values.backstory.trim(),
    createdAt: new Date().toISOString(),
  };
}

export function readStoredCharacters(): PlayerCharacterDraft[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(CHARACTER_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlayerCharacterDraft[]) : [];
  } catch {
    return [];
  }
}

export function persistCharacters(characters: PlayerCharacterDraft[]): void {
  try {
    window.localStorage.setItem(
      CHARACTER_STORAGE_KEY,
      JSON.stringify(characters),
    );
  } catch {
    // Characters stay available for the current session if storage is unavailable.
  }
}
