import HomeScreen, { type HomeBanner, type HomeNailItem } from "@/components/home/HomeScreen";
import banner1 from "@/mocks/home/banner-1.png";
import banner from "@/mocks/home/banner-2.png";
import nail1 from "@/mocks/home/nail-1.png";
import nail3 from "@/mocks/home/nail-3.png";
import nail4 from "@/mocks/home/nail-4.png";

const banners: HomeBanner[] = [
  {
    id: "pink-holiday-preview",
    title: "핑크 홀리데이",
    imageSrc: banner1,
    imageCrop: "cover",
    href: "/banner/pink-holiday-preview",
  },
  {
    id: "pink-holiday",
    eyebrow: "PINK HOLIDAY",
    title: "올겨울 가장 사랑스러운\n핑크 네일",
    description: "나만의 핑크를 찾아보세요.",
    imageSrc: banner,
    imageCrop: "zoomed",
    href: "/banner/pink-holiday",
  },
];

const nailItems: HomeNailItem[] = [
  { id: "nail-1", title: "시럽 네일", imageSrc: nail1, href: "/design/nail-1" },
  { id: "nail-2", title: "시럽 네일", imageSrc: nail1, href: "/design/nail-2" },
  { id: "nail-3", title: "글리터 네일", imageSrc: nail3, href: "/design/nail-3" },
  { id: "nail-4", title: "데일리 네일", imageSrc: nail4, href: "/design/nail-4" },
];

export default function HomePage() {
  // 인증 연동 전에는 비로그인 상태로 표시합니다.
  return <HomeScreen banners={banners} nailItems={nailItems} />;
}
