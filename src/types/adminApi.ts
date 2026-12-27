import type { AdminShopDetail, AdminShopListItem } from "./admin";
import type {
  AdminDepositItem,
  AdminEstimateDetail,
  AdminEstimateItem,
  AdminEventItem,
  AdminMagazineItem,
  AdminRefundItem,
  AdminReservationDetail,
  AdminReservationItem,
} from "./adminManagement";
import type { DesignFilterItem } from "./design";

export type AdminToken = { accessToken: string; tokenType: string; expiresInSeconds: number };
export type AdminShop = AdminShopListItem & { designCount: number };
export type AdminShopPage = { totalCount: number; shops: AdminShop[] };
export type AdminDesign = {
  designId: number;
  name: string | null;
  designImageUrl: string;
  imageWidth: number;
  imageHeight: number;
  visible: boolean;
};
export type AdminDesigns = { totalCount: number; designs: AdminDesign[] };
export type AdminReviewItem = Omit<AdminDesign, "name" | "visible"> & {
  shopName: string;
  styles: DesignFilterItem[];
  shapes: DesignFilterItem[];
  colors: DesignFilterItem[];
  hashtags: DesignFilterItem[];
};
export type AdminPage<T> = {
  items: T[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
};
export type AdminReviewPage = AdminPage<AdminReviewItem> & {
  pendingCount: number;
  reviewedCount: number;
};
export type ReviewInput = {
  styles: string[];
  shapes: string[];
  colors: string[];
  hashtags: string[];
};
export type RefundItem = Omit<
  AdminRefundItem,
  "bankName" | "accountNumber" | "accountHolder" | "cancelReason"
> & {
  depositPrice: number;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  cancelReason: string | null;
};
export type AdminEventInput = {
  title: string;
  imageKey: string;
  detailImageKeys: string[];
  startDate: string;
  endDate: string;
  displayOrder: number;
  visible: boolean;
  shopId?: number;
};
export type AdminMagazineInput = {
  title: string;
  content: string;
  imageKeys: string[];
  visible?: boolean;
};
export type AdminTreatmentOptions = {
  extensionCount: number | null;
  removalItems: ("GEL" | "EXTENSION")[];
};
export type AdminReservationResponse = AdminReservationDetail &
  AdminTreatmentOptions & {
    imageUrl: string | null;
    extensionRequired: boolean;
    removalType: "NONE" | "SAME_SALON" | "DIFFERENT_SALON";
    customerRequest: string | null;
    rejectReason: string | null;
  };
export type AdminEstimateResponse = AdminEstimateDetail & AdminTreatmentOptions;
export type {
  AdminDepositItem,
  AdminEstimateItem,
  AdminEventItem,
  AdminMagazineItem,
  AdminReservationItem,
  AdminShopDetail,
};
