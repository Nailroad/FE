"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { reissueSession } from "@/apis/auth";

export const authSessionQuery = queryOptions({
  queryKey: ["auth-session"],
  queryFn: reissueSession,
  retry: false,
  staleTime: (query) => {
    const session = query.state.data;
    return session ? Math.max(0, (session.expiresInSeconds - 15) * 1000) : 60_000;
  },
  refetchOnWindowFocus: false,
});

export function useAuthSession(enabled = true) {
  return useQuery({ ...authSessionQuery, enabled });
}
