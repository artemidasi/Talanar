import { createId } from "@/shared/lib";
import { storageService } from "@/shared/storage";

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

export const isCharacterRace = (value: unknown): value is CharacterRace => {
  return CHARACTER_RACES.some((race) => race === value);
};

export const isCharacterClass = (value: unknown): value is CharacterClass => {
  return CHARACTER_CLASSES.some((characterClass) => characterClass === value);
};

export const createPlayerCharacter = (
  values: PlayerCharacterFormValues,
): PlayerCharacterDraft => {
  return {
    id: createId("character"),
    name: values.name.trim(),
    race: values.race || "other",
    characterClass: values.characterClass || "other",
    backstory: values.backstory.trim(),
    createdAt: new Date().toISOString(),
  };
};

export const readStoredCharacters = (): PlayerCharacterDraft[] => {
  const parsed = storageService.readJson<unknown>(CHARACTER_STORAGE_KEY, null);

  return Array.isArray(parsed) ? (parsed as PlayerCharacterDraft[]) : [];
};

export const persistCharacters = (characters: PlayerCharacterDraft[]): void => {
  storageService.writeJson(CHARACTER_STORAGE_KEY, characters);
};
