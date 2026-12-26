/*
 * 사장님 페이지 - 디자인 등록 (3/4) · 샵 수정 디자인 탭
 * 포트폴리오 섹션 - 사진 추가 / 삭제 / 드래그 순서 변경 그리드
 */
"use client";

import PhotoGrid from "@/components/owner/PhotoGrid";
import type { ShopPhoto } from "@/components/owner/shopInfo";

type DesignInfoSectionProps = {
  value: ShopPhoto[];
  onChange: (value: ShopPhoto[]) => void;
  readOnly?: boolean;
};

export default function DesignInfoSection({
  value,
  onChange,
  readOnly = false,
}: DesignInfoSectionProps) {
  const addPhotos = (files: File[]) =>
    onChange([
      ...value,
      ...files.map((file) => ({ id: crypto.randomUUID(), src: URL.createObjectURL(file), file })),
    ]);

  const removePhoto = (id: string) => {
    const photo = value.find((p) => p.id === id);
    if (photo?.file) URL.revokeObjectURL(photo.src);
    onChange(value.filter((p) => p.id !== id));
  };

  return (
    <PhotoGrid
      photos={value}
      onAdd={addPhotos}
      onRemove={removePhoto}
      onReorder={onChange}
      label="포트폴리오"
      readOnly={readOnly}
    />
  );
}
