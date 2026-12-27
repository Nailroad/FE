"use client";

import Link from "next/link";

import ContentNotice from "@/components/common/ContentNotice";
import MyBackBar from "@/components/my/MyBackBar";
import { useOwnerShop } from "@/hooks/useOwnerShop";

export default function ShopApplicationPage() {
  const { session, query } = useOwnerShop();
  const user = session.data?.user;
  const shop = query.data;
  const fields = shop
    ? [
        { label: "샵 정보", value: shop.shopName },
        { label: "개인 연락처", value: shop.shopOwnerPhone },
        { label: "샵 연락처", value: shop.shopPhone },
        {
          label: "계좌 번호",
          value: [shop.bankName, shop.accountNumber, shop.accountHolder].filter(Boolean).join(" "),
        },
        { label: "주소", value: [shop.shopAddress, shop.detailAddress].filter(Boolean).join(" ") },
      ]
    : [];

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="신청 정보" href="/my" />
      {session.isError ? (
        <ContentNotice
          error
          message="로그인 상태를 확인하지 못했어요."
          onRetry={() => void session.refetch()}
        />
      ) : session.isPending ? (
        <ContentNotice message="로그인 상태를 확인하고 있어요." />
      ) : !user ? (
        <Link href="/login" className="p-medium underline">
          로그인하기
        </Link>
      ) : user.accountType !== "SHOP_OWNER" || !user.onboardingComplete ? (
        <ContentNotice error message="사장님 계정에서 신청 정보를 확인할 수 있어요." />
      ) : query.isError ? (
        <ContentNotice
          error
          message="신청 정보를 불러오지 못했어요."
          onRetry={() => void query.refetch()}
        />
      ) : query.isPending ? (
        <ContentNotice message="신청 정보를 불러오고 있어요." />
      ) : !shop ? (
        <ContentNotice message="등록한 샵 신청 정보가 없어요." />
      ) : (
        <>
          <dl className="px-medium flex flex-1 flex-col gap-4 pt-5 pb-6">
            {fields.map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-2 border-b border-gray-200 pb-4">
                <dt className="typo-body2-medium text-gray-600">{label}</dt>
                <dd className="typo-body1-semibold break-words">{value || "—"}</dd>
              </div>
            ))}
          </dl>
          <footer className="px-medium bg-gray-0 sticky bottom-0 pt-3 pb-[max(36px,env(safe-area-inset-bottom))]">
            <Link
              href="/my"
              className="rounded-medium2 typo-body2-semibold text-gray-0 hover:bg-primary-600 flex h-[50px] items-center justify-center bg-[#ed5564]"
            >
              확인
            </Link>
          </footer>
        </>
      )}
    </main>
  );
}
