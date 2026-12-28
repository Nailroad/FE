"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import ContentNotice from "@/components/common/ContentNotice";
import { useEvents } from "@/hooks/useEvents";

export default function HomeEventBanners() {
  const query = useEvents();
  const banners = query.data ?? [];
  const carouselRef = useRef<HTMLDivElement>(null);
  const firstId = banners[0]?.eventId;
  const count = banners.length;
  const slides = count > 1 ? [banners[count - 1], ...banners, banners[0]] : banners;

  // 첫 번째 공개 배너를 가운데 두고 양옆에 이전·다음 배너가 보이도록 배치.
  // 서버 응답이 도착한 뒤 실행되므로 최초 빈 렌더에도 대응한다.
  useEffect(() => {
    const carousel = carouselRef.current;
    const first = carousel?.querySelector<HTMLElement>("[data-first-banner]");
    if (carousel && first) {
      carousel.scrollLeft = first.offsetLeft - (carousel.clientWidth - first.offsetWidth) / 2;
    }
  }, [firstId, count]);

  return (
    <section className="mt-[12px]" aria-label="프로모션">
      {query.isPending ? (
        <ContentNotice loading message="이벤트를 불러오고 있어요." />
      ) : query.isError && !query.data ? (
        <ContentNotice
          error
          message="이벤트를 불러오지 못했어요."
          onRetry={() => void query.refetch()}
        />
      ) : count === 0 ? (
        <ContentNotice message="현재 진행 중인 이벤트가 없어요." />
      ) : (
        <div
          ref={carouselRef}
          className="relative h-[280px] w-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto"
        >
          <div className="flex w-max gap-2 px-4">
            {slides.map((banner, index) => {
              const clone = count > 1 && (index === 0 || index === slides.length - 1);
              const first = index === (count > 1 ? 1 : 0);
              const href =
                banner.shopId != null ? `/shop/${banner.shopId}` : `/banner/${banner.eventId}`;
              return (
                <Link
                  key={`${banner.eventId}-${index}`}
                  href={href}
                  aria-label={banner.shopId != null ? "이벤트 샵 상세 보기" : "이벤트 상세 보기"}
                  aria-hidden={clone || undefined}
                  tabIndex={clone ? -1 : undefined}
                  data-first-banner={first ? "" : undefined}
                  className="rounded-medium2 bg-primary-50 relative h-[280px] w-[343px] max-w-[calc(100vw-32px)] shrink-0 cursor-pointer snap-center overflow-hidden"
                >
                  <Image
                    src={banner.imageUrl}
                    alt=""
                    fill
                    unoptimized
                    sizes="343px"
                    loading={first ? "eager" : "lazy"}
                    className="object-cover"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
