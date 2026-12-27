export type EventBanner = {
  eventId: number;
  imageUrl: string;
  shopId: number | null;
};

export type EventDetail = {
  eventId: number;
  title: string;
  imageUrl: string;
  detailImageUrls: string[];
  startDate: string;
  endDate: string;
};
