import historyImage from "./history.png";
import reviewImage from "./review.png";

export const mockTreatments = [1, 2, 3].map((id) => {
  const date = `10월 ${30 - id}일`;
  const time = "15:30";
  const price = 60000;
  return {
    id: String(id),
    shopName: "손샘물",
    address: "서대문구 이대로 21",
    year: 2026,
    date,
    time,
    price,
    appointment: `${date} ${time}`,
    priceLabel: `${price.toLocaleString("ko-KR")}원`,
    historyImage,
    reviewImage,
  };
});
