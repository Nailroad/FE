"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef } from "react";

import CameraIcon from "@/components/icons/CameraIcon";
import ImageUploadIcon from "@/components/icons/ImageUploadIcon";

type QuoteImageBoxProps = {
  /** 보여줄 사진 (없으면 업로드 칸) */
  src?: string | StaticImageData;
  /** 사진을 불러오는 중 (디자인 사진). 회색 칸만 보여줌 */
  loading?: boolean;
  /** 사진을 불러오지 못함 (디자인 사진). 안내 + 다시 시도 */
  error?: boolean;
  onRetry?: () => void;
  /** 사진을 골랐을 때 */
  onFileSelect: (file: File) => void;
};

/**
 * 견적 사진 칸 (343 × 280, 모서리 12)
 * - 사진 있음: 사진 + 오른쪽 위 "이미지 변경"
 * - 사진 없음: 회색 업로드 칸 (누르면 사진 선택)
 * - 둘 다 숨겨진 <input type="file">을 눌러서 휴대폰 사진 선택창을 엶
 */
export default function QuoteImageBox({
  src,
  loading = false,
  error = false,
  onRetry,
  onFileSelect,
}: QuoteImageBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const openPicker = () => inputRef.current?.click();

  return (
    <div className="rounded-medium2 relative h-[280px] w-full overflow-hidden bg-[#eaeaea]">
      {loading ? (
        <div className="size-full animate-pulse" aria-busy="true" aria-label="사진 불러오는 중" />
      ) : error ? (
        <div className="gap-medium2 flex size-full flex-col items-center justify-center">
          <p className="typo-body2-medium text-gray-600">사진을 불러오지 못했어요</p>
          <button
            type="button"
            onClick={onRetry}
            className="typo-body2-semibold cursor-pointer text-gray-900 underline"
          >
            다시 시도
          </button>
        </div>
      ) : src ? (
        <>
          <Image
            src={src}
            alt="견적 요청할 네일 디자인"
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="object-cover"
            // S3 서명 URL / 직접 올린 사진(blob:)은 최적화 없이 바로 표시
            unoptimized
          />
          <button
            type="button"
            onClick={openPicker}
            className="rounded-small typo-caption1-medium absolute top-3 right-3 flex cursor-pointer items-center gap-1 bg-white/70 px-2 py-1 text-gray-900"
          >
            <CameraIcon size={16} />
            이미지 변경
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          aria-label="이미지 업로드"
          className="rounded-medium2 flex size-full cursor-pointer items-center justify-center border border-gray-200 bg-gray-50 text-gray-500"
        >
          <ImageUploadIcon />
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFileSelect(file);
          e.target.value = ""; // 같은 사진을 다시 골라도 onChange가 오도록 비움
        }}
      />
    </div>
  );
}
