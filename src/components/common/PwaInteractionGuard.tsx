"use client";

import { useEffect } from "react";

/** 설치형 앱의 브라우저 기본 제스처만 제한한다. */
export default function PwaInteractionGuard() {
  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone) return;

    const root = document.documentElement;
    root.dataset.pwaInstalled = "true";

    // App Router에서 viewport 메타 태그가 갱신되어도 설치형 앱의 배율 제한을 유지한다.
    let viewport: HTMLMetaElement | null = null;
    let originalContent = "";
    let lockedContent = "";
    const lockViewport = () => {
      const current = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
      if (!current || (current === viewport && current.content === lockedContent)) return;
      viewport = current;
      originalContent = current.content;
      const settings = originalContent
        .split(",")
        .map((setting) => setting.trim())
        .filter((setting) => setting && !/^(maximum-scale|user-scalable)\s*=/i.test(setting));
      lockedContent = [...settings, "maximum-scale=1", "user-scalable=no"].join(", ");
      if (current.content !== lockedContent) current.content = lockedContent;
    };

    lockViewport();
    const observer = new MutationObserver(lockViewport);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["content"],
    });

    const preventContextMenu = (event: MouseEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest("input, textarea, select") ||
          (target instanceof HTMLElement && target.isContentEditable))
      )
        return;
      event.preventDefault();
    };
    // Safari의 페이지 확대 기본 동작을 막되 이벤트 전달은 유지한다.
    const preventPageZoom = (event: Event) => {
      if (event.cancelable) event.preventDefault();
    };
    document.addEventListener("contextmenu", preventContextMenu);
    document.addEventListener("gesturestart", preventPageZoom, { passive: false });
    document.addEventListener("gesturechange", preventPageZoom, { passive: false });

    return () => {
      observer.disconnect();
      if (viewport?.content === lockedContent) viewport.content = originalContent;
      delete root.dataset.pwaInstalled;
      document.removeEventListener("contextmenu", preventContextMenu);
      document.removeEventListener("gesturestart", preventPageZoom);
      document.removeEventListener("gesturechange", preventPageZoom);
    };
  }, []);

  return null;
}
