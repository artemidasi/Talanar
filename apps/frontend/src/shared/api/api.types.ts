import type { AxiosRequestConfig } from "axios";

import type { ApiError } from "./api.errors";

export type ApiServiceDeps = {
  getHeaders?: () => AxiosRequestConfig["headers"];
  onError?: (error: ApiError) => void;
  onRequestStart?: () => void;
  onResponseStart?: () => void;
};

/**
 * Флаги `ApiService` в конфиге запроса.
 *
 * `public` ставит `ApiService.public*`: запрос без привязки к сессии.
 */
export type ApiRequestFlags = {
  public?: boolean;
};

export type ApiRequestConfig<B = unknown> = AxiosRequestConfig<B> &
  ApiRequestFlags;

export type ApiConfig = {
  baseURL: string;

  withCredentials?: boolean;
};

export type GetProps = {
  url: string;
  config?: ApiRequestConfig;
};

export type PostProps<B = unknown> = {
  url: string;
  body?: B;
  config?: ApiRequestConfig<B>;
};

export type PutProps<B = unknown> = {
  url: string;
  body?: B;
  config?: ApiRequestConfig<B>;
};

export type PatchProps<B = unknown> = {
  url: string;
  body?: B;
  config?: ApiRequestConfig<B>;
};

export type DeleteProps<B = unknown> = {
  url: string;
  body?: B;
  config?: ApiRequestConfig<B>;
};
