import { useQuery } from "@tanstack/react-query";

import { getShop } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";

/** 샵 상세 조회 (로그인 확인이 끝난 뒤 요청 → 로그인이면 찜 여부 반영) */
export function useShopDetail(shopId: number) {
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;

  return useQuery({
    queryKey: ["shop", shopId, session.data?.user.userId],
    queryFn: () => getShop(shopId, accessToken),
    enabled: Number.isInteger(shopId) && shopId > 0 && !session.isPending,
    retry: false,
  });
}
