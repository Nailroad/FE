"use client";

import Image from "next/image";
import Link from "next/link";

import ContentNotice from "@/components/common/ContentNotice";
import TopBar from "@/components/common/TopBar";
import { useMagazines } from "@/hooks/useMagazines";

import MagazineBackButton from "./MagazineBackButton";

export default function MagazineListScreen() {
  const query = useMagazines(20);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <TopBar left={<MagazineBackButton fallbackHref="/home" />} />
      <section className="flex flex-col gap-3 px-4 pb-8">
        <h1 className="typo-heading1-semibold text-gray-900">매거진</h1>
        {query.isPending ? (
          <ContentNotice message="매거진을 불러오고 있어요." />
        ) : query.isError && !query.data ? (
          <ContentNotice
            error
            message="매거진을 불러오지 못했어요."
            onRetry={() => void query.refetch()}
          />
        ) : items.length === 0 ? (
          <ContentNotice message="아직 공개된 매거진이 없어요." />
        ) : (
          <ul className="grid grid-cols-2 gap-3">
            {items.map(({ magazineId, title, imageUrl }, index) => (
              <li key={magazineId} className="min-w-0">
                <Link
                  href={`/magazine/${magazineId}`}
                  className={`rounded-medium relative block cursor-pointer overflow-hidden bg-gray-100 ${index < 2 ? "aspect-[166/207]" : "aspect-[166/218]"}`}
                  aria-label={title}
                >
                  {imageUrl && (
                    <Image
                      src={imageUrl}
                      alt=""
                      fill
                      unoptimized
                      sizes="(max-width: 480px) 50vw, 224px"
                      className="object-cover"
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {query.hasNextPage && (
          <button
            type="button"
            disabled={query.isFetchingNextPage}
            className="rounded-medium typo-body2-medium mx-auto cursor-pointer border border-gray-300 px-4 py-2 disabled:cursor-wait"
            onClick={() => void query.fetchNextPage()}
          >
            {query.isFetchingNextPage
              ? "불러오는 중"
              : query.isFetchNextPageError
                ? "다시 시도"
                : "더 보기"}
          </button>
        )}
      </section>
    </main>
  );
}
