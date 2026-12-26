import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
} from "@talanar/contracts/auth";

import { API_PATHS, apiService } from "@/shared/api";

export const authApi = {
  login: (payload: LoginRequest): Promise<AuthResponse> =>
    apiService.publicPost<AuthResponse, LoginRequest>({
      url: API_PATHS.LOGIN,
      body: payload,
    }),

  register: (payload: RegisterRequest): Promise<AuthResponse> =>
    apiService.publicPost<AuthResponse, RegisterRequest>({
      url: API_PATHS.REGISTER,
      body: payload,
    }),

  logout: (): Promise<void> => apiService.post<void>({ url: API_PATHS.LOGOUT }),

  me: (): Promise<AuthResponse> =>
    apiService.get<AuthResponse>({ url: API_PATHS.ME }),
};
