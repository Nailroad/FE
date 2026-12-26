import BasicEditScreen from "@/components/owner/edit/BasicEditScreen";

// 내 샵 정보를 불러온 뒤에 그려지는 화면 (Next 즉시 이동 검사 제외)
export const instant = false;

export default function ShopEditBasicPage() {
  return <BasicEditScreen />;
}
