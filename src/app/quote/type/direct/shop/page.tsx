import QuoteStepPlaceholder from "@/components/quote/QuoteStepPlaceholder";

/** 3B. 지정 샵: 샵 검색·선택 — TODO: 샵 이름/지역 검색 + 샵 카드 목록 */
export default function QuoteShopPage() {
  return (
    <QuoteStepPlaceholder
      title={"견적 요청할 샵을\n선택해주세요"}
      nextLinks={[{ href: "/quote/schedule", label: "이 샵으로 요청하기" }]}
    />
  );
}
