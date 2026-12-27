"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useSyncExternalStore } from "react";

import ContentNotice from "@/components/common/ContentNotice";
import { clearAdminSession, useAdminSession } from "@/hooks/useAdminSession";

const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export default function AdminAccess({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);
  const pathname = usePathname();
  const router = useRouter();
  const session = useAdminSession();
  const client = useQueryClient();
  const login = pathname === "/admin/login" || pathname === "/admin";
  useEffect(() => {
    if (!ready) return;
    if (!session && !login) router.replace("/admin/login");
    if (session && pathname === "/admin/login") router.replace("/admin/shops");
    if (!session) return;
    const expire = () => {
      if (session.expiresAt <= Date.now()) {
        clearAdminSession();
        client.removeQueries({ queryKey: ["admin", session.id] });
      }
    };
    const timer = window.setTimeout(expire, Math.min(session.expiresAt - Date.now(), 2147483647));
    document.addEventListener("visibilitychange", expire);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [ready, session, login, pathname, router, client]);
  if ((!login && (!ready || !session)) || (login && ready && session))
    return <ContentNotice message="로그인 상태를 확인하는 중이에요." />;
  return children;
}
