import { characterStore, type CharacterStore } from "./characterStore";

export const useCharacterStore = (): CharacterStore => characterStore;
