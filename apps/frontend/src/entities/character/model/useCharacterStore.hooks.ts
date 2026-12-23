import { characterStore } from "./characterStore";
import type { CharacterStore } from "./characterStore";

export const useCharacterStore = (): CharacterStore => characterStore;
