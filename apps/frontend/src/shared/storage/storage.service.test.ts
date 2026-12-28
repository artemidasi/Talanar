import { beforeEach, describe, expect, it } from "@jest/globals";

import { StorageService } from "./storage.service";
import type { StorageDriver } from "./storage.types";

const createMemoryDriver = () => {
  const data = new Map<string, string>();

  const driver: StorageDriver = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };

  return { data, driver };
};

describe("StorageService", () => {
  let data: Map<string, string>;
  let service: StorageService;

  beforeEach(() => {
    const memory = createMemoryDriver();

    data = memory.data;
    service = new StorageService(memory.driver);
  });

  it("пишет и читает строку", () => {
    expect(service.writeString("key", "value")).toBe(true);
    expect(service.readString("key")).toBe("value");
    expect(data.get("key")).toBe("value");
  });

  it("возвращает null, если ключа нет", () => {
    expect(service.readString("missing")).toBeNull();
  });

  it("пишет и читает JSON", () => {
    const value = { id: 1, tags: ["a", "b"] };

    expect(service.writeJson("key", value)).toBe(true);
    expect(service.readJson("key", null)).toEqual(value);
    expect(data.get("key")).toBe(JSON.stringify(value));
  });

  it("возвращает fallback, если ключа нет", () => {
    expect(service.readJson("missing", { empty: true })).toEqual({
      empty: true,
    });
  });

  it("возвращает fallback при битом JSON", () => {
    data.set("key", "{broken");

    expect(service.readJson("key", "fallback")).toBe("fallback");
  });

  it("возвращает false, если JSON не сериализуется", () => {
    const value: Record<string, unknown> = {};

    value.self = value;

    expect(service.writeJson("key", value)).toBe(false);
    expect(data.has("key")).toBe(false);
  });

  it("удаляет ключ", () => {
    service.writeString("key", "value");

    expect(service.remove("key")).toBe(true);
    expect(service.readString("key")).toBeNull();
  });

  it("не пробрасывает ошибки хранилища", () => {
    const failingDriver: StorageDriver = {
      getItem: () => {
        throw new Error("getItem failed");
      },
      setItem: () => {
        throw new Error("setItem failed");
      },
      removeItem: () => {
        throw new Error("removeItem failed");
      },
    };
    const failingService = new StorageService(failingDriver);

    expect(failingService.readString("key")).toBeNull();
    expect(failingService.readJson("key", "fallback")).toBe("fallback");
    expect(failingService.writeString("key", "value")).toBe(false);
    expect(failingService.writeJson("key", { ok: true })).toBe(false);
    expect(failingService.remove("key")).toBe(false);
  });

  it("работает с window.localStorage по умолчанию", () => {
    const defaultService = new StorageService();

    expect(defaultService.writeString("talanar.test", "value")).toBe(true);
    expect(defaultService.readString("talanar.test")).toBe("value");
    expect(defaultService.remove("talanar.test")).toBe(true);
    expect(defaultService.readString("talanar.test")).toBeNull();
  });
});
