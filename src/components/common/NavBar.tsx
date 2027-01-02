"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import HomeIcon from "@/components/icons/HomeIcon";
import MyIcon from "@/components/icons/MyIcon";
import PaletteIcon from "@/components/icons/PaletteIcon";
import ReservationIcon from "@/components/icons/ReservationIcon";
import ShopIcon from "@/components/icons/ShopIcon";

const NAV_ITEMS = [
  { href: "/home", label: "홈", Icon: HomeIcon },
  { href: "/design", label: "디자인", Icon: PaletteIcon },
  { href: "/shop", label: "샵", Icon: ShopIcon },
  { href: "/matching", label: "견적·예약", Icon: ReservationIcon },
  { href: "/my", label: "마이", Icon: MyIcon },
] as const;

/*
 * 유리(Glass) 효과
 */
const GLASS_STYLE = [
  "bg-white/70",
  "backdrop-blur-[3px]",
  "shadow-[0_4px_16px_0_rgb(0_0_0/0.05),inset_1px_1px_1px_rgb(255_255_255/0.65),inset_-1px_-1px_1px_rgb(255_255_255/0.25)]",
].join(" ");

function isActivePath(pathname: string, href: string) {
  return (
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === "/matching" &&
      (pathname === "/owner/matching" || pathname.startsWith("/owner/matching/")))
  );
}

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav aria-label="메인 메뉴" className={`${GLASS_STYLE} w-full rounded-full p-1`}>
      <ul className="flex items-center">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = isActivePath(pathname, href);

          return (
            <li key={href} className="flex-1">
              {/* 배경만 부드럽게: 글자·아이콘 색까지 천천히 바뀌면 채워진 아이콘이 잠깐 검게 보임 */}
              {/* replace: 탭 이동은 방문 기록에 안 쌓음 → 아이폰 밀어서 뒤로가기 때 네비바 두 개가 겹쳐 보이지 않게 */}
              <Link
                href={href}
                replace
                aria-current={active ? "page" : undefined}
                className={`typo-caption2-medium gap-small flex h-[52px] w-full flex-col items-center justify-center rounded-full whitespace-nowrap transition-[background-color] ${
                  active ? "text-primary-500 bg-[#898989]/[0.23]" : "text-gray-900"
                }`}
              >
                <Icon active={active} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
