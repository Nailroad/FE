export type DesignLikeItem = {
  designId: number;
  designImageUrl: string | null;
  image_width: number | null;
  image_height: number | null;
};

export type ShopLikeItem = {
  shopId: number;
  shopName: string;
  shopImageUrl: string | null;
  shopAddress: string | null;
};

export type LikePage<T> = {
  items: T[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
  totalCount: number;
};
