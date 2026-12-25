"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

import { ApiError } from "@/apis/client";
import { createEstimate } from "@/apis/estimate";
import { uploadImages } from "@/apis/images";
import { estimateRequestFields } from "@/components/quote/estimateRequest";
import type { QuoteDraft } from "@/components/quote/QuoteProvider";

import { authSessionQuery } from "./useAuthSession";

export function useCreateEstimate() {
  const queryClient = useQueryClient();
  const uploaded = useRef<{ file: File; userId: number; imageKey: string } | null>(null);

  return useMutation({
    retry: false,
    mutationFn: async (draft: QuoteDraft) => {
      const fields = estimateRequestFields(draft);
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      const { accessToken, user } = auth;
      const image = draft.image!;
      if (image.type === "design") {
        return {
          result: await createEstimate(accessToken, { ...fields, designId: image.designId }),
          userId: user.userId,
        };
      }

      let imageKey =
        uploaded.current?.file === image.file && uploaded.current.userId === user.userId
          ? uploaded.current.imageKey
          : undefined;
      if (!imageKey) {
        [imageKey] = await uploadImages({ accessToken, purpose: "ESTIMATE", files: [image.file] });
        if (!imageKey) throw new Error("사진을 올리지 못했어요.");
        uploaded.current = { file: image.file, userId: user.userId, imageKey };
      }
      const result = await createEstimate(accessToken, { ...fields, imageKey });
      uploaded.current = null;
      return { result, userId: user.userId };
    },
    onSuccess: async ({ userId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["customer-estimates", userId] }),
        queryClient.invalidateQueries({ queryKey: ["estimate-candidate-shops", userId] }),
      ]);
    },
  });
}
