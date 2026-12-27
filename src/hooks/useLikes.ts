"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getDesignLikes, getShopLikes } from "@/apis/likes";
import { useAuthSession } from "@/hooks/useAuthSession";

export function useDesignLikes(enabled = true) {
  const session = useAuthSession();
  const auth = session.data;
  return useInfiniteQuery({
    queryKey: ["design-likes", auth?.user.userId],
    enabled: enabled && Boolean(auth),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getDesignLikes(auth!.accessToken, pageParam),
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
  });
}

export function useShopLikes() {
  const session = useAuthSession();
  const auth = session.data;
  return useInfiniteQuery({
    queryKey: ["shop-likes", auth?.user.userId],
    enabled: Boolean(auth),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getShopLikes(auth!.accessToken, pageParam),
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
  });
}
