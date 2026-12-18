export type SessionFormat = "oneShot" | "campaign";

export type MasterSessionFormValues = {
  format: SessionFormat | null;
  title: string;
  description: string;
  maxPlayers: number;
  plannedSessions: number;
};

export type MasterSessionDraft = {
  id: string;
  format: SessionFormat;
  title: string;
  description: string;
  maxPlayers: number;
  plannedSessions: number | null;
  createdAt: string;
};
