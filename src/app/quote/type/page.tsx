import QuoteStepPlaceholder from "@/components/quote/QuoteStepPlaceholder";

/** 2. 요청 방식 선택 — TODO: 여러 샵 / 지정 샵 라디오 카드 */
export default function QuoteTypePage() {
  return (
    <QuoteStepPlaceholder
      title={"견적 요청 방식을\n선택해주세요"}
      nextLinks={[
        { href: "/quote/type/multi/region", label: "여러 샵에 요청" },
        { href: "/quote/type/direct/shop", label: "지정한 샵에 요청" },
      ]}
    />
  );
}
