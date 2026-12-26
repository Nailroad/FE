"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { createShop, getOwnerShop } from "@/apis/shop";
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
