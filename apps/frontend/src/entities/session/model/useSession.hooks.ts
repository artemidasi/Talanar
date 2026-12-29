import type {
  AddSessionPlayerRequest,
  CreateSessionRequest,
  Session,
  UpdateSessionRequest,
} from "@talanar/contracts/sessions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import { sessionApi } from "../api/session.api";

export const sessionKeys = {
  all: ["sessions"] as const,
  detail: (sessionId: string) =>
    [...sessionKeys.all, "detail", sessionId] as const,
  list: () => [...sessionKeys.all, "list"] as const,
  publicDetail: (sessionId: string) =>
    [...sessionKeys.all, "publicDetail", sessionId] as const,
  publicList: () => [...sessionKeys.all, "publicList"] as const,
};

const applySessionToCaches = (
  queryClient: QueryClient,
  session: Session,
): void => {
  queryClient.setQueryData<Session[]>(sessionKeys.list(), (current) =>
    current
      ? current.map((item) => (item.id === session.id ? session : item))
      : [session],
  );
  queryClient.setQueryData<Session[]>(sessionKeys.publicList(), (current) =>
    current
      ? current.map((item) => (item.id === session.id ? session : item))
      : current,
  );
  queryClient.setQueryData<Session>(sessionKeys.detail(session.id), session);
  queryClient.setQueryData<Session>(
    sessionKeys.publicDetail(session.id),
    session,
  );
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
    enabled: sessionId.length > 0,
  });
};

export const usePublicSession = (sessionId: string) => {
  return useQuery<Session>({
    queryKey: sessionKeys.publicDetail(sessionId),
    queryFn: async () => {
      const { session } = await sessionApi.publicDetail(sessionId);
      return session;
    },
    enabled: sessionId.length > 0,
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
      queryClient.setQueryData<Session>(
        sessionKeys.detail(session.id),
        session,
      );
      queryClient.setQueryData<Session>(
        sessionKeys.publicDetail(session.id),
        session,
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
      applySessionToCaches(queryClient, session);
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.publicList(),
      });
    },
  });
};

export const useDeleteSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => sessionApi.remove(sessionId),
    onSuccess: (_data, sessionId) => {
      queryClient.setQueryData<Session[]>(sessionKeys.list(), (current) =>
        current ? current.filter((item) => item.id !== sessionId) : current,
      );
      queryClient.setQueryData<Session[]>(
        sessionKeys.publicList(),
        (current) =>
          current ? current.filter((item) => item.id !== sessionId) : current,
      );
      queryClient.removeQueries({ queryKey: sessionKeys.detail(sessionId) });
      queryClient.removeQueries({
        queryKey: sessionKeys.publicDetail(sessionId),
      });
    },
  });
};

export const useAddSessionPlayer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      payload,
    }: {
      sessionId: string;
      payload: AddSessionPlayerRequest;
    }) => sessionApi.addPlayer(sessionId, payload),
    onSuccess: ({ session }) => {
      applySessionToCaches(queryClient, session);
      void queryClient.invalidateQueries({
        queryKey: sessionKeys.publicList(),
      });
    },
  });
};
