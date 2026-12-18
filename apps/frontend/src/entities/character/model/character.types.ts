export type CharacterRace =
  | "human"
  | "elf"
  | "dwarf"
  | "halfling"
  | "tiefling"
  | "orc"
  | "gnome"
  | "other";

export type CharacterClass =
  | "warrior"
  | "mage"
  | "rogue"
  | "cleric"
  | "ranger"
  | "bard"
  | "paladin"
  | "barbarian"
  | "other";

export type PlayerCharacterFormValues = {
  name: string;
  race: CharacterRace | "";
  characterClass: CharacterClass | "";
  backstory: string;
};

export type PlayerCharacterDraft = {
  id: string;
  name: string;
  race: CharacterRace;
  characterClass: CharacterClass;
  backstory: string;
  createdAt: string;
};
