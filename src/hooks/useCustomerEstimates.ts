"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getEstimate, getEstimates } from "@/apis/estimate";
import type { EstimateFilter } from "@/types/estimate";

import { useAuthSession } from "./useAuthSession";

export function useCustomerEstimates(status: EstimateFilter) {
  const session = useAuthSession();
  const auth = session.data;
  const query = useInfiniteQuery({
    queryKey: ["customer-estimates", auth?.user.userId, "list", status],
    enabled: Boolean(auth),
    staleTime: 0,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getEstimates(auth!.accessToken, status, pageParam),
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
  });
  return { session, query };
}

export function useCustomerEstimate(estimateId: number) {
  const session = useAuthSession();
  const auth = session.data;
  const query = useQuery({
    queryKey: ["customer-estimates", auth?.user.userId, "detail", estimateId],
    enabled: Boolean(auth),
    staleTime: 0,
    queryFn: () => getEstimate(auth!.accessToken, estimateId),
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  });
  return { session, query };
}
