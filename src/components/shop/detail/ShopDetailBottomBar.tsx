/*
 * 샵 상세 - 아래 고정 바 (찜 + 찜 수, 견적 요청하기)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import HeartIcon from "@/components/icons/HeartIcon";

type ShopDetailBottomBarProps = {
  liked: boolean;
  likeCount: number;
  onLikeChange: (liked: boolean) => void;
};

export default function ShopDetailBottomBar({ liked, likeCount, onLikeChange }: ShopDetailBottomBarProps) {
  const router = useRouter();

  return (
    <>
      {/* 바 높이만큼 자리를 비워 마지막 내용이 바에 가려지지 않게 */}
      <div aria-hidden="true" className="h-[calc(66px+max(34px,env(safe-area-inset-bottom)))] shrink-0" />
      <div className="px-medium py-small gap-medium fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-[480px] items-center border-t-[0.5px] border-gray-300 bg-white pb-[max(34px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? "찜 해제" : "찜하기"}
          onClick={() => onLikeChange(!liked)}
          className="flex w-[41px] shrink-0 cursor-pointer flex-col items-center"
        >
          <HeartIcon active={liked} />
          <span className="typo-caption1-medium text-gray-900">{likeCount.toLocaleString()}</span>
        </button>
        {/* TODO: 견적 요청에 이 샵을 지정 샵으로 미리 선택 */}
        <Button onClick={() => router.push("/quote")} className="flex-1">
          견적 요청하기
        </Button>
      </div>
    </>
  );
}
