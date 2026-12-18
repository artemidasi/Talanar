import { makeAutoObservable } from "mobx";

import type {
  MasterSessionDraft,
  MasterSessionFormValues,
} from "./session.types";
import {
  createMasterSession,
  persistSessions,
  readStoredSessions,
} from "./session.utils";

export class SessionStore {
  sessions: MasterSessionDraft[] = readStoredSessions();

  constructor() {
    makeAutoObservable(this);
  }

  addSession(values: MasterSessionFormValues): MasterSessionDraft {
    const session = createMasterSession(values);
    this.sessions = [session, ...this.sessions];
    persistSessions(this.sessions);
    return session;
  }
}

export const sessionStore = new SessionStore();
