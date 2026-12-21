"use client";

import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { setShopLike } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";
import type { ShopDetailResponse, ShopListResponse } from "@/types/shop";

type LikeVariables = { shopId: number; liked: boolean };

/**
 * 샵 찜 추가 / 해제
 * - 누르자마자 목록 · 상세 화면에 반영하고, 실패하면 되돌림
 * - 비로그인이면 로그인 화면으로
 */
export function useShopLike() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;

  const applyLike = ({ shopId, liked }: LikeVariables) => {
    queryClient.setQueriesData<InfiniteData<ShopListResponse>>({ queryKey: ["shops"] }, (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: page.items.map((shop) =>
            shop.shopId === shopId ? { ...shop, isLiked: liked } : shop,
          ),
        })),
      },
    );
    queryClient.setQueriesData<ShopDetailResponse>(
      { queryKey: ["shop", shopId] },
      (data) => data && { ...data, isLiked: liked },
    );
  };

  const mutation = useMutation({
    mutationFn: ({ shopId, liked }: LikeVariables) => setShopLike(accessToken!, shopId, liked),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["shops"] });
      await queryClient.cancelQueries({ queryKey: ["shop", variables.shopId] });
      applyLike(variables);
    },
    onError: (_error, { shopId, liked }) => applyLike({ shopId, liked: !liked }),
  });

  return (shopId: number, liked: boolean) => {
    if (session.isPending) return;
    if (!accessToken) {
      router.push("/login");
      return;
    }
    mutation.mutate({ shopId, liked });
  };
}
