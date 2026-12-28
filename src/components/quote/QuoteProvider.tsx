"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { EstimateRadiusKm } from "@/types/estimate";

/** 요청 방식: 여러 샵에 요청 / 지정한 샵에 요청 */
export type QuoteRequestType = "multi" | "direct";

/* 견적 요청 입력값 보관함 (단계를 넘어가도 유지) */
/* 견적 사진: 기존 디자인 사진 / 직접 올린 사진 */
export type QuoteImage =
  { type: "design"; designId: number } | { type: "upload"; file: File; previewUrl: string };

/** 제거: 자샵 제거 / 타샵 제거 / 아니요 */
export type QuoteRemoval = "own" | "other" | "none";
/** 제거할 항목: 젤 제거 / 연장 제거 (여러 개 선택) */
export type QuoteRemovalItem = "gel" | "extension";
/** 여러 샵: 선택 반경 (km) */
export type QuoteRadiusKm = EstimateRadiusKm;
/** 날짜별 희망 시간: 시간 무관 / 시간 지정(0~23시, 1시간 단위) */
export type QuoteSchedule = { date: string; time?: "any" | "custom"; hours?: number[] };

export type QuoteDraft = {
  /** 1. 어떤 디자인의 견적인지 (디자인 상세에서 들어온 경우) */
  designId?: number;
  /** 1. 사진 (직접 올리면 upload로 바뀜) */
  image?: QuoteImage;
  /** 1. 연장 필요 여부 + 개수 */
  extension?: boolean;
  extensionCount?: number;
  /** 1. 제거 필요 여부 + 항목 */
  removal?: QuoteRemoval;
  removalItems?: QuoteRemovalItem[];
  /** 1. 시술 참고사항 (선택) */
  memo?: string;
  /** 2. 요청 방식 */
  requestType?: QuoteRequestType;
  /** 3A. 여러 샵: 선택 위치 + 반경 */
  region?: { address: string; lat: number; lng: number };
  radiusKm?: QuoteRadiusKm;
  /** 3B. 지정 샵 */
  shopId?: number;
  shopIds?: number[];
  shopName?: string;
  designShopId?: number;
  entryShopId?: number;
  /** 4. 날짜 (최대 3개, YYYY-MM-DD) */
  schedules?: QuoteSchedule[];
};

type QuoteContextValue = {
  draft: QuoteDraft;
  update: (values: Partial<QuoteDraft>) => void;
  /** 처음부터 다시 */
  reset: () => void;
  /** 요청을 보냈는지 (완료 화면 진입 조건). reset으로 안 지워짐 */
  submitted: boolean;
  markSubmitted: () => void;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

/**
 * quote/layout.tsx에서 감싸서 사용
 * - 레이아웃은 /quote 안 페이지끼리 이동해도 유지되므로 입력값도 유지됨
 * - 새로고침하면 비워짐 (필요하면 나중에 sessionStorage 저장 추가)
 */
export function QuoteProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<QuoteDraft>({});
  const currentImage = useRef<QuoteImage | undefined>(undefined);
  useLayoutEffect(() => {
    currentImage.current = draft.image;
  }, [draft.image]);

  const update = useCallback(
    (values: Partial<QuoteDraft>) => setDraft((prev) => ({ ...prev, ...values })),
    [],
  );
  const reset = useCallback(() => {
    if (currentImage.current?.type === "upload")
      URL.revokeObjectURL(currentImage.current.previewUrl);
    currentImage.current = undefined;
    setDraft({});
  }, []);
  const [submitted, setSubmitted] = useState(false);
  const markSubmitted = useCallback(() => setSubmitted(true), []);

  useLayoutEffect(
    () => () => {
      reset();
      setSubmitted(false);
    },
    [reset],
  );

  const value = useMemo(
    () => ({ draft, update, reset, submitted, markSubmitted }),
    [draft, update, reset, submitted, markSubmitted],
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

/** 견적 요청 페이지 안에서 입력값 읽기 / 바꾸기 */
export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) throw new Error("useQuote는 QuoteProvider 안에서만 사용할 수 있어요.");
  return context;
}
