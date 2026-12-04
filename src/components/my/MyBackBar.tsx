import Link from "next/link";

import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

export default function MyBackBar({ title, href }: { title: string; href: string }) {
  return (
    <TopBar
      title={title}
      className="shrink-0"
      left={
        <Link
          href={href}
          aria-label="이전 화면"
          className="flex size-6 items-center justify-center"
        >
          <NavArrowBackIcon />
        </Link>
      }
    />
  );
}
