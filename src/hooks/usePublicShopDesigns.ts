"use client";

import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getPublicShopDesigns } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";
import { MOCK_PREVIEW_DESIGNS } from "@/mocks/shop/designs";
import { MOCK_PREVIEW_SHOP_DETAILS } from "@/mocks/shop/preview";

export function usePublicShopDesigns(shopId: number) {
  const session = useAuthSession();
  const auth = session.isError ? undefined : session.data;

  return useQuery({
    queryKey: ["public-shop-designs", auth?.user.userId, shopId],
    enabled: Number.isInteger(shopId) && shopId !== 0 && !session.isPending,
    queryFn: () => {
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (shopId < 0) {
        if (
          auth &&
          process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" &&
          MOCK_PREVIEW_SHOP_DETAILS.some((shop) => shop.shopId === shopId)
        )
          return MOCK_PREVIEW_DESIGNS.filter((design) => design.shopId === shopId);
        throw new ApiError("SHOP_NOT_FOUND", "샵을 찾을 수 없어요.", 404);
      }
      return getPublicShopDesigns(shopId, auth?.accessToken);
    },
    retry: false,
  });
}
