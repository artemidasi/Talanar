import type {
  AddSessionPlayerRequest,
  CreateSessionRequest,
  SessionResponse,
  SessionsResponse,
  UpdateSessionRequest,
} from "@talanar/contracts/sessions";

import { API_PATHS, apiService } from "@/shared/api";

export const sessionApi = {
  create: (payload: CreateSessionRequest): Promise<SessionResponse> =>
    apiService.post<SessionResponse, CreateSessionRequest>({
      url: API_PATHS.SESSIONS,
      body: payload,
    }),

  list: (): Promise<SessionsResponse> =>
    apiService.get<SessionsResponse>({ url: API_PATHS.SESSIONS }),

  listPublic: (): Promise<SessionsResponse> =>
    apiService.publicGet<SessionsResponse>({ url: API_PATHS.PUBLIC_SESSIONS }),

  detail: (sessionId: string): Promise<SessionResponse> =>
    apiService.get<SessionResponse>({
      url: API_PATHS.SESSION_DETAIL(sessionId),
    }),

  publicDetail: (sessionId: string): Promise<SessionResponse> =>
    apiService.publicGet<SessionResponse>({
      url: API_PATHS.SESSION_PUBLIC_DETAIL(sessionId),
    }),

  update: (
    sessionId: string,
    payload: UpdateSessionRequest,
  ): Promise<SessionResponse> =>
    apiService.put<SessionResponse, UpdateSessionRequest>({
      url: API_PATHS.SESSION_DETAIL(sessionId),
      body: payload,
    }),

  remove: (sessionId: string): Promise<void> =>
    apiService.delete<void>({
      url: API_PATHS.SESSION_DETAIL(sessionId),
    }),

  addPlayer: (
    sessionId: string,
    payload: AddSessionPlayerRequest,
  ): Promise<SessionResponse> =>
    apiService.post<SessionResponse, AddSessionPlayerRequest>({
      url: API_PATHS.SESSION_PLAYERS(sessionId),
      body: payload,
    }),
};
