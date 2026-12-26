"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { type QuoteRequestType, useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import RadioCard from "@/components/quote/type/RadioCard";

const REQUEST_TYPES = [
  {
    value: "multi",
    title: "여러 샵에 요청",
    description: "원하는 디자인을 여러 네일샵에 한 번에 보내고,\n제안받은 견적을 비교해 보세요.",
    next: "/quote/type/multi/region",
  },
  {
    value: "direct",
    title: "지정한 샵에 요청",
    description: "원하는 네일샵을 직접 선택하고, 해당 샵에\n견적을 요청해 보세요.",
    next: "/quote/type/direct/shop",
  },
] as const satisfies readonly {
  value: QuoteRequestType;
  title: string;
  description: string;
  next: string;
}[];

/**
 * 2. 요청 방식 선택 (피그마 7842)
 * - 처음엔 아무것도 선택 안 됨 → 다음 버튼 꺼짐
 * - 고른 방식은 QuoteProvider(requestType)에 저장 → 뒤로 와도 유지
 */
export default function QuoteTypeScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();
  const selected = REQUEST_TYPES.find(({ value }) => value === draft.requestType);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar />

      <div className="flex flex-col gap-7">
        <QuoteTitle>{"견적 요청 방식을\n선택해주세요"}</QuoteTitle>

        <div
          role="radiogroup"
          aria-label="견적 요청 방식"
          className="px-medium gap-medium2 flex flex-col"
        >
          {REQUEST_TYPES.map(({ value, title, description }) => (
            <RadioCard
              key={value}
              title={title}
              description={description}
              selected={draft.requestType === value}
              onSelect={() =>
                update({
                  requestType: value,
                  ...(draft.requestType !== value
                    ? { shopId: undefined, shopName: undefined, shopIds: undefined }
                    : {}),
                })
              }
            />
          ))}
        </div>
      </div>

      <BottomActionBar>
        <Button disabled={!selected} onClick={() => selected && router.push(selected.next)}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
