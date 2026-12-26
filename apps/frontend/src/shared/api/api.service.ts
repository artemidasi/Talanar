import { create } from "axios";
import type { AxiosInstance, AxiosResponse } from "axios";

import { API_CONTENT_TYPES, API_TIMEOUT_MS } from "./api.constants";
import { toApiError } from "./api.errors";
import type {
  ApiConfig,
  ApiServiceDeps,
  DeleteProps,
  GetProps,
  PatchProps,
  PostProps,
  PutProps,
} from "./api.types";

/**
 * ApiService
 *
 * Единая обёртка над axios-инстансом: базовый URL, cookie, заголовки из
 * `getHeaders` и хуки жизненного цикла. Ошибки axios переводятся в `ApiError`.
 */
export class ApiService {
  public readonly client: AxiosInstance;

  constructor(
    config: ApiConfig,
    private readonly deps?: ApiServiceDeps,
  ) {
    this.client = create({
      baseURL: config.baseURL,
      withCredentials: config.withCredentials,
      timeout: API_TIMEOUT_MS,
      headers: {
        "Content-Type": API_CONTENT_TYPES.JSON,
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use((config) => {
      this.deps?.onRequestStart?.();

      const customHeaders = this.deps?.getHeaders?.() ?? {};

      Object.entries(customHeaders).forEach(([key, value]) => {
        config.headers[key] = value;
      });

      return config;
    });

    this.client.interceptors.response.use((response: AxiosResponse) => {
      this.deps?.onResponseStart?.();

      return response;
    });
  }

  private async send<T>(request: () => Promise<T>) {
    try {
      return await request();
    } catch (error) {
      const apiError = toApiError(error);

      this.deps?.onError?.(apiError);

      throw apiError;
    }
  }

  async get<T>({ url, config }: GetProps) {
    return this.send(async () => {
      const response = await this.client.get<T>(url, config);

      return response.data;
    });
  }

  async post<R, B = unknown>({ url, body, config }: PostProps<B>) {
    return this.send(async () => {
      const response = await this.client.post<R>(url, body, config);

      return response.data;
    });
  }

  async put<R, B = unknown>({ url, body, config }: PutProps<B>) {
    return this.send(async () => {
      const response = await this.client.put<R>(url, body, config);

      return response.data;
    });
  }

  async patch<R, B = unknown>({ url, body, config }: PatchProps<B>) {
    return this.send(async () => {
      const response = await this.client.patch<R>(url, body, config);

      return response.data;
    });
  }

  async delete<R, B = unknown>({ url, body, config }: DeleteProps<B>) {
    return this.send(async () => {
      const response = await this.client.delete<R>(url, {
        ...config,
        data: body,
      });

      return response.data;
    });
  }

  /** Публичный GET: запрос без привязки к сессии. */
  publicGet<T>({ url, config }: GetProps) {
    return this.get<T>({ url, config: { ...config, public: true } });
  }

  /** Публичный POST: запрос без привязки к сессии. */
  publicPost<R, B = unknown>({ url, body, config }: PostProps<B>) {
    return this.post<R, B>({
      url,
      body,
      config: { ...config, public: true },
    });
  }
}
