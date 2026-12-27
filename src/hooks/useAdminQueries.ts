"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminEstimates, adminReservations } from "@/apis/admin";
import { ApiError } from "@/apis/client";
import {
  deposits,
  estimateDetails,
  estimates,
  events,
  magazines,
  pendingReviews,
  portfolioImages,
  refunds,
  reservations,
  reviewedDesigns,
} from "@/mocks/admin/management";
import type { AdminDesigns, AdminReviewPage } from "@/types/adminApi";
import type { AdminPage } from "@/types/adminApi";

import { clearAdminSession, useAdminSession } from "./useAdminSession";

async function authorized<T>(token: string, request: (token: string) => Promise<T>) {
  try {
    return await request(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) clearAdminSession(token);
    throw error;
  }
}
// TODO(mock): 서버에 데이터가 생기면 삭제
const mockEnabled = process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true";
function mockDetail(key: readonly unknown[]) {
  const id = Number(key[1]);
  if (key[0] === "estimate") return estimateDetails.find((item) => item.estimateId === id);
  if (key[0] === "reservation") return reservations.find((item) => item.reservationId === id);
  if (key[0] === "review") return reviewedDesigns.find((item) => item.designId === id);
}
function mockList(key: readonly unknown[], data: unknown): unknown {
  if (key[0] === "deposits" && Array.isArray(data) && data.length === 0) return deposits;
  if (key[0] === "refunds" && Array.isArray(data) && data.length === 0) return refunds;
  if (
    key[0] === "events" &&
    (data as { totalCount: number }).totalCount === 0 &&
    (data as { events: unknown[] }).events.length === 0
  )
    return { totalCount: events.length, events };
  if (
    key[0] === "magazines" &&
    (data as { totalCount: number }).totalCount === 0 &&
    (data as { magazines: unknown[] }).magazines.length === 0
  )
    return { totalCount: magazines.length, magazines };
  if (
    key[0] === "designs" &&
    (data as AdminDesigns).totalCount === 0 &&
    (data as AdminDesigns).designs.length === 0
  )
    return { totalCount: portfolioImages.length, designs: portfolioImages };
  return data;
}
async function mockPage<T, P extends AdminPage<T>>(
  key: readonly unknown[],
  page: P,
  token: string,
): Promise<P> {
  if (page.items.length || page.hasNext) return page;
  if (key[0] === "reviews") {
    const review = page as unknown as AdminReviewPage;
    if (review.pendingCount || review.reviewedCount) return page;
    const items = key[1] === "done" ? reviewedDesigns : pendingReviews;
    return {
      ...page,
      items,
      size: items.length,
      pendingCount: pendingReviews.length,
      reviewedCount: reviewedDesigns.length,
    } as unknown as P;
  }
  if (key[0] === "estimates") {
    const all = await adminEstimates(token, "ALL");
    if (all.items.length || all.hasNext) return page;
    const items = estimates.filter((item) =>
      key[1] === "ENDED" ? ["DECLINED", "EXPIRED"].includes(item.status) : item.status === key[1],
    );
    return { ...page, items, size: items.length } as unknown as P;
  }
  if (key[0] === "reservations") {
    const all = await adminReservations(token, "");
    if (all.items.length || all.hasNext) return page;
    const items = reservations.filter((item) =>
      key[1] === "WAITING"
        ? ["DEPOSIT_PENDING", "DEPOSIT_CONFIRMED"].includes(item.status)
        : key[1] === "ENDED"
          ? item.status === "COMPLETED"
          : item.status === key[1],
    );
    return { ...page, items, size: items.length } as unknown as P;
  }
  return page;
}

export function useAdminQuery<T>(
  key: readonly unknown[],
  request: (token: string) => Promise<T>,
  enabled = true,
) {
  const session = useAdminSession();
  return useQuery({
    queryKey: ["admin", session?.id, ...key],
    enabled: Boolean(session) && enabled,
    retry: false,
    queryFn: () =>
      authorized(session!.accessToken, async (token) => {
        // TODO(mock): 서버에 데이터가 생기면 삭제
        if (["estimate", "reservation", "review"].includes(String(key[0])) && Number(key[1]) < 0) {
          const item = mockEnabled && mockDetail(key);
          if (!item) throw new ApiError("NOT_FOUND", "내역을 찾을 수 없어요.", 404);
          return item as T;
        }
        const data = await request(token);
        return mockEnabled ? (mockList(key, data) as T) : data;
      }),
  });
}
export function useAdminPages<T, P extends AdminPage<T>>(
  key: readonly unknown[],
  request: (token: string, cursor?: number) => Promise<P>,
  enabled = true,
) {
  const session = useAdminSession();
  return useInfiniteQuery({
    queryKey: ["admin", session?.id, ...key],
    enabled: Boolean(session) && enabled,
    retry: false,
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      authorized(session!.accessToken, async (token) => {
        const page = await request(token, pageParam);
        // TODO(mock): 서버에 데이터가 생기면 삭제
        return mockEnabled && pageParam === undefined ? mockPage(key, page, token) : page;
      }),
    getNextPageParam: (page) => (page.hasNext ? (page.nextCursor ?? undefined) : undefined),
  });
}
export function useAdminAction<T>(request: (token: string, value: T) => Promise<unknown>) {
  const session = useAdminSession();
  const client = useQueryClient();
  return useMutation({
    retry: false,
    gcTime: 0,
    mutationFn: (value: T) => {
      if (!session) throw new ApiError("ADMIN_AUTH_REQUIRED", "관리자 로그인이 필요해요.", 401);
      return authorized(session.accessToken, (token) => request(token, value));
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", session?.id] }),
  });
}
