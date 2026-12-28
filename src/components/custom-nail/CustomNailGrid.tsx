"use client";

import Image from "next/image";
import Link from "next/link";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import CustomNailEmptyState from "@/components/custom-nail/CustomNailEmptyState";
import HeartIcon from "@/components/icons/HeartIcon";
import { useDesignLike } from "@/hooks/useDesignLike";
import { useDesignRecommendations } from "@/hooks/useDesignRecommendations";

export default function CustomNailGrid() {
  const { session, query } = useDesignRecommendations();
  const { changeLike, pending, error } = useDesignLike();
  const designs = query.data?.pages.flatMap((page) => page.items) ?? [];

  if (session.isPending) return <ContentNotice loading message="로그인 상태를 확인하고 있어요." />;
  if (session.isError)
    return (
      <ContentNotice
        error
        message="로그인 상태를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  if (!session.data?.user.onboardingComplete)
    return <CustomNailEmptyState className="min-h-[min(508px,65svh)]" />;
  if (query.isPending) return <ContentNotice loading message="맞춤형 네일을 불러오고 있어요." />;
  if (query.isError && !query.data)
    return (
      <ContentNotice
        error
        message="맞춤형 네일을 불러오지 못했어요."
        onRetry={() => void query.refetch()}
      />
    );
  if (!designs.length) return <CustomNailEmptyState className="min-h-[min(508px,65svh)]" />;

  return (
    <>
      <ul aria-label="맞춤형 네일 추천" className="mt-3 grid grid-cols-2 gap-3 px-4">
        {designs.map((design) => (
          <li
            key={design.designId}
            className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-200"
          >
            <Link
              href={`/design/${design.designId}`}
              aria-label={design.name?.trim() || "네일 디자인"}
              className="absolute inset-0"
            >
              {design.designImageUrl && (
                <Image
                  src={design.designImageUrl}
                  alt=""
                  fill
                  unoptimized
                  sizes="(max-width: 480px) 50vw, 240px"
                  className="object-cover"
                />
              )}
            </Link>
            <button
              type="button"
              aria-label={design.isLiked ? "찜 해제" : "찜하기"}
              aria-pressed={design.isLiked}
              disabled={pending}
              onClick={() => changeLike(design.designId, !design.isLiked)}
              className="absolute top-3 right-[9px] flex size-6 cursor-pointer items-center justify-center disabled:cursor-default"
            >
              <HeartIcon active={design.isLiked} />
            </button>
          </li>
        ))}
      </ul>
      {error && <ContentNotice error message={error.message} />}
      {query.isError && !query.isFetchNextPageError && (
        <ContentNotice
          error
          message="맞춤형 네일을 갱신하지 못했어요."
          onRetry={() => void query.refetch()}
        />
      )}
      {query.hasNextPage && (
        <div className="px-medium py-4">
          <Button loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            {query.isFetchNextPageError ? "다시 시도" : "더 보기"}
          </Button>
        </div>
      )}
    </>
  );
}
