"use client";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { savePreferredTags } from "@/apis/auth";
import { ApiError } from "@/apis/client";
import { getDesignRecommendations } from "@/apis/design";
import { authSessionQuery, useAuthSession } from "@/hooks/useAuthSession";

export function useDesignRecommendations() {
  const session = useAuthSession();
  const auth = session.data;
  const query = useInfiniteQuery({
    queryKey: ["design-recommendations", auth?.user.userId],
    enabled: Boolean(auth?.user.onboardingComplete) && !session.isError,
    queryFn: ({ pageParam }) => getDesignRecommendations(auth!.accessToken, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => (page.hasNext ? (page.nextCursor ?? undefined) : undefined),
    retry: false,
  });
  return { session, query };
}

export function useSavePreferredTags() {
  const session = useAuthSession();
  const client = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: async (tagNames: string[]) => {
      const auth = await client.fetchQuery(authSessionQuery);
      if (
        !auth ||
        auth.user.userId !== session.data?.user.userId ||
        !auth.user.onboardingComplete ||
        auth.user.accountType !== "CUSTOMER"
      )
        throw new ApiError("AUTH_REQUIRED", "로그인을 다시 해 주세요.", 401);
      await savePreferredTags(auth.accessToken, { tagNames });
      return auth.user.userId;
    },
    onSuccess: (userId) =>
      client.invalidateQueries({ queryKey: ["design-recommendations", userId] }),
  });
}
