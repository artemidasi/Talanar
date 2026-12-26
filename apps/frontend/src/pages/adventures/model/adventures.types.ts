export type AdventureStatus = "recruiting" | "ongoing";

export type AdventureStatusFilter = AdventureStatus | "all";

export type PublicAdventure = {
  id: string;
  title: string;
  description: string;
  status: AdventureStatus;
};
