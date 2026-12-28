/** Минимальный интерфейс хранилища, который использует `StorageService`. */
export type StorageDriver = Pick<Storage, "getItem" | "removeItem" | "setItem">;
