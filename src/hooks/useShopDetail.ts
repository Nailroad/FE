import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getShop } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";

/** 샵 상세 조회 (로그인 확인이 끝난 뒤 요청 → 로그인이면 찜 여부 반영) */
export function useShopDetail(shopId: number) {
  const session = useAuthSession();
  const accessToken = session.isError ? undefined : session.data?.accessToken;

  return useQuery({
    queryKey: ["shop", shopId, accessToken ? session.data?.user.userId : undefined],
    queryFn: () => {
      if (shopId < 0) {
        throw new ApiError("SHOP_NOT_FOUND", "샵을 찾을 수 없어요.", 404);
      }
      return getShop(shopId, accessToken);
    },
    enabled: Number.isInteger(shopId) && shopId !== 0 && !session.isPending,
    retry: false,
  });
}
