export const ROUTES = {
  main: "/",
  about: "/about",
  adventures: "/adventures",
  sessionDetail: "/adventures/:sessionId",
  account: "/account",
} as const;

export const getSessionDetailPath = (sessionId: string): string =>
  `/adventures/${sessionId}`;
