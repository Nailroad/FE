"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getMagazine, getMagazines } from "@/apis/magazine";

export function useMagazines(size: number) {
  return useInfiniteQuery({
    queryKey: ["magazines", "list", size],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getMagazines({ size, cursor: pageParam }),
    getNextPageParam: ({ hasNext, nextCursor }) =>
      hasNext ? (nextCursor ?? undefined) : undefined,
  });
}

export function useMagazine(magazineId: number) {
  return useQuery({
    queryKey: ["magazines", "detail", magazineId],
    queryFn: () => getMagazine(magazineId),
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  });
}
