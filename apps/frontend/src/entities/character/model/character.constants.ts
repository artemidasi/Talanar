import type { CharacterClass, CharacterRace } from "./character.types";

export const CHARACTER_RACES = [
  "human",
  "elf",
  "dwarf",
  "halfling",
  "tiefling",
  "orc",
  "gnome",
  "other",
] as const satisfies readonly CharacterRace[];

export const CHARACTER_CLASSES = [
  "warrior",
  "mage",
  "rogue",
  "cleric",
  "ranger",
  "bard",
  "paladin",
  "barbarian",
  "other",
] as const satisfies readonly CharacterClass[];

export const CHARACTER_NAME_MAX_LENGTH = 60;
export const CHARACTER_BACKSTORY_MAX_LENGTH = 600;
export const CHARACTER_STORAGE_KEY = "talanar.characters";
