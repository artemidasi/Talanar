import type { StorageDriver } from "./storage.types";

/**
 * StorageService
 *
 * Единая обёртка над localStorage. Точки взаимодействия:
 * - `readString` / `writeString` — сырые строки;
 * - `readJson` / `writeJson` — значения в JSON с запасным вариантом;
 * - `remove` — удаление ключа.
 *
 * Ошибки хранилища (приватный режим, переполнение, запрет доступа) не
 * пробрасываются наружу: чтение возвращает `null` или запасное значение,
 * запись и удаление — `false`.
 */
export class StorageService {
  constructor(private readonly driver?: StorageDriver) {}

  /**
   * Возвращает хранилище: переданный драйвер или `window.localStorage`.
   * `null` — если хранилище недоступно (SSR, запрет доступа).
   */
  private getStorage(): StorageDriver | null {
    if (this.driver) {
      return this.driver;
    }

    if (typeof window === "undefined") {
      return null;
    }

    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  /**
   * Читает строку по ключу.
   *
   * @param key — ключ хранилища.
   * @returns значение или `null`, если ключа нет либо хранилище недоступно.
   */
  readString(key: string): string | null {
    try {
      return this.getStorage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Записывает строку по ключу.
   *
   * @param key — ключ хранилища.
   * @param value — значение для записи.
   * @returns `true`, если запись прошла; `false` при ошибке или недоступном хранилище.
   */
  writeString(key: string, value: string): boolean {
    try {
      const storage = this.getStorage();

      if (!storage) {
        return false;
      }

      storage.setItem(key, value);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Удаляет ключ из хранилища.
   *
   * @param key — ключ хранилища.
   * @returns `true`, если ключ удалён; `false` при ошибке или недоступном хранилище.
   */
  remove(key: string): boolean {
    try {
      const storage = this.getStorage();

      if (!storage) {
        return false;
      }

      storage.removeItem(key);

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Читает значение по ключу и разбирает его как JSON.
   *
   * @param key — ключ хранилища.
   * @param fallback — значение, если ключа нет или JSON не разобрался.
   * @returns разобранное значение или `fallback`.
   */
  readJson<T>(key: string, fallback: T): T {
    const raw = this.readString(key);

    if (raw === null) {
      return fallback;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  /**
   * Сериализует значение в JSON и записывает его по ключу.
   *
   * @param key — ключ хранилища.
   * @param value — значение для записи.
   * @returns `true`, если запись прошла; `false` при ошибке сериализации или записи.
   */
  writeJson(key: string, value: unknown): boolean {
    try {
      return this.writeString(key, JSON.stringify(value));
    } catch {
      return false;
    }
  }
}
