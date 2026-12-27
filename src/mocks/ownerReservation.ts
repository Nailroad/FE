import type { OwnerReservationDetail, OwnerReservationListItem } from "@/types/ownerMatching";

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_OWNER_DEPOSIT_RESERVATION: OwnerReservationDetail = {
  reservationId: -11001,
  status: "DEPOSIT_PENDING",
  customerName: "예시",
  customerPhone: null,
  imageUrl: null,
  extensionRequired: false,
  extensionCount: null,
  removalType: "NONE",
  removalItems: [],
  startsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  designerName: null,
  price: 60000,
  durationMinutes: 60,
  customerRequest: null,
  depositDueAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  cancelledBy: null,
  cancelReason: null,
};

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_OWNER_RESERVATIONS: OwnerReservationListItem[] = [
  {
    reservationId: MOCK_OWNER_DEPOSIT_RESERVATION.reservationId,
    status: MOCK_OWNER_DEPOSIT_RESERVATION.status,
    customerName: MOCK_OWNER_DEPOSIT_RESERVATION.customerName,
    imageUrl: MOCK_OWNER_DEPOSIT_RESERVATION.imageUrl,
    startsAt: MOCK_OWNER_DEPOSIT_RESERVATION.startsAt,
    updatedAt: new Date().toISOString(),
  },
];
