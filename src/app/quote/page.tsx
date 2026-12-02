import QuoteStepPlaceholder from "@/components/quote/QuoteStepPlaceholder";

/** TODO: designId 읽어서 디자인 표시, 연장/제거/참고사항 */
export default function QuoteDesignPage() {
  return (
    <QuoteStepPlaceholder
      title={"선택한 디자인을\n확인해주세요"}
      nextLinks={[{ href: "/quote/type", label: "다음" }]}
    />
  );
}
