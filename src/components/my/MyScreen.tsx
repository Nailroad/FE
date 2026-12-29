"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import defaultProfile from "@/assets/images/default-profile.png";
import kakaoAccount from "@/assets/images/kakao-account.png";
import ContentNotice from "@/components/common/ContentNotice";
import NotificationLink from "@/components/common/NotificationLink";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import SettingIcon from "@/components/icons/SettingIcon";
import { useOwnerShop } from "@/hooks/useOwnerShop";
import { rememberMyLogin } from "@/utils/myLoginReturn";

import OwnerMyContent from "./OwnerMyContent";

const menus = [
  { href: "/my/favorites", label: "나의 찜" },
  { href: "/my/history", label: "시술 내역" },
];

export default function MyScreen() {
  const router = useRouter();
  const { session, query: ownerShop } = useOwnerShop();
  const user = session.data?.user;

  useEffect(() => {
    if (!session.isSuccess) return;
    if (!user) {
      rememberMyLogin();
      router.replace("/login");
    } else if (!user.onboardingComplete) {
      router.replace("/signup");
    } else if (
      user.accountType === "SHOP_OWNER" &&
      ownerShop.isSuccess &&
      !ownerShop.isFetching &&
      ownerShop.data === null
    ) {
      router.replace("/onboarding/owner?from=my");
    }
  }, [router, session.isSuccess, user, ownerShop.isSuccess, ownerShop.isFetching, ownerShop.data]);

  if (session.isError)
    return (
      <ContentNotice
        error
        message="로그인 상태를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  if (session.isPending || !user || !user.onboardingComplete)
    return <ContentNotice loading message="로그인 상태를 확인하고 있어요." />;

  const isOwner = user.accountType === "SHOP_OWNER";
  const ownerContent = isOwner ? (
    ownerShop.isError ? (
      <ContentNotice
        error
        message="샵 정보를 불러오지 못했어요."
        onRetry={() => void ownerShop.refetch()}
      />
    ) : ownerShop.data ? (
      <OwnerMyContent shop={ownerShop.data} />
    ) : (
      <ContentNotice
        loading
        message={
          ownerShop.isSuccess ? "샵 신청 화면으로 이동하고 있어요." : "샵 정보를 불러오고 있어요."
        }
      />
    )
  ) : undefined;
  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <div className="pwa-header-slot">
        <header className="px-medium flex h-14 shrink-0 items-center justify-between">
          <h1 className="typo-heading1-bold pl-[5px]">마이</h1>
          <div
            className={`flex items-center text-gray-900 ${ownerContent ? "gap-2" : "gap-medium"}`}
          >
            <NotificationLink />
            <Link href="/settings?from=my" aria-label="설정">
              <SettingIcon />
            </Link>
          </div>
        </header>
      </div>
      <div className={`px-medium gap-medium2 flex flex-col ${ownerContent ? "mt-3" : "mt-2"}`}>
        <section
          aria-label="내 프로필"
          className="rounded-medium gap-large flex items-center border border-gray-300 p-3"
        >
          <Image
            src={defaultProfile}
            alt=""
            width={72}
            height={72}
            className="size-[72px] shrink-0 rounded-full object-cover"
            unoptimized
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="typo-body1-semibold truncate">
              {user.name}
              {isOwner && " / 사장님"}
            </p>
            <div className="gap-small flex min-w-0 items-center">
              <Image
                src={kakaoAccount}
                alt="카카오"
                width={20}
                height={20}
                className="rounded-small shrink-0"
                unoptimized
              />
              {user.email && (
                <p className="typo-body2-medium truncate text-gray-600">{user.email}</p>
              )}
            </div>
          </div>
        </section>
        {ownerContent ?? (
          <nav aria-label="마이페이지 메뉴">
            {menus.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="typo-body2-medium rounded-small flex items-center justify-between py-3 pl-1.5 hover:bg-gray-50"
              >
                {label}
                <NavArrowBackIcon className="rotate-180" />
              </Link>
            ))}
          </nav>
        )}
      </div>
    </main>
  );
}
