"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { createShop, deleteOwnerShop, getOwnerShop } from "@/apis/shop";
import type { ShopRegistrationRequest } from "@/types/shop";

import { authSessionQuery, useAuthSession } from "./useAuthSession";

export function useOwnerShop() {
  const session = useAuthSession();
  const auth = session.data;
  const query = useQuery({
    queryKey: ["owner-shop", auth?.user.userId],
    enabled: Boolean(auth?.user.onboardingComplete && auth.user.accountType === "SHOP_OWNER"),
    queryFn: () => getOwnerShop(auth!.accessToken),
    staleTime: 0,
    retry: false,
  });

  return { session, query };
}

export function useDeleteOwnerShop() {
  const client = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: async (shopId: number) => {
      const auth = await client.fetchQuery(authSessionQuery);
      if (!auth || auth.user.accountType !== "SHOP_OWNER" || shopId <= 0)
        throw new ApiError("AUTH_REQUIRED", "사장님 계정으로 로그인해 주세요.", 401);
      const shop = await getOwnerShop(auth.accessToken);
      if (shop?.shopId !== shopId) throw new Error("내 샵만 삭제할 수 있어요.");
      await deleteOwnerShop(auth.accessToken, shopId);
      return { userId: auth.user.userId, shopId };
    },
    onSuccess: async ({ userId, shopId }) => {
      await client.cancelQueries({ queryKey: ["owner-shop", userId] });
      client.setQueryData(["owner-shop", userId], null);
      client.removeQueries({ queryKey: ["owner-shop-detail", userId, shopId] });
      client.removeQueries({ queryKey: ["owner-shop-designs", userId, shopId] });
      await Promise.all([
        client.invalidateQueries({ queryKey: ["owner-shop", userId] }),
        client.invalidateQueries({ queryKey: ["shops"] }),
        client.invalidateQueries({ queryKey: ["shop", shopId] }),
        client.invalidateQueries({ queryKey: ["public-shop-designs"] }),
        client.invalidateQueries({ queryKey: ["owner-estimates", shopId] }),
        client.invalidateQueries({ queryKey: ["designs"] }),
      ]);
    },
  });
}

export function useCreateOwnerShop() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (body: ShopRegistrationRequest) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      if (!auth.user.onboardingComplete || auth.user.accountType !== "SHOP_OWNER") {
        throw new Error("사장님 계정으로 신청해 주세요.");
      }

      const existingShop = await getOwnerShop(auth.accessToken);
      if (existingShop) {
        queryClient.setQueryData(["owner-shop", auth.user.userId], existingShop);
        throw new Error("이미 신청한 샵이 있어요.");
      }

      const result = await createShop(auth.accessToken, body);
      return { result, userId: auth.user.userId };
    },
    onSuccess: ({ userId }) => queryClient.invalidateQueries({ queryKey: ["owner-shop", userId] }),
  });
}
