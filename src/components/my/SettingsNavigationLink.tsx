"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ComponentProps, Suspense } from "react";

type SettingsNavigationLinkProps = Pick<
  ComponentProps<typeof Link>,
  "aria-label" | "children" | "className"
> & {
  destination: "origin" | "/settings" | "/settings/notifications";
};

type BrowserNavigation = {
  currentEntry: { index: number } | null;
  entries: () => { url: string | null }[];
};

function SettingsLink({
  destination,
  origin,
  ...props
}: SettingsNavigationLinkProps & { origin: string | null }) {
  const router = useRouter();
  const source = origin === "home" || origin === "design" || origin === "my" ? origin : null;
  const href = destination === "origin"
    ? `/${source ?? "home"}`
    : `${destination}${source ? `?from=${source}` : ""}`;
  const isReturn = destination !== "/settings/notifications";

  return (
    <Link
      href={href}
      replace={isReturn}
      onNavigate={isReturn ? (event) => {
        const navigation = (window as Window & { navigation?: BrowserNavigation }).navigation;
        const currentIndex = navigation?.currentEntry?.index ?? 0;
        const previous = navigation?.entries()[currentIndex - 1];

        // 방문 기록에 같은 목적지가 있으면 해당 항목을 그대로 사용합니다.
        if (previous?.url === new URL(href, window.location.href).href) {
          event.preventDefault();
          router.back();
        }
      } : undefined}
      {...props}
    />
  );
}

function SettingsLinkWithOrigin(props: SettingsNavigationLinkProps) {
  const searchParams = useSearchParams();
  return <SettingsLink {...props} origin={searchParams.get("from")} />;
}

export default function SettingsNavigationLink(props: SettingsNavigationLinkProps) {
  return (
    <Suspense fallback={<SettingsLink {...props} origin={null} />}>
      <SettingsLinkWithOrigin {...props} />
    </Suspense>
  );
}
