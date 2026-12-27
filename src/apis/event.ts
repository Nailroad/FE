import type { EventBanner, EventDetail } from "@/types/event";

import { apiGet } from "./client";

/** 공개 이벤트 목록은 홈 배너 노출 순서대로 내려옴 */
export function getEvents() {
  return apiGet<EventBanner[]>("/api/v1/events");
}

export function getEvent(eventId: number) {
  return apiGet<EventDetail>(`/api/v1/events/${eventId}`);
}
