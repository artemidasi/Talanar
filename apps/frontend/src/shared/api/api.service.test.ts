import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { AxiosError } from "axios";
import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

import { API_CONTENT_TYPES } from "./api.constants";
import { ApiError, toApiError } from "./api.errors";
import { ApiService } from "./api.service";
import type { ApiServiceDeps } from "./api.types";

type AdapterResponse = {
  status?: number;
  statusText?: string;
  data?: unknown;
};

describe("ApiService", () => {
  const baseURL = "http://server/api";

  /** Ответы адаптера подряд: последний повторяется для всех следующих запросов. */
  let responses: AdapterResponse[];

  /** Заголовки, которые ушли на сервер. */
  let sentHeaders: Record<string, unknown>[];

  const createService = (deps: ApiServiceDeps = {}) => {
    const service = new ApiService({ baseURL, withCredentials: true }, deps);

    service.client.defaults.adapter = ((config: InternalAxiosRequestConfig) => {
      sentHeaders.push({ ...config.headers });

      const next =
        responses.length > 1 ? (responses.shift() ?? {}) : (responses[0] ?? {});
      const status = next.status ?? 200;
      const response: AxiosResponse = {
        data: next.data ?? { ok: true },
        status,
        statusText: next.statusText ?? "OK",
        headers: {},
        config,
      };

      return status >= 400
        ? Promise.reject(
            new AxiosError(
              `Request failed with status code ${status}`,
              "ERR_BAD_REQUEST",
              config,
              null,
              response,
            ),
          )
        : Promise.resolve(response);
    }) as AxiosAdapter;

    return service;
  };

  beforeEach(() => {
    responses = [{ status: 200 }];
    sentHeaders = [];
  });

  it("создаёт инстанс с baseURL, cookie, таймаутом и JSON-заголовком", () => {
    const service = createService();

    expect(service.client.defaults.baseURL).toBe(baseURL);
    expect(service.client.defaults.withCredentials).toBe(true);
    expect(service.client.defaults.timeout).toBe(10_000);
    expect(service.client.defaults.headers["Content-Type"]).toBe(
      API_CONTENT_TYPES.JSON,
    );
  });

  it("возвращает тело ответа для get, post, put и patch", async () => {
    const service = createService();

    await expect(
      service.get<{ ok: boolean }>({ url: "user/" }),
    ).resolves.toEqual({ ok: true });
    await expect(
      service.post<{ ok: boolean }>({ url: "user/", body: { name: "ivan" } }),
    ).resolves.toEqual({ ok: true });
    await expect(
      service.put<{ ok: boolean }>({ url: "user/", body: { name: "ivan" } }),
    ).resolves.toEqual({ ok: true });
    await expect(
      service.patch<{ ok: boolean }>({ url: "user/", body: { name: "ivan" } }),
    ).resolves.toEqual({ ok: true });
  });

  it("передаёт тело DELETE", async () => {
    const service = createService();
    const deleteSpy = jest
      .spyOn(service.client, "delete")
      .mockResolvedValue({ data: undefined } as AxiosResponse);

    await service.delete({
      url: "auth/account",
      body: { current_password: "abc" },
    });

    expect(deleteSpy).toHaveBeenCalledWith("auth/account", {
      data: { current_password: "abc" },
    });
  });

  it("ставит заголовки из getHeaders", async () => {
    const service = createService({ getHeaders: () => ({ "X-Key": "abc" }) });

    await service.get({ url: "user/" });

    expect(sentHeaders[0]["X-Key"]).toBe("abc");
  });

  it("вызывает onRequestStart и onResponseStart", async () => {
    const onRequestStart = jest.fn();
    const onResponseStart = jest.fn();

    const service = createService({ onRequestStart, onResponseStart });

    await service.get({ url: "user/" });

    expect(onRequestStart).toHaveBeenCalledTimes(1);
    expect(onResponseStart).toHaveBeenCalledTimes(1);
  });

  it("не вызывает onError при успехе", async () => {
    const onError = jest.fn();
    const onResponseStart = jest.fn();

    const service = createService({ onError, onResponseStart });

    await service.get({ url: "user/" });

    expect(onError).not.toHaveBeenCalled();
  });

  it("переводит ошибку ответа в ApiError и вызывает onError", async () => {
    const onError = jest.fn();

    responses = [
      {
        status: 401,
        data: {
          statusCode: 401,
          code: "INVALID_CREDENTIALS",
          message: "Неверный логин или пароль",
          errors: ["login"],
        },
      },
    ];

    const service = createService({ onError });

    const error = await service.get({ url: "auth/me" }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      code: "INVALID_CREDENTIALS",
      message: "Неверный логин или пароль",
      errors: ["login"],
    });
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
  });

  it("ставит флаг public на публичных методах", async () => {
    const service = createService();

    const getSpy = jest.spyOn(service, "get").mockResolvedValue(undefined);
    const postSpy = jest.spyOn(service, "post").mockResolvedValue(undefined);

    await service.publicGet({
      url: "check_tile_token",
      config: { params: { tile_token: "secret" } },
    });
    await service.publicPost({ url: "token", body: { login: "ivan" } });

    expect(getSpy).toHaveBeenCalledWith({
      url: "check_tile_token",
      config: { params: { tile_token: "secret" }, public: true },
    });
    expect(postSpy).toHaveBeenCalledWith({
      url: "token",
      body: { login: "ivan" },
      config: { public: true },
    });
  });
});

describe("toApiError", () => {
  it("возвращает ApiError без изменений", () => {
    const error = new ApiError(400, "BAD_REQUEST", "Bad request");

    expect(toApiError(error)).toBe(error);
  });

  it("переводит сетевую ошибку без ответа в NETWORK_ERROR", () => {
    const error = new AxiosError("connect ECONNREFUSED", "ERR_NETWORK", {
      headers: {},
    } as InternalAxiosRequestConfig);

    expect(toApiError(error)).toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Network request failed",
    });
  });

  it("переводит ошибку ответа с полем payload в ApiError", () => {
    const error = new AxiosError(
      "Request failed with status code 422",
      "ERR_BAD_REQUEST",
      { headers: {} } as InternalAxiosRequestConfig,
      null,
      {
        status: 422,
        statusText: "Unprocessable Entity",
        data: {
          statusCode: 422,
          code: "VALIDATION_ERROR",
          message: "Проверьте поля",
          errors: ["email"],
        },
      } as AxiosResponse,
    );

    expect(toApiError(error)).toMatchObject({
      status: 422,
      code: "VALIDATION_ERROR",
      message: "Проверьте поля",
      errors: ["email"],
    });
  });

  it("берёт message из data, если ответ не по формату API", () => {
    const error = new AxiosError(
      "Request failed with status code 500",
      "ERR_BAD_RESPONSE",
      { headers: {} } as InternalAxiosRequestConfig,
      null,
      {
        status: 500,
        statusText: "Internal Server Error",
        data: { message: "Сервер недоступен" },
      } as AxiosResponse,
    );

    expect(toApiError(error)).toMatchObject({
      status: 500,
      code: "UNKNOWN_ERROR",
      message: "Сервер недоступен",
    });
  });

  it("использует statusText, если в ответе нет message", () => {
    const error = new AxiosError(
      "Request failed with status code 500",
      "ERR_BAD_RESPONSE",
      { headers: {} } as InternalAxiosRequestConfig,
      null,
      {
        status: 500,
        statusText: "Internal Server Error",
        data: "oops",
      } as AxiosResponse,
    );

    expect(toApiError(error).message).toBe("Internal Server Error");
  });

  it("переводит неизвестную ошибку в UNKNOWN_ERROR со статусом 0", () => {
    expect(toApiError(new Error("boom"))).toMatchObject({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: "boom",
    });
    expect(toApiError("oops")).toMatchObject({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: "Unknown error",
    });
  });
});
