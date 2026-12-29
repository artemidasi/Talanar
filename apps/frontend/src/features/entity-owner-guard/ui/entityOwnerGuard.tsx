import type * as React from "react";

import { useAuthUser } from "@/entities/auth";

/** Проверяет, что текущий пользователь создал сущность с данным ownerId. */
export const useIsEntityOwner = (ownerId: string): boolean => {
  const { user } = useAuthUser();

  return user !== null && user.id === ownerId;
};

type EntityOwnerGuardProps = {
  ownerId: string;
  children: React.ReactNode;
};

/** Показывает дочерний интерфейс только владельцу сущности. */
export const EntityOwnerGuardComponent: React.FC<EntityOwnerGuardProps> = ({
  ownerId,
  children,
}) => {
  const isOwner = useIsEntityOwner(ownerId);

  if (!isOwner) {
    return null;
  }

  return <>{children}</>;
};
