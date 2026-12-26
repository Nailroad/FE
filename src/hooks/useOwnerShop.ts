"use client";

import { useQuery } from "@tanstack/react-query";

import { getOwnerShop } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";

/**
 * 내 샵 조회 (사장님) - shopId · 심사 상태 · 등록 진행 단계
 * - 화면을 떠나면 바로 버림 → 등록 · 수정 화면은 들어올 때마다 최신 값으로 시작
 */
export function useOwnerShop() {
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;

  return useQuery({
    queryKey: ["owner-shop", !!accessToken],
    queryFn: () => getOwnerShop(accessToken!),
    enabled: !!accessToken,
    retry: false,
    gcTime: 0,
  });
}
