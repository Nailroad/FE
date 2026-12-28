"use client";

import Image from "next/image";

import googleLogo from "@/assets/icons/google-logo.svg";
import kakaoLogo from "@/assets/icons/kakao-logo.svg";

import { SOCIAL_PROVIDERS } from "./options";

export default function SocialAuthOptions({
  loginUrls,
}: {
  loginUrls: Record<(typeof SOCIAL_PROVIDERS)[number]["value"], string>;
}) {
  return (
    <div className="gap-xlarge relative flex w-full flex-col items-center">
      <div className="gap-medium2 flex w-full flex-col">
        {SOCIAL_PROVIDERS.map(({ value, label }) => {
          const isKakao = value === "kakao";
          const className = `typo-body1-semibold rounded-medium2 gap-medium flex w-full items-center justify-center px-3 ${
            isKakao
              ? "h-[52px] bg-[#fae100] hover:bg-[#f5dc00]"
              : "h-[54px] border border-gray-300 hover:bg-gray-50"
          }`;
          return (
            <button
              key={value}
              type="button"
              className={`${className} cursor-pointer`}
              onClick={() => window.location.assign(loginUrls[value])}
            >
              <Image
                src={isKakao ? kakaoLogo : googleLogo}
                alt=""
                width={24}
                height={24}
                unoptimized
                className="block size-6 shrink-0 object-contain"
              />
              <span className="leading-6 whitespace-nowrap">{label}로 로그인</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
