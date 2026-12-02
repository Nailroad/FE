import QuoteStepPlaceholder from "@/components/quote/QuoteStepPlaceholder";

export default function QuoteRegionPage() {
  return (
    <QuoteStepPlaceholder
      title={"견적 요청 지역을\n선택해주세요"}
      nextLinks={[{ href: "/quote/type/multi/map", label: "다음" }]}
    />
  );
}
