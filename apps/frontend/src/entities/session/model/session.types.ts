import type {
  SessionErrorCode,
  SessionFormat,
} from "@talanar/contracts/sessions";

export type MasterSessionFormValues = {
  format: SessionFormat | null;
  title: string;
  description: string;
  maxPlayers: number;
  plannedSessions: number;
  startDate: string;
  endDate: string;
};

export type SessionStatus = "recruiting" | "ongoing" | "finished";

export type SessionClientErrorCode =
  SessionErrorCode | "UNAUTHORIZED" | "NETWORK_ERROR" | "UNKNOWN_ERROR";
