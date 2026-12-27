/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 샵 수정 기본 정보 탭
 * 섹션 모음 - 매장사진 / 영업정보 / 영업시간 / 사장님 연락처 / 매장 연락처 /
 * 매장 소개 / 이벤트 / 편의시설 / 위치정보
 */
"use client";

import { useState } from "react";

import AddButton from "@/components/owner/AddButton";
import BusinessHoursField from "@/components/owner/basic/BusinessHoursField";
import BusinessHoursSheet, { type HoursTarget } from "@/components/owner/basic/BusinessHoursSheet";
import EventCard from "@/components/owner/basic/EventCard";
import EventSheet from "@/components/owner/basic/EventSheet";
import FacilityPicker from "@/components/owner/basic/FacilityPicker";
import LocationInfo from "@/components/owner/basic/LocationInfo";
import PhotoGrid from "@/components/owner/PhotoGrid";
import { type ShopBasicInfo, WEEK_DAYS } from "@/components/owner/shopInfo";
import OptionButtons from "@/components/quote/OptionButtons";
import type { DayOfWeek } from "@/types/shop";
import { formatPhone } from "@/utils/formatPhone";

const FIELD =
  "rounded-medium typo-body2-medium p-small2 w-full border border-gray-300 focus:outline-none";

const OPEN_OPTIONS = [
  { value: "open", label: "영업중" },
  { value: "closed", label: "휴무중" },
] as const;

type BasicInfoSectionProps = {
  value: ShopBasicInfo;
  onChange: (value: ShopBasicInfo) => void;
  photosReadOnly?: boolean;
};

/** 샵 정보 기본 정보 섹션 (등록 1/4 · 수정 기본 정보 탭 공용) */
export default function BasicInfoSection({
  value,
  onChange,
  photosReadOnly = false,
}: BasicInfoSectionProps) {
  const [eventSheetOpen, setEventSheetOpen] = useState(false);
  // 열 때마다 이벤트 시트 입력값 초기화
  const [eventSheetKey, setEventSheetKey] = useState(0);
  // 영업시간 시트로 연 칸 (요일 + 오픈 / 마감)
  const [hoursTarget, setHoursTarget] = useState<(HoursTarget & { day: DayOfWeek }) | null>(null);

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
          readOnly={photosReadOnly}
        />
        {photosReadOnly && (
          <p className="typo-caption1-medium text-gray-600">
            기존 사진 수정은 서버 사진 정보가 제공된 후 가능해요.
          </p>
        )}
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
        <BusinessHoursField
          hours={value.hours}
          onEdit={(day, kind) =>
            setHoursTarget({
              day,
              kind,
              dayLabel: WEEK_DAYS.find((item) => item.day === day)?.label ?? "",
            })
          }
        />
        <BusinessHoursSheet
          target={hoursTarget}
          value={hoursTarget ? value.hours[hoursTarget.day] : undefined}
          onClose={() => setHoursTarget(null)}
          onSubmit={(dayHours) => {
            if (hoursTarget) {
              onChange({ ...value, hours: { ...value.hours, [hoursTarget.day]: dayHours } });
            }
            setHoursTarget(null);
          }}
        />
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
            onChange({ ...value, storePhone: e.target.value.replace(/\D/g, "").slice(0, 12) })
          }
          placeholder="매장 연락처를 입력해주세요"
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
            maxLength={200}
            placeholder="매장을 소개해주세요"
            className="rounded-medium typo-body2-medium p-medium h-[104px] w-full resize-none border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none"
          />
          <span className="typo-caption1-medium text-gray-500">{value.intro.length}/200</span>
        </div>
      </section>

      <section className="gap-medium flex flex-col">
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
        <AddButton
          onClick={() => {
            setEventSheetKey((k) => k + 1);
            requestAnimationFrame(() => setEventSheetOpen(true));
          }}
        >
          이벤트 추가
        </AddButton>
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
