import { authStore } from "./authStore";
import type { AuthStore } from "./authStore";

export const useAuthStore = (): AuthStore => authStore;
