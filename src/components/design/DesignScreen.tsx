"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import LoadingIndicator from "@/components/common/LoadingIndicator";
import { Skeleton, SkeletonGroup } from "@/components/common/Skeleton";
import DesignFilter, { EMPTY_FILTERS, type FilterValues } from "@/components/design/DesignFilter";
import DesignMasonry from "@/components/design/DesignMasonry";
import DesignTotalNumber from "@/components/design/DesignTotalNumber";
import { getFilterOptions } from "@/components/design/filter/filterOptions";
import { BOOKMARK_TOAST_DURATION_MS } from "@/components/design-detail/DesignDetailScreen";
import HeartIcon from "@/components/icons/HeartIcon";
import { useDesignFilters } from "@/hooks/useDesignFilters";
import { useDesignLike } from "@/hooks/useDesignLike";
import { useDesigns } from "@/hooks/useDesigns";
import { DEFAULT_IMAGE_SIZE } from "@/hooks/useImageSizes";
import type { Design } from "@/types/design";

type DesignScreenProps = {
  header?: ReactNode;
};

export default function DesignScreen({ header }: DesignScreenProps) {
  const [selection, setSelection] = useState<FilterValues>(EMPTY_FILTERS);
  const filterQuery = useDesignFilters();
  const options = useMemo(() => getFilterOptions(filterQuery.data), [filterQuery.data]);

  // 서버에서 노출하지 않는 필터는 요청에 포함하지 않음
  const applied = useMemo<FilterValues>(
    () => ({
      category: selection.category.filter((code) =>
        options.category.some((item) => item.code === code),
      ),
      shape: selection.shape.filter((code) => options.shape.some((item) => item.code === code)),
      color: selection.color.filter((code) => options.color.some((item) => item.code === code)),
      hashtag: selection.hashtag.filter((code) =>
        options.hashtag.some((item) => item.code === code),
      ),
    }),
    [selection, options],
  );
  const filters = useMemo(
    () => ({
      style: applied.category,
      shape: applied.shape,
      color: applied.color,
      hashtag: applied.hashtag,
    }),
    [applied],
  );
  const {
    data,
    isPending,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useDesigns(filters);

  const { changeLike, pending, error } = useDesignLike();

  // 목록에서 하트로 찜해도 상세처럼 토스트 (key를 바꿔 연속으로 눌러도 애니메이션 처음부터)
  const [toastKey, setToastKey] = useState<number | null>(null);
  const toastTimeout = useRef<number | undefined>(undefined);
  // 화면을 나가면 토스트도 끔 (숨겨진 화면에 상태가 남아 다시 들어왔을 때 또 뜨지 않게)
  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimeout.current);
      setToastKey(null);
    };
  }, []);
  const handleBookmarkChange = (designId: number, liked: boolean) =>
    changeLike(designId, liked, () => {
      window.clearTimeout(toastTimeout.current);
      if (!liked) return setToastKey(null);
      setToastKey(Date.now());
      toastTimeout.current = window.setTimeout(() => setToastKey(null), BOOKMARK_TOAST_DURATION_MS);
    });

  // API의 원본 이미지 크기를 바로 사용
  const designs = useMemo<Design[]>(
    () =>
      (data?.pages.flatMap((page) => page.items) ?? []).map((item) => {
        const validSize = item.image_width > 0 && item.image_height > 0;
        return {
          id: item.designId,
          name: item.name,
          imageUrl: item.designImageUrl || defaultPhoto.src,
          width: validSize ? item.image_width : DEFAULT_IMAGE_SIZE.width,
          height: validSize ? item.image_height : DEFAULT_IMAGE_SIZE.height,
          bookmarked: item.isLiked,
        };
      }),
    [data],
  );

  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchNextPageError) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  return (
    <>
      <DesignFilter
        header={header}
        applied={applied}
        onApply={setSelection}
        filterQuery={filterQuery}
      />
      <DesignTotalNumber total={data?.pages[0]?.totalCount} />
      {isPending ? (
        <SkeletonGroup>
          <div className="px-medium gap-medium2 flex items-start">
            {[
              ["aspect-[3/4]", "aspect-square"],
              ["aspect-square", "aspect-[3/4]"],
            ].map((column, index) => (
              <div key={index} className="gap-medium2 flex min-w-0 flex-1 flex-col">
                {column.map((ratio) => (
                  <div key={ratio} className="relative">
                    <Skeleton className={`${ratio} rounded-medium2! w-full`} />
                    <HeartIcon className="pointer-events-none absolute top-[11.75px] right-[9px] opacity-50" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </SkeletonGroup>
      ) : isError && designs.length === 0 ? (
        <div className="typo-body2-medium py-large text-center text-gray-500">
          <p role="alert">디자인을 불러오지 못했어요</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-2 cursor-pointer underline"
          >
            다시 시도
          </button>
        </div>
      ) : designs.length === 0 ? (
        <p className="typo-body2-medium pb-large pt-[160px] text-center text-gray-500">
          조건에 맞는 디자인이 없어요
        </p>
      ) : (
        <DesignMasonry
          designs={designs}
          onBookmarkChange={handleBookmarkChange}
          bookmarkDisabled={pending}
        />
      )}
      {toastKey !== null && (
        <p
          key={toastKey}
          role="status"
          className="rounded-medium typo-body2-medium pointer-events-none fixed bottom-[calc(76px+max(34px,env(safe-area-inset-bottom))+8px)] left-1/2 z-50 flex h-10 -translate-x-1/2 items-center bg-gray-800 px-4 whitespace-nowrap text-white motion-safe:animate-[toast-fade-out_ease-out_forwards]"
          style={{ animationDuration: `${BOOKMARK_TOAST_DURATION_MS}ms` }}
        >
          찜에 추가되었습니다.
        </p>
      )}
      {error && (
        <p role="alert" className="px-medium typo-body2-medium text-center text-gray-600">
          {error.message}
        </p>
      )}
      <div ref={sentinelRef} aria-hidden="true" />
      {isFetchingNextPage && <LoadingIndicator message="디자인을 더 불러오고 있어요." />}
      {isFetchNextPageError && (
        <button
          type="button"
          className="typo-caption1-medium mx-auto my-3 block cursor-pointer text-gray-600 underline"
          onClick={() => void fetchNextPage()}
        >
          다음 디자인 다시 불러오기
        </button>
      )}
    </>
  );
}
