"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { type QuoteDraft, useQuote } from "@/components/quote/QuoteProvider";

const designDone = (d: QuoteDraft) =>
  !!d.image &&
  d.extension !== undefined &&
  d.removal !== undefined &&
  (d.removal === "none" || !!d.removalItems?.length);

const targetDone = (d: QuoteDraft) =>
  designDone(d) &&
  (d.requestType === "multi" ? !!d.region && !!d.radiusKm : d.requestType === "direct" && !!d.shopId);

const scheduleDone = (d: QuoteDraft) =>
  targetDone(d) &&
  !!d.schedules?.length &&
  d.schedules.every((s) => s.time === "any" || (s.time === "custom" && !!s.hours?.length));

/** 화면별 진입 조건. 목록에 없는 주소는 통과 */
function canEnter(pathname: string, d: QuoteDraft, submitted: boolean) {
  switch (pathname) {
    case "/quote/type":
      return designDone(d);
    case "/quote/type/multi/region":
      return designDone(d) && d.requestType === "multi";
    case "/quote/type/multi/map":
      return designDone(d) && d.requestType === "multi" && !!d.region && !!d.radiusKm;
    case "/quote/type/direct/shop":
      return designDone(d) && d.requestType === "direct";
    case "/quote/schedule":
      return targetDone(d);
    case "/quote/confirm":
      return scheduleDone(d);
    case "/quote/complete":
      return submitted;
    default:
      return true;
  }
}

/**
 * 견적 중간 단계 진입 막기 (quote/layout.tsx)
 * - 새로고침 / 주소 직접 입력이면 입력값이 비어 있어서 조건 불통과 → /quote로
 * - 사진(File)은 새로고침하면 사라져서 저장 불가 → 첫 화면 다음부터 전부 검사
 * - 완료 화면은 요청을 보낸 경우만, 아니면 홈으로
 */
export default function QuoteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { draft, submitted } = useQuote();
  const allowed = canEnter(pathname, draft, submitted);

  useEffect(() => {
    if (!allowed) router.replace(pathname === "/quote/complete" ? "/home" : "/quote");
  }, [allowed, pathname, router]);

  return allowed ? children : null;
}
