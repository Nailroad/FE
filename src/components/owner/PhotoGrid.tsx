/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 디자인 등록 (3/4)
 * 매장사진 섹션 · 포트폴리오 섹션 - 사진 추가 / 삭제 그리드
 */
"use client";

import Image from "next/image";
import { useRef } from "react";

import CloseCircleIcon from "@/components/icons/CloseCircleIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import type { ShopPhoto } from "@/components/owner/shopInfo";

type PhotoGridProps = {
  photos: ShopPhoto[];
  /** 사진 선택창에서 고른 파일들 (여러 장) */
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  label: string;
};

/**
 * 사진 추가 그리드 (매장 사진 / 포트폴리오 공용)
 * - 맨 앞 점선 + 칸, 뒤로 사진. 한 줄 4칸, 개수 제한 없음
 * - 사진 오른쪽 위 X로 삭제
 */
export default function PhotoGrid({ photos, onAdd, onRemove, label }: PhotoGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="gap-x-medium2 gap-y-xlarge grid grid-cols-4">
      <button
        type="button"
        aria-label={`${label} 추가`}
        onClick={() => inputRef.current?.click()}
        className="rounded-medium flex aspect-square cursor-pointer items-center justify-center border border-dashed border-gray-400 bg-white text-gray-500"
      >
        <PlusIcon />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onAdd(files);
          e.target.value = ""; // 같은 사진을 다시 골라도 onChange 되게
        }}
      />
      {photos.map((photo) => (
        <div key={photo.id} className="rounded-medium relative aspect-square overflow-hidden">
          <Image src={photo.src} alt="" fill sizes="80px" className="object-cover" unoptimized />
          <button
            type="button"
            aria-label={`${label} 삭제`}
            onClick={() => onRemove(photo.id)}
            className="absolute top-1 right-[3px] cursor-pointer text-gray-900"
          >
            <CloseCircleIcon />
          </button>
        </div>
      ))}
    </div>
  );
}
