import { sessionStore, type SessionStore } from "./sessionStore";

export const useSessionStore = (): SessionStore => sessionStore;
