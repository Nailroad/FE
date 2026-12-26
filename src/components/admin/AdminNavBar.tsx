import Link from "next/link";

import AiReviewIcon from "@/components/icons/AiReviewIcon";
import BookOpenIcon from "@/components/icons/BookOpenIcon";
import DesignIcon from "@/components/icons/DesignIcon";
import PictureAlbumIcon from "@/components/icons/PictureAlbumIcon";
import ShopIcon from "@/components/icons/ShopIcon";
import WalletIcon from "@/components/icons/WalletIcon";

const ITEMS = [
  { label: "샵 승인", href: "/admin/shops", Icon: ShopIcon },
  { label: "포트폴리오", Icon: PictureAlbumIcon },
  { label: "AI 검수", Icon: AiReviewIcon },
  { label: "예약금", Icon: WalletIcon },
  { label: "콘텐츠", Icon: BookOpenIcon },
  { label: "관리", Icon: DesignIcon },
] as const;

export default function AdminNavBar() {
  const itemClass =
    "typo-caption2-medium flex h-14 flex-col items-center justify-center gap-1 whitespace-nowrap";

  return (
    <nav
      aria-label="관리자 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] border-t border-gray-200 bg-white pb-[max(8px,env(safe-area-inset-bottom))]"
    >
      <ul className="grid grid-cols-6">
        {ITEMS.map(({ label, Icon, ...item }) => (
          <li key={label}>
            {"href" in item ? (
              <Link
                href={item.href}
                aria-current="page"
                className={itemClass + " text-primary-500"}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled
                title="준비 중"
                className={itemClass + " w-full cursor-not-allowed text-gray-600"}
              >
                <Icon />
                <span>{label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
