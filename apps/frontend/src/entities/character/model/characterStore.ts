import { makeAutoObservable } from "mobx";

import type {
  PlayerCharacterDraft,
  PlayerCharacterFormValues,
} from "./character.types";
import {
  createPlayerCharacter,
  persistCharacters,
  readStoredCharacters,
} from "./character.utils";

export class CharacterStore {
  characters: PlayerCharacterDraft[] = readStoredCharacters();

  constructor() {
    makeAutoObservable(this);
  }

  addCharacter(values: PlayerCharacterFormValues): PlayerCharacterDraft {
    const character = createPlayerCharacter(values);
    this.characters = [character, ...this.characters];
    persistCharacters(this.characters);
    return character;
  }
}

export const characterStore = new CharacterStore();
