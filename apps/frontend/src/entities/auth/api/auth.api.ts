import { apiRequest } from "@/shared/api";

import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from "../model/auth.types";

export const authApi = {
  login: (payload: LoginRequest): Promise<AuthResponse> =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload: RegisterRequest): Promise<AuthResponse> =>
    apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: (): Promise<void> =>
    apiRequest<void>("/auth/logout", {
      method: "POST",
    }),

  me: (): Promise<AuthResponse> => apiRequest<AuthResponse>("/auth/me"),
};
