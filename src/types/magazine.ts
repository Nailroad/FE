export type MagazineListItem = {
  magazineId: number;
  title: string;
  imageUrl: string;
};

export type MagazineListResponse = {
  items: MagazineListItem[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
};

export type MagazineDetail = {
  magazineId: number;
  title: string;
  content: string;
  imageUrls: string[];
};
