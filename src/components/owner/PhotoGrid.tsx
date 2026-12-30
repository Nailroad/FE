/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 디자인 등록 (3/4)
 * 매장사진 섹션 · 포트폴리오 섹션 - 사진 추가 / 삭제 / 드래그 순서 변경 그리드
 */
"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { useId, useRef } from "react";

import CloseCircleIcon from "@/components/icons/CloseCircleIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import type { ShopPhoto } from "@/components/owner/shopInfo";

type PhotoGridProps = {
  photos: ShopPhoto[];
  /** 사진 선택창에서 고른 파일들 (여러 장) */
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  /** 넘기면 드래그로 순서 변경 가능 */
  onReorder?: (photos: ShopPhoto[]) => void;
  label: string;
  readOnly?: boolean;
};

/**
 * 사진 추가 그리드 (매장 사진 / 포트폴리오 공용)
 * - 맨 앞 점선 + 칸, 뒤로 사진. 한 줄 4칸, 개수 제한 없음
 * - 사진 오른쪽 위 X로 삭제
 */
export default function PhotoGrid({
  photos,
  onAdd,
  onRemove,
  onReorder,
  label,
  readOnly = false,
}: PhotoGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  // dnd-kit 내부 id가 서버 / 브라우저에서 달라지는 것 방지 (처음부터 사진이 있을 때 hydration 경고)
  const dndId = useId();

  const sensors = useSensors(
    // 살짝 움직여야 드래그 시작 → X 버튼 클릭은 그대로 동작
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // 휴대폰: 꾹 눌러야 드래그 → 그냥 쓸면 화면 스크롤
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (readOnly || !onReorder || !over || active.id === over.id) return;
    const from = photos.findIndex((p) => p.id === active.id);
    const to = photos.findIndex((p) => p.id === over.id);
    onReorder(arrayMove(photos, from, to));
  };

  return (
    <div className="gap-x-medium2 gap-y-xlarge grid grid-cols-4">
      <button
        type="button"
        aria-label={`${label} 추가`}
        disabled={readOnly}
        onClick={() => inputRef.current?.click()}
        className="rounded-medium flex aspect-square cursor-pointer items-center justify-center border border-dashed border-gray-400 bg-white text-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <PlusIcon />
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        disabled={readOnly}
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onAdd(files);
          e.target.value = ""; // 같은 사진을 다시 골라도 onChange 되게
        }}
      />
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={photos}
          strategy={rectSortingStrategy}
          disabled={!onReorder || readOnly}
        >
          {photos.map((photo) => (
            <PhotoItem
              key={photo.id}
              photo={photo}
              label={label}
              sortable={!!onReorder && !readOnly}
              readOnly={readOnly}
              onRemove={onRemove}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}

type PhotoItemProps = {
  photo: ShopPhoto;
  label: string;
  sortable: boolean;
  readOnly: boolean;
  onRemove: (id: string) => void;
};

function PhotoItem({ photo, label, sortable, onRemove, readOnly }: PhotoItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.id,
    disabled: !sortable,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      className={`rounded-medium relative aspect-square overflow-hidden select-none [-webkit-touch-callout:none] ${
        sortable ? "cursor-grab" : ""
      } ${isDragging ? "z-10 opacity-80" : ""}`}
    >
      <Image
        src={photo.src}
        alt=""
        fill
        sizes="80px"
        draggable={false}
        className="object-cover"
        unoptimized
      />
      <button
        type="button"
        aria-label={`${label} 삭제`}
        disabled={readOnly}
        onClick={() => onRemove(photo.id)}
        className="absolute top-1 right-[3px] cursor-pointer text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <CloseCircleIcon />
      </button>
    </div>
  );
}
