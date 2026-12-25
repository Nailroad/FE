"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteMyAccount, logout } from "@/apis/auth";
import { ApiError } from "@/apis/client";
import { MOCK_OWNER_APPLICATION_COOKIE } from "@/mocks/my/owner";
import { takeMyLoginReturn } from "@/utils/myLoginReturn";
import { releaseFcmToken, restoreFcmToken } from "@/utils/pushToken";

import { authSessionQuery } from "./useAuthSession";

export function useAccountActions() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (action: "logout" | "deleteAccount") => {
      const session = await queryClient.fetchQuery(authSessionQuery);
      if (!session) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);

      if (action === "logout") {
        await releaseFcmToken(session.accessToken);
        try {
          await logout();
        } catch (error) {
          await restoreFcmToken(session.accessToken);
          throw error;
        }
      } else {
        await deleteMyAccount(session.accessToken);
        await releaseFcmToken(session.accessToken);
      }
    },
    onSuccess: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      queryClient.setQueryData(authSessionQuery.queryKey, null);
      takeMyLoginReturn();
      // 임시 입점 신청 상태 초기화
      document.cookie = `${MOCK_OWNER_APPLICATION_COOKIE}=; Path=/my; Max-Age=0; SameSite=Lax`;
    },
  });
}
