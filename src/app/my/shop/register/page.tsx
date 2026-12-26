import ShopRegisterResume from "@/components/owner/register/ShopRegisterResume";

// 내 샵 정보를 불러온 뒤에 그려지는 화면 (Next 즉시 이동 검사 제외)
export const instant = false;

/* 마이페이지 "샵 정보 등록하기"는 /my/shop/register로 → 끝낸 다음 단계부터 */
export default function ShopRegisterPage() {
  return <ShopRegisterResume />;
}
