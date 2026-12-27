import { redirect } from "next/navigation";

/* /my/shop/edit로 들어오면 기본 정보 탭부터 */
export default function ShopEditPage() {
  redirect("/my/shop/edit/basic");
}
