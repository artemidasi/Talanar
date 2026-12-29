export type OwnedResourceErrorFactory = () => Error;

/**
 * Проверяет, что сущность принадлежит пользователю.
 *
 * Чужая сущность неотличима от отсутствующей: оба случая дают одну ошибку
 * notFound, поэтому пользователь не узнаёт о существовании чужой записи.
 */
export const requireOwnedResource = <T>(
  resource: T | null,
  getOwnerId: (resource: T) => string,
  userId: string,
  createNotFoundError: OwnedResourceErrorFactory,
): T => {
  if (resource === null || getOwnerId(resource) !== userId) {
    throw createNotFoundError();
  }

  return resource;
};
