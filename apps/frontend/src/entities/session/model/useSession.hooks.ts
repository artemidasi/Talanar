import type {
  CreateSessionRequest,
  Session,
  SessionResponse,
  UpdateSessionRequest,
} from "@talanar/contracts/sessions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sessionApi } from "../api/session.api";

export const sessionKeys = {
  all: ["sessions"] as const,
  detail: (sessionId: string) =>
    [...sessionKeys.all, "detail", sessionId] as const,
  list: () => [...sessionKeys.all, "list"] as const,
  publicList: () => [...sessionKeys.all, "publicList"] as const,
};

export const useSessions = () => {
  return useQuery<Session[]>({
    queryKey: sessionKeys.list(),
    queryFn: async () => {
      const { sessions } = await sessionApi.list();
      return sessions;
    },
  });
};

export const usePublicSessions = () => {
  return useQuery<Session[]>({
    queryKey: sessionKeys.publicList(),
    queryFn: async () => {
      const { sessions } = await sessionApi.listPublic();
      return sessions;
    },
  });
};

export const useSession = (sessionId: string) => {
  return useQuery<Session>({
    queryKey: sessionKeys.detail(sessionId),
    queryFn: async () => {
      const { session } = await sessionApi.detail(sessionId);
      return session;
    },
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSessionRequest) => sessionApi.create(payload),
    onSuccess: ({ session }) => {
      queryClient.setQueryData<Session[]>(sessionKeys.list(), (current) =>
        current ? [session, ...current] : [session],
      );
      queryClient.setQueryData<SessionResponse>(
        sessionKeys.detail(session.id),
        {
          session,
        },
      );
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.publicList(),
      });
    },
  });
};

export const useUpdateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      payload,
    }: {
      sessionId: string;
      payload: UpdateSessionRequest;
    }) => sessionApi.update(sessionId, payload),
    onSuccess: ({ session }) => {
      queryClient.setQueryData<Session[]>(sessionKeys.list(), (current) =>
        current
          ? current.map((item) => (item.id === session.id ? session : item))
          : [session],
      );
      queryClient.setQueryData<SessionResponse>(
        sessionKeys.detail(session.id),
        {
          session,
        },
      );
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.publicList(),
      });
    },
  });
};
