"use client";

import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { ApiError } from "@/apis/client";
import { setShopLike } from "@/apis/shop";
import { authSessionQuery, useAuthSession } from "@/hooks/useAuthSession";
import type { LikePage, ShopLikeItem } from "@/types/likes";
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
  const auth = session.data;
  const accessToken = auth?.accessToken;
  const mutationKey = ["shop-like", auth?.user.userId];

  const applyLike = ({ shopId, liked }: LikeVariables) => {
    queryClient.setQueriesData<InfiniteData<ShopListResponse>>(
      { queryKey: ["shops", auth?.user.userId] },
      (data) =>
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
      { queryKey: ["shop", shopId, auth?.user.userId] },
      (data) =>
        data && {
          ...data,
          isLiked: liked,
          likeCount:
            data.isLiked === liked
              ? data.likeCount
              : Math.max(0, data.likeCount + (liked ? 1 : -1)),
        },
    );
  };

  const mutation = useMutation({
    mutationKey,
    mutationFn: async ({ shopId, liked }: LikeVariables) => {
      const current = await queryClient.fetchQuery(authSessionQuery);
      if (!current || current.user.userId !== auth?.user.userId)
        throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      await setShopLike(current.accessToken, shopId, liked);
      return { userId: current.user.userId, shopId, liked };
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["shops"] });
      await queryClient.cancelQueries({ queryKey: ["shop", variables.shopId] });
      applyLike(variables);
    },
    onError: (_error, { shopId, liked }) => applyLike({ shopId, liked: !liked }),
    onSuccess: async ({ userId, shopId, liked }) => {
      const favoritesKey = ["shop-likes", userId];
      await queryClient.cancelQueries({ queryKey: favoritesKey });
      if (!liked) {
        queryClient.setQueryData<InfiniteData<LikePage<ShopLikeItem>>>(favoritesKey, (data) => {
          if (!data) return data;
          const removed = data.pages.some((page) =>
            page.items.some((item) => item.shopId === shopId),
          );
          if (!removed) return data;
          return {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.shopId !== shopId),
              totalCount: Math.max(0, page.totalCount - 1),
            })),
          };
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: favoritesKey }),
        queryClient.invalidateQueries({ queryKey: ["shops"] }),
        queryClient.invalidateQueries({ queryKey: ["shop"] }),
      ]);
    },
  });

  return (shopId: number, liked: boolean, onError?: (error: Error) => void) => {
    if (session.isPending || queryClient.isMutating({ mutationKey }) || shopId <= 0) return;
    if (!accessToken) {
      router.push("/login");
      return;
    }
    mutation.mutate({ shopId, liked }, { onError });
  };
}
