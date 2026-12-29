import type { SessionFormat } from "./session.schemas.js";

export type Session = {
  id: string;
  masterId: string;
  format: SessionFormat;
  title: string;
  description: string;
  maxPlayers: number;
  plannedSessions: number | null;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SessionResponse = {
  session: Session;
};

export type SessionsResponse = {
  sessions: Session[];
};
