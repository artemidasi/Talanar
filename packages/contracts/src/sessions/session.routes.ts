export const SESSION_CONTROLLER_PATH = "sessions";

export const SESSION_ROUTE_SEGMENTS = {
  detail: ":id",
  players: ":id/players",
  publicDetail: "public/:id",
  publicList: "public",
} as const;

export const SESSION_ROUTES = {
  list: `/${SESSION_CONTROLLER_PATH}`,
  publicList: `/${SESSION_CONTROLLER_PATH}/${SESSION_ROUTE_SEGMENTS.publicList}`,
  detail: (sessionId: string): string =>
    `/${SESSION_CONTROLLER_PATH}/${sessionId}`,
  publicDetail: (sessionId: string): string =>
    `/${SESSION_CONTROLLER_PATH}/${SESSION_ROUTE_SEGMENTS.publicList}/${sessionId}`,
  players: (sessionId: string): string =>
    `/${SESSION_CONTROLLER_PATH}/${sessionId}/players`,
} as const;
