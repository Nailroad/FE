"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";
import { takeMyLoginReturn } from "@/utils/myLoginReturn";
import { takeQuoteEntry } from "@/utils/quoteReturn";

export default function AuthEntry({
  children,
  callback = false,
  failed = false,
}: {
  children?: ReactNode;
  callback?: boolean;
  failed?: boolean;
}) {
  const router = useRouter();
  const session = useAuthSession(!failed);
  const user = session.data?.user;
  const destination =
    !failed && user
      ? user.onboardingComplete
        ? "/home"
        : callback
          ? "/signup"
          : undefined
      : undefined;

  const returnPath = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!destination) return;
    if (callback && returnPath.current === undefined) {
      const quotePath = takeQuoteEntry();
      const myPath = takeMyLoginReturn();
      returnPath.current = quotePath ?? myPath ?? "";
    }
    router.replace(
      destination === "/home" && callback && returnPath.current ? returnPath.current : destination,
    );
  }, [callback, destination, router]);

  if (!failed && (session.isPending || destination)) {
    return (
      <p role="status" className="p-medium">
        로그인 상태를 확인하고 있어요.
      </p>
    );
  }
  if (failed || !user) {
    return (
      <div className="p-medium flex flex-col gap-3">
        <p role="alert">카카오 로그인 연결을 확인하지 못했어요.</p>
        <Link href="/login" className="underline">
          로그인 화면으로 이동
        </Link>
      </div>
    );
  }
  return children;
}
