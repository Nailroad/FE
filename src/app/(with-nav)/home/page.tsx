import HomeScreen, { type HomeNailItem } from "@/components/home/HomeScreen";
import nail1 from "@/mocks/home/nail-1.png";
import nail3 from "@/mocks/home/nail-3.png";
import nail4 from "@/mocks/home/nail-4.png";

const nailItems: HomeNailItem[] = [
  { id: "nail-1", title: "시럽 네일", imageSrc: nail1, href: "/design/nail-1" },
  { id: "nail-2", title: "시럽 네일", imageSrc: nail1, href: "/design/nail-2" },
  { id: "nail-3", title: "글리터 네일", imageSrc: nail3, href: "/design/nail-3" },
  { id: "nail-4", title: "데일리 네일", imageSrc: nail4, href: "/design/nail-4" },
];

export default function HomePage() {
  // 인증 연동 전에는 비로그인 상태로 표시합니다.
  return <HomeScreen nailItems={nailItems} />;
}
