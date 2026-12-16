/*
 * 사장님 페이지 - 샵 정보 등록 1/4 · 샵 수정 '기본 정보' 탭
 * 기본 정보 섹션 전체: 매장사진 ~ 위치정보 입력 칸 모음
 */
"use client";

import { useState } from "react";

import PlusIcon from "@/components/icons/PlusIcon";
import BusinessHoursField from "@/components/owner/basic/BusinessHoursField";
import EventCard from "@/components/owner/basic/EventCard";
import EventSheet from "@/components/owner/basic/EventSheet";
import FacilityPicker from "@/components/owner/basic/FacilityPicker";
import LocationInfo from "@/components/owner/basic/LocationInfo";
import PhotoGrid from "@/components/owner/PhotoGrid";
import type { ShopBasicInfo } from "@/components/owner/shopInfo";
import OptionButtons from "@/components/quote/OptionButtons";
import { formatPhone } from "@/utils/formatPhone";

// TODO: 입력칸 패딩 규격 (영업시간 칸과 같게 12px)
const FIELD =
  "rounded-medium typo-body2-medium p-small2 w-full border border-gray-300 focus:outline-none";

const OPEN_OPTIONS = [
  { value: "open", label: "영업중" },
  { value: "closed", label: "휴무중" },
] as const;

type BasicInfoSectionProps = {
  value: ShopBasicInfo;
  onChange: (value: ShopBasicInfo) => void;
};

/** 샵 정보 기본 정보 섹션 (등록 1/4 · 수정 기본 정보 탭 공용) */
export default function BasicInfoSection({ value, onChange }: BasicInfoSectionProps) {
  const [eventSheetOpen, setEventSheetOpen] = useState(false);
  // 열 때마다 이벤트 시트 입력값 초기화
  const [eventSheetKey, setEventSheetKey] = useState(0);

  const addPhotos = (files: File[]) =>
    onChange({
      ...value,
      photos: [
        ...value.photos,
        ...files.map((file) => ({
          id: crypto.randomUUID(),
          src: URL.createObjectURL(file),
          file,
        })),
      ],
    });

  const removePhoto = (id: string) => {
    const photo = value.photos.find((p) => p.id === id);
    if (photo?.file) URL.revokeObjectURL(photo.src); // 새로 올린 사진의 미리보기 정리
    onChange({ ...value, photos: value.photos.filter((p) => p.id !== id) });
  };

  return (
    <div className="gap-xlarge flex flex-col">
      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">매장사진</h2>
        <PhotoGrid
          photos={value.photos}
          onAdd={addPhotos}
          onRemove={removePhoto}
          label="매장사진"
        />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">영업정보</h2>
        <OptionButtons
          options={OPEN_OPTIONS}
          selected={value.isOpen === undefined ? [] : [value.isOpen ? "open" : "closed"]}
          onSelect={(v) => onChange({ ...value, isOpen: v === "open" })}
        />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">영업시간</h2>
        {/* TODO: 8444 시트 연결 + 설정 전 / 모든 요일 같을 때 문구 */}
        <BusinessHoursField label="요일별 영업시간 설정됨" onClick={() => {}} />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">사장님 연락처</h2>
        {/* 수정 불가라 입력칸 대신 글자로 (포커스 / 커서 없음) */}
        <p className={`${FIELD} cursor-default bg-gray-50 text-gray-500 select-none`}>
          {value.ownerPhone}
        </p>
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">
          <label htmlFor="store-phone">매장 연락처</label>
        </h2>
        <input
          id="store-phone"
          type="tel"
          inputMode="numeric"
          value={formatPhone(value.storePhone)}
          // 저장은 숫자만, 보여줄 때만 하이픈
          onChange={(e) =>
            onChange({ ...value, storePhone: e.target.value.replace(/\D/g, "").slice(0, 11) })
          }
          placeholder="010-1234-5678"
          className={`${FIELD} bg-white text-gray-900 placeholder:text-gray-500`}
        />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">
          <label htmlFor="store-intro">매장 소개</label>
        </h2>
        <div className="gap-small flex flex-col items-end">
          <textarea
            id="store-intro"
            value={value.intro}
            onChange={(e) => onChange({ ...value, intro: e.target.value })}
            // TODO: 실제 안내 문구
            placeholder="매장을 소개해주세요"
            className="rounded-medium typo-body2-medium p-medium h-[104px] w-full resize-none border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none"
          />
          {/* 글자 수 제한 없음, 현재 글자 수만 */}
          <span className="typo-caption1-medium text-gray-500">{value.intro.length}</span>
        </div>
      </section>

      <section className="gap-medium flex flex-col">
        {/* TODO: "(선택)" 규격 */}
        <h2 className="typo-body1-semibold text-gray-900">
          이벤트 <span className="typo-body2-medium text-gray-500">(선택)</span>
        </h2>
        {value.events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onRemove={() =>
              onChange({ ...value, events: value.events.filter((e) => e.id !== event.id) })
            }
          />
        ))}
        <button
          type="button"
          onClick={() => {
            setEventSheetKey((k) => k + 1);
            requestAnimationFrame(() => setEventSheetOpen(true));
          }}
          className="rounded-medium2 gap-medium typo-body1-semibold flex w-full cursor-pointer items-center justify-center border border-gray-300 bg-white py-3.5 text-gray-900"
        >
          <PlusIcon size={20} />
          이벤트 추가
        </button>
        <EventSheet
          key={eventSheetKey}
          open={eventSheetOpen}
          onClose={() => setEventSheetOpen(false)}
          onSubmit={(event) => {
            onChange({ ...value, events: [...value.events, event] });
            setEventSheetOpen(false);
          }}
        />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">편의시설</h2>
        <FacilityPicker
          selected={value.facilities}
          onChange={(facilities) => onChange({ ...value, facilities })}
        />
      </section>

      <section className="gap-medium flex flex-col">
        <h2 className="typo-body1-semibold text-gray-900">위치정보</h2>
        <LocationInfo location={value.location} />
      </section>
    </div>
  );
}
