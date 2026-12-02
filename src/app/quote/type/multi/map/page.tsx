import Link from "next/link";

import KakaoMap from "@/components/quote/map/KakaoMap";

export default function QuoteMapPage() {
  return (
    <main className="relative flex h-dvh flex-col">
      {/* 지도: 화면 전체 */}
      <KakaoMap className="h-full w-full" />

      {/* 아래 버튼: 지도 위에 떠 있음 */}
      <div className="px-medium absolute inset-x-0 bottom-[max(34px,env(safe-area-inset-bottom))] z-10">
        <Link
          href="/quote/schedule"
          className="rounded-medium2 bg-primary-500 typo-body1-semibold text-gray-0 flex h-[52px] items-center justify-center"
        >
          이 지역으로 요청
        </Link>
      </div>
    </main>
  );
}
