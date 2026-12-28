import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/shared/api";

const MAX_QUERY_RETRIES = 2;
const QUERY_STALE_TIME_MS = 30_000;
const QUERY_GC_TIME_MS = 5 * 60_000;

const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (error instanceof ApiError) {
    const isClientError =
      error.status >= 400 &&
      error.status < 500 &&
      error.status !== 408 &&
      error.status !== 429;

    if (isClientError) {
      return false;
    }
  }

  return failureCount < MAX_QUERY_RETRIES;
};

export const createQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        gcTime: QUERY_GC_TIME_MS,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
};

export const queryClient = createQueryClient();
