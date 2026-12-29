"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";

import ContentNotice from "@/components/common/ContentNotice";
import { Skeleton, SkeletonGroup } from "@/components/common/Skeleton";
import { useEvents } from "@/hooks/useEvents";

const BANNER_SIZE = "h-[280px] w-[343px] max-w-[calc(100vw-32px)] shrink-0";

export default function HomeEventBanners() {
  const query = useEvents();
  const banners = query.data ?? [];
  const carouselRef = useRef<HTMLDivElement>(null);
  const firstId = banners[0]?.eventId;
  const count = banners.length;
  const slides = count > 1 ? [banners[count - 1], ...banners, banners[0]] : banners;

  // 첫 배너가 보이기 전에 중앙에 스냅한다. 한 개일 때는 CSS로 중앙 정렬한다.
  useLayoutEffect(() => {
    const carousel = carouselRef.current;
    const first = carousel?.querySelector<HTMLElement>("[data-first-banner]");
    if (carousel && first) {
      carousel.scrollLeft +=
        first.getBoundingClientRect().left -
        carousel.getBoundingClientRect().left -
        (carousel.clientWidth - first.offsetWidth) / 2;
    }
  }, [firstId, count]);

  return (
    <section className="mt-[12px] w-full min-w-0" aria-label="프로모션">
      {query.isPending ? (
        <SkeletonGroup>
          <div className="flex justify-center px-4">
            <Skeleton className={`${BANNER_SIZE} rounded-medium2!`} />
          </div>
        </SkeletonGroup>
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
          <div className="flex w-max min-w-full justify-center gap-2 px-4">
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
                  className={`${BANNER_SIZE} rounded-medium2 bg-primary-50 relative cursor-pointer snap-center overflow-hidden`}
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
