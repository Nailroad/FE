import DesignerAddStepScreen from "@/components/owner/register/DesignerAddStepScreen";

// 내 샵 정보를 불러온 뒤에 그려지는 화면 (Next 즉시 이동 검사 제외)
export const instant = false;

export default function ShopRegisterDesignerAddPage() {
  return <DesignerAddStepScreen />;
}
