import { MAX_IMAGE_BYTES } from "@/apis/images";
import type { EstimatePreferredSlot, EstimateRequestFields } from "@/types/estimate";

import type { QuoteDraft, QuoteSchedule } from "./QuoteProvider";
import { addDateDays, todayInKorea } from "./schedule/dateKey";

const removalTypes = { none: "NONE", own: "SAME_SALON", other: "DIFFERENT_SALON" } as const;
const removalItemCodes = { gel: "GEL", extension: "EXTENSION" } as const;
const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

export function validateQuoteImage(file: File) {
  if (!imageTypes.includes(file.type))
    return "JPG, PNG, WEBP, HEIC 또는 HEIF 사진을 선택해 주세요.";
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES)
    return "사진은 한 장에 5MB까지 올릴 수 있어요.";
  return null;
}

/** 시간을 아직 안 고른 상태 (화면엔 안 띄우고 다음 버튼만 막음) */
export const TIME_REQUIRED_MESSAGE = "희망 시간을 선택해 주세요.";

export function validateQuoteSchedule(schedule: QuoteSchedule, today: string) {
  if (schedule.date < addDateDays(today, 1) || schedule.date > addDateDays(today, 14)) {
    return "희망 날짜는 내일부터 14일 후까지 선택해 주세요.";
  }
  if (schedule.time === "any") return null;
  const hours = [...(schedule.hours ?? [])].sort((a, b) => a - b);
  if (schedule.time !== "custom" || hours.length === 0) return TIME_REQUIRED_MESSAGE;
  if (
    hours.some(
      (hour, index) =>
        !Number.isInteger(hour) ||
        hour < 0 ||
        hour > 23 ||
        (index > 0 && hour !== hours[index - 1] + 1),
    )
  ) {
    return "한 날짜는 연속된 시간대로 선택해 주세요.";
  }
  if (hours.at(-1) === 23) return "자정을 종료 시각으로 하는 일정은 아직 요청할 수 없어요.";
  return null;
}

export function toPreferredSlots(
  schedules: QuoteSchedule[],
  today: string,
): EstimatePreferredSlot[] {
  if (
    !schedules.length ||
    schedules.length > 3 ||
    new Set(schedules.map(({ date }) => date)).size !== schedules.length
  ) {
    throw new Error("희망 날짜를 최대 3개까지 선택해 주세요.");
  }
  return schedules.map((schedule) => {
    const error = validateQuoteSchedule(schedule, today);
    if (error) throw new Error(error);
    if (schedule.time === "any") return { date: schedule.date, timeType: "ANY" };
    const hours = [...schedule.hours!].sort((a, b) => a - b);
    const time = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
    return {
      date: schedule.date,
      timeType: "RANGE",
      startTime: time(hours[0]),
      endTime: time(hours[hours.length - 1] + 1),
    };
  });
}

export function estimateRequestFields(draft: QuoteDraft): EstimateRequestFields {
  if (!draft.image || draft.extension === undefined || !draft.removal) {
    throw new Error("디자인과 시술 옵션을 확인해 주세요.");
  }
  if (draft.image.type === "upload") {
    const error = validateQuoteImage(draft.image.file);
    if (error) throw new Error(error);
  }
  if (
    draft.image.type === "design" &&
    (draft.image.designId <= 0 ||
      draft.requestType !== "direct" ||
      draft.shopId !== draft.designShopId)
  ) {
    throw new Error("선택한 디자인을 등록한 샵으로 요청해 주세요.");
  }
  if ((draft.memo ?? "").length > 30) throw new Error("시술 참고사항은 30자 이하로 입력해 주세요.");

  if (
    draft.extension &&
    (!Number.isInteger(draft.extensionCount) ||
      draft.extensionCount! < 1 ||
      draft.extensionCount! > 10)
  ) {
    throw new Error("연장 개수는 1개부터 10개까지 선택해 주세요.");
  }
  if (
    draft.removal !== "none" &&
    (!draft.removalItems?.length || draft.removalItems.some((item) => !(item in removalItemCodes)))
  ) {
    throw new Error("제거할 항목을 선택해 주세요.");
  }
  const common = {
    extensionRequired: draft.extension,
    extensionCount: draft.extension ? draft.extensionCount : undefined,
    removalType: removalTypes[draft.removal],
    removalItems:
      draft.removal === "none"
        ? undefined
        : [...new Set(draft.removalItems)].map((item) => removalItemCodes[item]),
    customerRequest: draft.memo?.trim(),
    preferredSlots: toPreferredSlots(draft.schedules ?? [], todayInKorea()),
  };

  if (draft.requestType === "direct" && Number.isSafeInteger(draft.shopId) && draft.shopId! > 0) {
    return { ...common, requestType: "SINGLE", shopId: draft.shopId! };
  }

  if (
    draft.requestType === "multi" &&
    draft.region &&
    draft.radiusKm &&
    [0.5, 1, 1.5].includes(draft.radiusKm) &&
    Number.isFinite(draft.region.lat) &&
    Math.abs(draft.region.lat) <= 90 &&
    Number.isFinite(draft.region.lng) &&
    Math.abs(draft.region.lng) <= 180 &&
    !!draft.region.address.trim() &&
    draft.region.address.length <= 255
  ) {
    const shopIds = draft.shopIds ?? [];
    if (
      shopIds.length > 0 &&
      shopIds.length <= 30 &&
      new Set(shopIds).size === shopIds.length &&
      shopIds.every((id) => Number.isSafeInteger(id) && id > 0)
    ) {
      return {
        ...common,
        requestType: "REGION",
        shopIds,
        latitude: draft.region.lat,
        longitude: draft.region.lng,
        selectedLocation: draft.region.address,
        radiusKm: draft.radiusKm,
      };
    }
  }

  throw new Error("요청할 샵을 확인해 주세요.");
}
