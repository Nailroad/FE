"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import BellIcon from "@/components/icons/BellIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import SettingIcon from "@/components/icons/SettingIcon";

type MyProfile = {
  name: string;
  email: string;
  image: StaticImageData;
  providerImage: StaticImageData;
};

const menus = [
  { href: "/my/favorites", label: "나의 찜" },
  { href: "/my/history", label: "시술 내역" },
];

type MyScreenProps = {
  profile: MyProfile;
  ownerContent?: ReactNode;
};

export default function MyScreen({ profile, ownerContent }: MyScreenProps) {
  const [showVerificationNotice, setShowVerificationNotice] = useState(false);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <header className="px-medium flex h-14 shrink-0 items-center justify-between">
        <h1 className="typo-heading1-bold pl-[5px]">마이</h1>
        <div className={`flex items-center text-gray-900 ${ownerContent ? "gap-2" : "gap-medium"}`}>
          <Link href="/notifications" aria-label="알림">
            <BellIcon />
          </Link>
          <Link href="/settings?from=my" aria-label="설정">
            <SettingIcon />
          </Link>
        </div>
      </header>
      <div className={`px-medium gap-medium2 flex flex-col ${ownerContent ? "mt-3" : "mt-2"}`}>
        <section
          aria-label="내 프로필"
          className="rounded-medium gap-large flex items-center border border-gray-300 p-3"
        >
          <Image
            src={profile.image}
            alt=""
            width={72}
            height={72}
            className="size-[72px] shrink-0 rounded-full object-cover"
            unoptimized
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <p className="typo-body1-semibold truncate">
              {profile.name}{ownerContent && " / 사장님"}
            </p>
            <div className="gap-small flex min-w-0 items-center">
              <Image
                src={profile.providerImage}
                alt=""
                width={20}
                height={20}
                className="rounded-small shrink-0"
                unoptimized
              />
              <p className="typo-body2-medium truncate text-gray-600">{profile.email}</p>
            </div>
          </div>
        </section>
        {ownerContent ?? (
          <>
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
            <button
              type="button"
              className="rounded-medium2 typo-body1-medium flex min-h-[52px] w-full cursor-pointer items-center justify-center border border-[#ed5564] bg-[#fff3f5] px-3"
              onClick={() => setShowVerificationNotice(true)}
            >
              사장님 인증하기
            </button>
            <p role="status" className="typo-caption1-medium text-center text-gray-600">
              {showVerificationNotice ? "사장님 인증 기능은 준비 중이에요." : ""}
            </p>
          </>
        )}
      </div>
    </main>
  );
}
