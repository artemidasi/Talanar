import * as yup from "yup";

import {
  CHARACTER_BACKSTORY_MAX_LENGTH,
  CHARACTER_CLASSES,
  CHARACTER_NAME_MAX_LENGTH,
  CHARACTER_RACES,
} from "@/entities/character";
import type { CharacterClass, CharacterRace } from "@/entities/character";

export const playerCharacterSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("playerCharacter.errors.nameRequired")
    .min(2, "playerCharacter.errors.nameMinLength")
    .max(CHARACTER_NAME_MAX_LENGTH, "playerCharacter.errors.nameMaxLength"),
  race: yup
    .mixed<CharacterRace | "">()
    .required("playerCharacter.errors.raceRequired")
    .oneOf(CHARACTER_RACES, "playerCharacter.errors.raceRequired"),
  characterClass: yup
    .mixed<CharacterClass | "">()
    .required("playerCharacter.errors.characterClassRequired")
    .oneOf(CHARACTER_CLASSES, "playerCharacter.errors.characterClassRequired"),
  backstory: yup
    .string()
    .trim()
    .max(
      CHARACTER_BACKSTORY_MAX_LENGTH,
      "playerCharacter.errors.backstoryMaxLength",
    )
    .default(""),
});
