import { sessionStore } from "./sessionStore";
import type { SessionStore } from "./sessionStore";

export const useSessionStore = (): SessionStore => sessionStore;
