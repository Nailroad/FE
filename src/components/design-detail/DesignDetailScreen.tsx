"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import TopBar from "@/components/common/TopBar";
import HeartIcon from "@/components/icons/HeartIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

export const BOOKMARK_TOAST_DURATION_MS = 2000;

type DesignColor = {
  name: string;
  hex: string;
};

type DesignDetailScreenProps = {
  designId: number;
  designImageUrl: string;
  designName?: string | null;
  categories: string[];
  shapes: string[];
  colors: DesignColor[];
  hashtags: string[];
  bookmarked: boolean;
  likeCount: number;
  bookmarkDisabled: boolean;
  bookmarkError?: string;
  onBookmarkClick: () => void;
  showBookmarkToast: boolean;
  shop: {
    id: number;
    name: string;
    address: string;
    profileImage: Parameters<typeof Image>[0]["src"];
  };
};

export default function DesignDetailScreen({
  designId,
  designImageUrl,
  designName,
  categories,
  shapes,
  colors,
  hashtags,
  bookmarked,
  likeCount,
  bookmarkDisabled,
  bookmarkError,
  onBookmarkClick,
  showBookmarkToast,
  shop,
}: DesignDetailScreenProps) {
  const router = useRouter();

  return (
    <main className="bg-gray-0 min-h-[var(--app-height)] pb-[calc(84px+max(34px,env(safe-area-inset-bottom)))]">
      <TopBar
        left={
          <button
            type="button"
            aria-label="이전 페이지"
            onClick={() => router.back()}
            className="cursor-pointer"
          >
            <NavArrowBackIcon />
          </button>
        }
      />

      <div className="gap-xlarge flex flex-col pt-2">
        <section className="px-medium gap-medium2 flex flex-col">
          <div className="rounded-medium2 relative h-[280px] overflow-hidden bg-gray-200">
            <Image
              src={designImageUrl}
              alt={designName?.trim() || "선택한 네일 디자인"}
              fill
              sizes="(max-width: 480px) calc(100vw - 32px), 448px"
              className="object-cover"
              priority
              // S3 서명 URL은 주소가 계속 바뀌어 Vercel 이미지 최적화 한도를 소모함 → S3에서 바로 받음
              unoptimized
            />
          </div>

          <button
            type="button"
            disabled={shop.id <= 0}
            onClick={() => router.push(`/shop/${shop.id}`)}
            className="rounded-medium2 p-medium flex w-full items-center justify-between gap-2 bg-gray-100 text-left enabled:cursor-pointer"
          >
            <div className="gap-medium flex min-w-0 items-start">
              <Image
                src={shop.profileImage}
                alt=""
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-full object-cover"
              />
              <div className="flex flex-col gap-0.5">
                <strong className="typo-body2-semibold text-gray-900">{shop.name}</strong>
                <span className="typo-caption1-medium text-gray-600">{shop.address}</span>
              </div>
            </div>
            <NavArrowBackIcon className="shrink-0 rotate-180" />
          </button>
        </section>

        <section className="gap-large flex flex-col">
          <h1 className="px-medium typo-heading1-semibold text-gray-900">디자인 정보</h1>
          <div className="px-medium gap-xlarge flex flex-col">
            <DetailRow title="카테고리" values={categories} />
            <DetailRow title="쉐입" values={shapes} />
            <DetailRow title="컬러" values={colors} />
            <DetailRow title="해시태그" values={hashtags} />
          </div>
        </section>
      </div>

      <div className="bg-gray-0 fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] pb-[max(34px,env(safe-area-inset-bottom))]">
        <div
          role="status"
          className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2"
        >
          {bookmarkError && (
            <p
              role="alert"
              className="rounded-medium typo-body2-medium bg-gray-800 px-4 py-2 text-white"
            >
              {bookmarkError}
            </p>
          )}
          {showBookmarkToast && !bookmarkError && (
            <p
              className="rounded-medium typo-body2-medium flex h-10 items-center bg-gray-800 px-4 whitespace-nowrap text-white motion-safe:animate-[toast-fade-out_ease-out_forwards]"
              style={{ animationDuration: `${BOOKMARK_TOAST_DURATION_MS}ms` }}
            >
              찜에 추가되었습니다.
            </p>
          )}
        </div>
        <div className="px-medium flex items-center gap-2 border-t-[0.5px] border-gray-300 py-2">
          <button
            type="button"
            aria-label={bookmarked ? "찜 해제" : "찜하기"}
            aria-pressed={bookmarked}
            disabled={bookmarkDisabled}
            onClick={onBookmarkClick}
            className="flex w-[41px] shrink-0 cursor-pointer flex-col items-center justify-center"
          >
            <HeartIcon active className={bookmarked ? undefined : "[&>path]:fill-gray-900/24"} />
            <span className="typo-caption1-medium text-gray-900" aria-hidden="true">
              {likeCount}
            </span>
          </button>
          <Button
            disabled={designId < 0}
            onClick={() => router.push(`/quote?designId=${designId}`)}
            className="h-[50px]! flex-1"
          >
            견적 요청하기
          </Button>
        </div>
      </div>
    </main>
  );
}

function DetailRow({ title, values }: { title: string; values: (string | DesignColor)[] }) {
  return (
    <div className="grid min-h-9 grid-cols-[56px_minmax(0,1fr)] items-start gap-5">
      <h2 className="typo-body1-medium pt-1 text-gray-900">{title}</h2>
      <div className="gap-medium flex flex-wrap">
        {values.map((value, index) => {
          const color = typeof value === "string" ? null : value;
          const label = typeof value === "string" ? value : value.name;

          return (
            <span
              key={`${label}-${index}`}
              className="rounded-medium typo-body2-medium flex max-w-full items-center gap-1 border border-gray-300 px-2 py-1.5 text-gray-900"
            >
              {color && (
                <i
                  aria-hidden="true"
                  className="size-4 shrink-0 rounded-full"
                  style={{ background: color.hex }}
                />
              )}
              <span className="min-w-0 wrap-anywhere">{label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
