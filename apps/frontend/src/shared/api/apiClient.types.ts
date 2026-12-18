export type ApiErrorPayload = {
  code?: string;
  message?: string;
  errors?: string[];
};

export type ApiRequestOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};
