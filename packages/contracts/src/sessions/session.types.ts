import type { SessionFormat } from "./session.schemas.js";

export type SessionPlayer = {
  userId: string;
  login: string;
  joinedAt: string;
};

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
  players: SessionPlayer[];
  createdAt: string;
  updatedAt: string;
};

export type SessionResponse = {
  session: Session;
};

export type SessionsResponse = {
  sessions: Session[];
};
