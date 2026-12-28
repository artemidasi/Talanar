import { isAxiosError } from "axios";

export type ApiErrorPayload = {
  code?: string;
  message?: string;
  errors?: string[];
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors?: string[];

  constructor(
    status: number,
    code: string,
    message: string,
    errors?: string[],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

const isApiErrorPayload = (value: unknown): value is ApiErrorPayload => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const payload = value as Record<string, unknown>;

  return (
    typeof payload.code === "string" &&
    typeof payload.message === "string" &&
    (payload.errors === undefined ||
      (Array.isArray(payload.errors) &&
        payload.errors.every((item) => typeof item === "string")))
  );
};

const getMessage = (value: unknown): string | undefined => {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const message = (value as Record<string, unknown>).message;

  return typeof message === "string" ? message : undefined;
};

/** Переводит ошибку axios в `ApiError`: единый формат для всех запросов. */
export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (!isAxiosError(error)) {
    return new ApiError(
      0,
      "UNKNOWN_ERROR",
      error instanceof Error ? error.message : "Unknown error",
    );
  }

  if (!error.response) {
    return new ApiError(0, "NETWORK_ERROR", "Network request failed");
  }

  const { data, status, statusText } = error.response;
  const payload = isApiErrorPayload(data) ? data : null;

  return new ApiError(
    status,
    payload?.code ?? "UNKNOWN_ERROR",
    payload?.message ?? getMessage(data) ?? (statusText || error.message),
    payload?.errors,
  );
};
