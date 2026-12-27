"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import AiReviewIcon from "@/components/icons/AiReviewIcon";
import BookOpenIcon from "@/components/icons/BookOpenIcon";
import DesignIcon from "@/components/icons/DesignIcon";
import PictureAlbumIcon from "@/components/icons/PictureAlbumIcon";
import ShopIcon from "@/components/icons/ShopIcon";
import WalletIcon from "@/components/icons/WalletIcon";

const ITEMS = [
  { label: "샵 승인", href: "/admin/shops", Icon: ShopIcon },
  { label: "포트폴리오", href: "/admin/portfolio", Icon: PictureAlbumIcon },
  { label: "AI 검수", href: "/admin/ai-review", Icon: AiReviewIcon },
  { label: "예약금", href: "/admin/payments", Icon: WalletIcon },
  { label: "콘텐츠", href: "/admin/content", Icon: BookOpenIcon },
  { label: "관리", href: "/admin/manage", Icon: DesignIcon },
] as const;

export default function AdminNavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="관리자 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] border-t border-gray-200 bg-white pb-[max(8px,env(safe-area-inset-bottom))]"
    >
      <ul className="grid grid-cols-6">
        {ITEMS.map(({ label, href, Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={
                  "typo-caption2-medium flex h-14 flex-col items-center justify-center gap-1 whitespace-nowrap " +
                  (active ? "text-primary-500" : "text-gray-600")
                }
              >
                <Icon />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
