import historyImage from "./history.png";
import reviewImage from "./review.png";

export const mockTreatments = [1, 2, 3].map((id) => ({
  id: String(id),
  shopName: "손샘물",
  address: "서대문구 이대로 21",
  appointment: "11월 7일 15:00시",
  priceLabel: "60,000원",
  historyImage,
  reviewImage,
}));
