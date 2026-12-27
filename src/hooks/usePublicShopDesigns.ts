"use client";

import { useQuery } from "@tanstack/react-query";

import { getPublicShopDesigns } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";

export function usePublicShopDesigns(shopId: number) {
  const session = useAuthSession();
  const auth = session.isError ? undefined : session.data;

  return useQuery({
    queryKey: ["public-shop-designs", auth?.user.userId, shopId],
    enabled: Number.isInteger(shopId) && shopId > 0 && !session.isPending,
    queryFn: () => getPublicShopDesigns(shopId, auth?.accessToken),
    retry: false,
  });
}
