/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 이벤트 섹션 - 추가한 이벤트 카드 한 개 (이름 + 할인, 설명, 삭제)
 */

import CloseIcon from "@/components/icons/CloseIcon";
import TicketIcon from "@/components/icons/TicketIcon";
import type { ShopEvent } from "@/components/owner/shopInfo";

type EventCardProps = {
  event: ShopEvent;
  onRemove: () => void;
};

/** 저장한 이벤트 한 줄: 이름 + 할인(10% / 5,000원), 설명, X로 삭제 */
export default function EventCard({ event, onRemove }: EventCardProps) {
  const discount =
    event.discountType === "percent"
      ? `${event.discount}%`
      : `${event.discount.toLocaleString()}원`;

  return (
    <div className="rounded-medium p-small gap-medium flex items-center border border-gray-300 bg-white">
      <TicketIcon className="shrink-0 text-gray-600" />
      <div className="gap-small flex min-w-0 flex-1 flex-col">
        <p className="typo-body2-semibold truncate text-gray-900">
          {event.name} {discount}
        </p>
        {event.description && (
          <p className="typo-caption1-semibold truncate text-gray-600">{event.description}</p>
        )}
      </div>
      <button
        type="button"
        aria-label={`${event.name} 이벤트 삭제`}
        onClick={onRemove}
        className="flex size-5 shrink-0 cursor-pointer items-center justify-center text-gray-600"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
