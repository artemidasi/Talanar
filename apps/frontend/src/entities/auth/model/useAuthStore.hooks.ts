import { authStore, type AuthStore } from "./authStore";

export const useAuthStore = (): AuthStore => authStore;
