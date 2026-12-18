import { redirect } from "next/navigation";

/* 마이페이지 "샵 정보 등록하기"는 /my/shop/register로 → 1/4부터 */
export default function ShopRegisterPage() {
  redirect("/my/shop/register/basic");
}
