"use client";

import {
  type InfiniteData,
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { ApiError } from "@/apis/client";
import { setDesignLike } from "@/apis/design";
import { authSessionQuery, useAuthSession } from "@/hooks/useAuthSession";
import type {
  DesignDetailResponse,
  DesignListItem,
  DesignListResponse,
  DesignRecommendationResponse,
} from "@/types/design";
import type { DesignLikeItem, LikePage } from "@/types/likes";

type LikeVariables = { designId: number; liked: boolean };

export function useDesignLike() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const mutationKey = ["design-like", session.data?.user.userId];
  const pending = useIsMutating({ mutationKey }) > 0;

  const mutation = useMutation({
    mutationKey,
    mutationFn: async ({ designId, liked }: LikeVariables) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth || auth.user.userId !== session.data?.user.userId)
        throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      await setDesignLike(auth.accessToken, designId, liked);
      return { userId: auth.user.userId, designId, liked };
    },
    onSuccess: async ({ userId, designId, liked }) => {
      const listKey = ["designs", userId];
      const detailKey = ["design", designId, userId];
      const shopDesignsKey = ["public-shop-designs", userId];
      const favoritesKey = ["design-likes", userId];
      const recommendationsKey = ["design-recommendations", userId];
      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: detailKey }),
        queryClient.cancelQueries({ queryKey: shopDesignsKey }),
        queryClient.cancelQueries({ queryKey: favoritesKey }),
        queryClient.cancelQueries({ queryKey: recommendationsKey }),
      ]);
      queryClient.setQueriesData<InfiniteData<DesignListResponse>>(
        { queryKey: listKey },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                item.designId === designId ? { ...item, isLiked: liked } : item,
              ),
            })),
          },
      );
      queryClient.setQueriesData<InfiniteData<DesignRecommendationResponse>>(
        { queryKey: recommendationsKey },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                item.designId === designId ? { ...item, isLiked: liked } : item,
              ),
            })),
          },
      );
      queryClient.setQueriesData<DesignListItem[]>({ queryKey: shopDesignsKey }, (data) =>
        data?.map((item) => (item.designId === designId ? { ...item, isLiked: liked } : item)),
      );
      queryClient.setQueryData<DesignDetailResponse>(
        detailKey,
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
      if (!liked) {
        queryClient.setQueryData<InfiniteData<LikePage<DesignLikeItem>>>(favoritesKey, (data) => {
          if (!data) return data;
          const removed = data.pages.some((page) =>
            page.items.some((item) => item.designId === designId),
          );
          if (!removed) return data;
          return {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.designId !== designId),
              totalCount: Math.max(0, page.totalCount - 1),
            })),
          };
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKey }),
        queryClient.invalidateQueries({ queryKey: detailKey }),
        queryClient.invalidateQueries({ queryKey: shopDesignsKey }),
        queryClient.invalidateQueries({ queryKey: favoritesKey }),
        queryClient.invalidateQueries({ queryKey: recommendationsKey }),
      ]);
    },
  });

  function changeLike(designId: number, liked: boolean, onSuccess?: () => void) {
    if (designId <= 0 || session.isPending || queryClient.isMutating({ mutationKey })) return;
    if (!session.data) {
      router.push("/login");
      return;
    }
    mutation.mutate({ designId, liked }, { onSuccess });
  }

  return { changeLike, pending, error: mutation.error };
}
