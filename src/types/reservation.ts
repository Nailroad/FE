export type ReservationStatus =
  | "REQUESTED"
  | "DEPOSIT_PENDING"
  | "DEPOSIT_CONFIRMED"
  | "CONFIRMED"
  | "REJECTED"
  | "CHANGE_REQUESTED"
  | "CHANGED"
  | "CANCELLED"
  | "CANCELLED_UNPAID"
  | "COMPLETED";

export type RemovalType = "NONE" | "SAME_SALON" | "DIFFERENT_SALON";

export type ReservationDeposit = {
  price: number;
  dueAt: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
};

type ReservationSummary = {
  reservationId: number;
  status: ReservationStatus;
  shopName: string;
  imageUrl: string | null;
  startsAt: string;
};

export type CurrentReservation = ReservationSummary & {
  durationMinutes: number;
  deposit: ReservationDeposit | null;
};

export type PastReservation = ReservationSummary & {
  shopAddress: string | null;
  price: number;
  isReviewed: boolean;
};

export type ReservationDetail = CurrentReservation & {
  extensionRequired: boolean;
  removalType: RemovalType;
  customerRequest: string | null;
  cancelledBy: "CUSTOMER" | "OWNER" | "ADMIN" | "SYSTEM" | null;
  cancelReason: string | null;
  refundable: boolean;
};

export type ReservationPage = {
  items: PastReservation[];
  nextCursor: number | null;
};

export type CreateReservationRequest = {
  estimateScheduleId: number;
  startsAt: string;
};

export type RefundAccountRequest = {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
};

export type CreateReviewRequest = {
  rating: number;
  content: string;
  imageKeys: string[];
};
