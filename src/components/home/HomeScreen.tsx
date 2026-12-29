"use client";

import Image from "next/image";
import Link from "next/link";

import nailroadLogo from "@/assets/icons/nailroad-logo.svg";
import ContentNotice from "@/components/common/ContentNotice";
import Header from "@/components/common/Header";
import NotificationLink from "@/components/common/NotificationLink";
import { Skeleton, SkeletonGroup } from "@/components/common/Skeleton";
import CustomNailEmptyState from "@/components/custom-nail/CustomNailEmptyState";
import HomeEventBanners from "@/components/home/HomeEventBanners";
import SettingIcon from "@/components/icons/SettingIcon";
import { useDesignRecommendations } from "@/hooks/useDesignRecommendations";
import { useMagazines } from "@/hooks/useMagazines";

type HomeScreenProps = {
  notificationHref?: string;
};

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between px-4">
      <h2 className="typo-body1-semibold text-gray-900">{title}</h2>
      <Link href={href} className="typo-caption1-medium text-gray-600">
        더보기
      </Link>
    </div>
  );
}

function HomeCardSkeletons({ magazine = false }: { magazine?: boolean }) {
  return (
    <SkeletonGroup className="mt-3 overflow-hidden">
      <div className="gap-medium flex px-4">
        {Array.from({ length: magazine ? 3 : 4 }, (_, index) => (
          <Skeleton
            key={index}
            className={magazine ? "h-[190px] w-[152px] shrink-0" : "size-[120px] shrink-0"}
          />
        ))}
      </div>
    </SkeletonGroup>
  );
}

export default function HomeScreen({ notificationHref = "/notifications" }: HomeScreenProps) {
  const magazineQuery = useMagazines(10);
  const magazineItems = magazineQuery.data?.pages[0]?.items ?? [];
  const { session, query: recommendations } = useDesignRecommendations();
  const isLoggedIn = session.data?.user.onboardingComplete === true;
  const nailItems = recommendations.data?.pages.flatMap((page) => page.items).slice(0, 4) ?? [];
  const showPersonalizedNails = isLoggedIn && nailItems.length > 0;

  return (
    <main className="bg-gray-0 mx-auto flex w-full flex-col">
      <Header
        left={
          <Link href="/home" className="flex h-[38px] w-[104px] items-center">
            <Image
              src={nailroadLogo}
              alt="Nailroad"
              width={104}
              height={38}
              unoptimized
              loading="eager"
            />
          </Link>
        }
        right={
          <div className="flex shrink-0 items-center gap-2">
            <NotificationLink
              href={notificationHref}
              className="flex size-6 items-center justify-center text-gray-900"
            />
            <Link
              href="/settings?from=home"
              aria-label="설정"
              className="flex size-6 items-center justify-center text-gray-900"
            >
              <SettingIcon />
            </Link>
          </div>
        }
      />

      <HomeEventBanners />

      <section className="mt-[40px]">
        <SectionHeader
          title="맞춤형 네일"
          href={showPersonalizedNails ? "/custom-nail/recommendations" : "/custom-nail"}
        />
        {session.isError ? (
          <ContentNotice
            error
            message="로그인 상태를 확인하지 못했어요."
            onRetry={() => void session.refetch()}
          />
        ) : session.isPending || (isLoggedIn && recommendations.isPending) ? (
          <HomeCardSkeletons />
        ) : isLoggedIn && recommendations.isError && !recommendations.data ? (
          <ContentNotice
            error
            message="맞춤형 네일을 불러오지 못했어요."
            onRetry={() => void recommendations.refetch()}
          />
        ) : showPersonalizedNails ? (
          <div className="gap-medium mt-[12px] flex [scrollbar-width:none] overflow-x-auto px-4">
            {nailItems.map((item) => (
              <Link
                key={item.designId}
                href={`/design/${item.designId}`}
                aria-label={item.name?.trim() || "네일 디자인"}
                className="w-[120px] shrink-0"
              >
                <div className="rounded-medium relative aspect-square overflow-hidden bg-gray-100">
                  {item.designImageUrl && (
                    <Image
                      src={item.designImageUrl}
                      alt=""
                      fill
                      sizes="120px"
                      className="object-cover"
                      unoptimized
                    />
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <CustomNailEmptyState className="mt-3" />
        )}
      </section>

      <section className="mt-[40px]">
        <SectionHeader title="매거진" href="/magazine" />
        {magazineQuery.isPending ? (
          <HomeCardSkeletons magazine />
        ) : magazineQuery.isError && !magazineQuery.data ? (
          <ContentNotice
            error
            message="매거진을 불러오지 못했어요."
            onRetry={() => void magazineQuery.refetch()}
          />
        ) : magazineItems.length === 0 ? (
          <ContentNotice message="아직 공개된 매거진이 없어요." />
        ) : (
          <div className="gap-medium mt-[12px] flex [scrollbar-width:none] overflow-x-auto px-4">
            {magazineItems.map((item) => (
              <Link
                key={item.magazineId}
                href={`/magazine/${item.magazineId}`}
                aria-label={item.title}
                className="rounded-medium relative h-[190px] w-[152px] shrink-0 cursor-pointer overflow-hidden bg-gray-100"
              >
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
                    alt=""
                    fill
                    unoptimized
                    sizes="152px"
                    className="object-cover"
                  />
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
