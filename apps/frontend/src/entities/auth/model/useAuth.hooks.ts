import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from "@talanar/contracts/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/shared/api";

import { authApi } from "../api/auth.api";

export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

const fetchCurrentUser = async (): Promise<AuthUser | null> => {
  try {
    const { user } = await authApi.me();
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
};

export type AuthUserState = {
  user: AuthUser | null;
  isInitialized: boolean;
};

/** Текущий пользователь по сессии. Один запрос `/me` на всё приложение. */
export const useAuthUser = (): AuthUserState => {
  const query = useQuery<AuthUser | null>({
    queryKey: authKeys.me(),
    queryFn: fetchCurrentUser,
  });

  return {
    user: query.data ?? null,
    isInitialized: query.isSuccess || query.isError,
  };
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginRequest) => authApi.login(payload),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(authKeys.me(), user);
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(authKeys.me(), user);
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me(), null);
    },
  });
};
