"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { type QuoteDraft, useQuote } from "@/components/quote/QuoteProvider";
import { useAuthSession } from "@/hooks/useAuthSession";
import { rememberQuoteEntry } from "@/utils/quoteReturn";

const designDone = (d: QuoteDraft) =>
  !!d.image &&
  d.extension !== undefined &&
  (!d.extension ||
    (Number.isInteger(d.extensionCount) && d.extensionCount! >= 1 && d.extensionCount! <= 10)) &&
  d.removal !== undefined &&
  (d.removal === "none" || !!d.removalItems?.length);

const targetDone = (d: QuoteDraft) =>
  designDone(d) &&
  (d.requestType === "multi"
    ? !!d.region && !!d.radiusKm && !!d.shopIds?.length
    : d.requestType === "direct" && !!d.shopId);

const scheduleDone = (d: QuoteDraft) =>
  targetDone(d) &&
  !!d.schedules?.length &&
  d.schedules.every((s) => s.time === "any" || (s.time === "custom" && !!s.hours?.length));

/** 화면별 진입 조건. 목록에 없는 주소는 통과 */
function canEnter(pathname: string, d: QuoteDraft, submitted: boolean) {
  switch (pathname) {
    case "/quote/type":
      return designDone(d) && !d.designShopId && !d.entryShopId;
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
  const session = useAuthSession();
  const user = session.data?.user;
  const allowed = canEnter(pathname, draft, submitted);

  useEffect(() => {
    if (session.isPending || session.isError) return;
    if (!user) {
      rememberQuoteEntry(pathname === "/quote" ? window.location.search : "");
      router.replace("/login");
    } else if (!user.onboardingComplete) {
      router.replace("/signup");
    } else if (!allowed) {
      router.replace(pathname === "/quote/complete" ? "/home" : "/quote");
    }
  }, [allowed, pathname, router, session.isPending, session.isError, user]);

  if (session.isPending)
    return (
      <p role="status" className="p-medium">
        로그인 상태를 확인하고 있어요.
      </p>
    );
  if (session.isError)
    return (
      <div className="p-medium">
        <p role="alert">로그인 상태를 확인하지 못했어요.</p>
        <button type="button" onClick={() => session.refetch()} className="underline">
          다시 시도
        </button>
      </div>
    );
  return user?.onboardingComplete && allowed ? children : null;
}
