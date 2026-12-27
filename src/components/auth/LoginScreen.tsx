import Image from "next/image";

import { getSocialLoginUrl } from "@/apis/auth";
import nailroadLogo from "@/assets/icons/nailroad-logo.svg";

import SocialAuthOptions from "./SocialAuthOptions";

export default function LoginScreen({ failed = false }: { failed?: boolean }) {
  return (
    <main className="bg-gray-0 px-medium flex min-h-dvh flex-col items-center justify-center gap-[clamp(40px,14dvh,112px)] pt-[env(safe-area-inset-top)] pb-[max(30px,env(safe-area-inset-bottom))]">
      <div className="flex flex-col items-center text-center">
        <h1>
          <Image
            src={nailroadLogo}
            alt="Nailroad"
            width={200}
            height={72}
            unoptimized
            loading="eager"
          />
          <span className="sr-only">로그인</span>
        </h1>
        <p className="typo-body1-medium text-gray-600">
          내가 원하는 네일을 찾는
          <br />
          가장 쉬운 방법
        </p>
      </div>
      {failed && <p role="alert">로그인을 완료하지 못했어요. 다시 시도해 주세요.</p>}
      <SocialAuthOptions
        loginUrls={{ kakao: getSocialLoginUrl("KAKAO"), google: getSocialLoginUrl("GOOGLE") }}
      />
    </main>
  );
}
