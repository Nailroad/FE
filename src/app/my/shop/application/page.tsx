import Link from "next/link";

import MyBackBar from "@/components/my/MyBackBar";
import { mockShopApplication } from "@/mocks/my/owner";

const RETURN_HREF = "/my?shopStatus=pending";

const APPLICATION_FIELDS = [
  { label: "샵 정보", key: "shopName" },
  { label: "개인 연락처", key: "personalPhone" },
  { label: "샵 연락처", key: "shopPhone" },
  { label: "계좌 번호", key: "accountNumber" },
  { label: "주소", key: "address" },
] as const;

export default function ShopApplicationPage() {
  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="신청 정보" href={RETURN_HREF} />
      <dl className="px-medium flex flex-1 flex-col gap-4 pt-5 pb-6">
        {APPLICATION_FIELDS.map(({ label, key }) => (
          <div key={key} className="flex flex-col gap-2 border-b border-gray-200 pb-4">
            <dt className="typo-body2-medium text-gray-600">{label}</dt>
            <dd className="typo-body1-semibold break-words">{mockShopApplication[key]}</dd>
          </div>
        ))}
      </dl>
      <footer className="px-medium bg-gray-0 sticky bottom-0 pt-3 pb-[max(36px,env(safe-area-inset-bottom))]">
        <Link
          href={RETURN_HREF}
          className="rounded-medium2 typo-body2-semibold text-gray-0 flex h-[50px] items-center justify-center bg-[#ed5564] hover:bg-primary-600"
        >
          확인
        </Link>
      </footer>
    </main>
  );
}
