"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import LoadingIndicator from "@/components/common/LoadingIndicator";
import { getColorSwatch } from "@/components/design/filter/filterOptions";
import { useDesignDetail } from "@/hooks/useDesignDetail";
import { useDesignLike } from "@/hooks/useDesignLike";

import DesignDetailScreen, { BOOKMARK_TOAST_DURATION_MS } from "./DesignDetailScreen";

type DesignDetailContainerProps = {
  designId: number;
};

export default function DesignDetailContainer({ designId }: DesignDetailContainerProps) {
  const { data, isPending, isError, refetch } = useDesignDetail(designId);
  const { changeLike, pending, error } = useDesignLike();
  const bookmarked = data?.isLiked ?? false;
  const [toastDesignId, setToastDesignId] = useState<number | null>(null);
  const toastTimeout = useRef<number | undefined>(undefined);

  // 화면을 나가면 토스트도 끔 (Next가 화면을 숨겨 두면 타이머만 취소되고 상태가 남아,
  // 다시 들어왔을 때 토스트가 또 뜨던 문제)
  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimeout.current);
      setToastDesignId(null);
    };
  }, []);

  function handleBookmarkClick() {
    const nextBookmarked = !bookmarked;
    changeLike(designId, nextBookmarked, () => {
      window.clearTimeout(toastTimeout.current);
      setToastDesignId(nextBookmarked ? designId : null);
      if (nextBookmarked) {
        toastTimeout.current = window.setTimeout(
          () => setToastDesignId(null),
          BOOKMARK_TOAST_DURATION_MS,
        );
      }
    });
  }

  if (isPending) {
    return (
      <StatusMessage>
        <LoadingIndicator message="디자인 정보를 불러오는 중이에요." />
      </StatusMessage>
    );
  }

  if (isError || !data) {
    return (
      <StatusMessage>
        <p>디자인 정보를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="typo-body2-semibold text-gray-900 underline"
        >
          다시 시도
        </button>
      </StatusMessage>
    );
  }

  const colors = data.colors.map((color) => ({ name: color.label, hex: getColorSwatch(color) }));

  return (
    <DesignDetailScreen
      designId={designId}
      designImageUrl={data.designImageUrl || defaultPhoto.src}
      designName={data.name}
      categories={data.styles.map((item) => item.label)}
      shapes={data.shapes.map((item) => item.label)}
      colors={colors}
      hashtags={data.hashtags.map((item) => item.label)}
      bookmarked={bookmarked}
      likeCount={data.likeCount}
      bookmarkDisabled={pending || designId < 0}
      bookmarkError={error?.message}
      onBookmarkClick={handleBookmarkClick}
      showBookmarkToast={bookmarked && toastDesignId === designId}
      shop={{
        id: data.shopId,
        name: data.shopName,
        address: data.shopAddress || "주소 정보 없음",
        profileImage: defaultPhoto,
      }}
    />
  );
}

function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <main className="bg-gray-0 px-medium typo-body2-medium flex min-h-[var(--app-height)] flex-col items-center justify-center gap-3 text-gray-600">
      {children}
    </main>
  );
}
