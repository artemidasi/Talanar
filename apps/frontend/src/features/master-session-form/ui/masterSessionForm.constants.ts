import type { MasterSessionFormValues } from "@/entities/session";

export const INITIAL_MASTER_SESSION_FORM_VALUES: MasterSessionFormValues = {
  format: null,
  title: "",
  description: "",
  maxPlayers: 4,
  plannedSessions: 4,
  startDate: "",
  endDate: "",
};
