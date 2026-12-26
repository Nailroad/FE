import { redirect } from "next/navigation";

// 내 샵 정보를 불러온 뒤에 그려지는 화면 (Next 즉시 이동 검사 제외)
export const instant = false;

/* /my/shop/edit로 들어오면 기본 정보 탭부터 */
export default function ShopEditPage() {
  redirect("/my/shop/edit/basic");
}
