import type * as React from "react";

import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";

import type { AuthUser } from "@/entities/auth";
import { authKeys } from "@/entities/auth";

import { createQueryClient } from "@/shared/query";
import { NotificationsProvider } from "@/shared/ui";

type RenderWithQueryOptions = {
  user?: AuthUser | null;
};

/** Рендерит компонент с QueryClient, уведомлениями и текущим пользователем. */
export const renderWithQuery = (
  ui: React.ReactElement,
  { user = null }: RenderWithQueryOptions = {},
): RenderResult => {
  const queryClient = createQueryClient();

  queryClient.setQueryData(authKeys.me(), user);

  return render(
    <QueryClientProvider client={queryClient}>
      <NotificationsProvider>{ui}</NotificationsProvider>
    </QueryClientProvider>,
  );
};
