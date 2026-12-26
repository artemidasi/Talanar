export enum API_CONTENT_TYPES {
  JSON = "application/json",
  FORM_URLENCODED = "application/x-www-form-urlencoded",
}

export enum API_STATUSES {
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
}

/** Адрес API. В dev и на Vercel `/api` проксируется на backend. */
export const API_BASE_URL = import.meta.env?.VITE_API_URL ?? "/api";

/** Таймаут запроса по умолчанию, мс. */
export const API_TIMEOUT_MS = 10_000;
