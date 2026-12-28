/*
 * 사장님 페이지 - 디자이너 등록 (4/4) · 샵 수정 디자이너 탭
 * 디자이너 섹션 - 디자이너 카드 목록 (누르면 수정) + "디자이너 추가" 버튼
 */
"use client";

import Image from "next/image";

import defaultPhoto from "@/assets/images/default_photo.png";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import AddButton from "@/components/owner/AddButton";
import type { ShopDesigner } from "@/components/owner/shopInfo";

type DesignerInfoSectionProps = {
  value: ShopDesigner[];
  /** 디자이너 추가 버튼 → 디자이너 정보 등록 화면으로 */
  onAdd: () => void;
  /** 카드 누르면 → 디자이너 정보 수정 화면으로 */
  onEdit: (id: string) => void;
};

export default function DesignerInfoSection({ value, onAdd, onEdit }: DesignerInfoSectionProps) {
  return (
    <div className="gap-medium flex w-full min-w-0 flex-col">
      {value.map((designer) => (
        <div
          key={designer.id}
          className="rounded-medium2 p-medium gap-medium2 relative flex w-full min-w-0 items-center border border-gray-300 bg-white"
        >
          <span className="rounded-medium relative size-24 shrink-0 overflow-hidden">
            <Image
              src={designer.photo?.src ?? defaultPhoto}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
              unoptimized={!!designer.photo}
            />
          </span>
          <div className="gap-medium flex min-w-0 flex-1 flex-col">
            <div className="gap-small flex flex-col">
              <p className="typo-body1-semibold truncate text-gray-900">{designer.name}</p>
              {designer.intro && (
                <p className="typo-caption1-medium line-clamp-2 break-all text-gray-600">
                  {designer.intro}
                </p>
              )}
            </div>
            {designer.specialties.length > 0 && (
              <ul className="gap-small flex flex-wrap">
                {designer.specialties.map((item) => (
                  <li
                    key={item}
                    className="rounded-small typo-body2-medium max-w-full break-all bg-gray-100 px-2 py-1 text-gray-900"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* after로 카드 전체를 눌리는 영역으로 (button 안에 목록을 넣을 수 없어서) */}
          <button
            type="button"
            aria-label={`${designer.name} 정보 수정`}
            onClick={() => onEdit(designer.id)}
            className="shrink-0 cursor-pointer text-gray-900 after:absolute after:inset-0"
          >
            <NavArrowBackIcon className="rotate-180" />
          </button>
        </div>
      ))}
      <AddButton onClick={onAdd}>디자이너 추가</AddButton>
    </div>
  );
}
