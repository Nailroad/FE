/*
 * 샵 지도 - 아래에서 끌어올리는 목록 시트
 * - 접힘 ↔ 펼침(아래 40%) ↔ 전체 화면 (끌 때마다 한 단계씩)
 * - 전체 화면: 위쪽이 샵 검색 화면과 같은 검색창으로 바뀜 (목록은 보던 지역 그대로)
 */
"use client";

import { type PointerEvent, type ReactNode, useRef, useState } from "react";

export type SheetState = "full" | "expanded" | "collapsed" | "hidden";

const COLLAPSED_PEEK = "90px - 76px - max(34px, env(safe-area-inset-bottom))";
const NAV_SPACE = "76px + max(34px, env(safe-area-inset-bottom))";
// 이만큼(px) 넘게 끌면 다음 단계로
const SNAP_DISTANCE = 60;

// 시트는 화면 전체 높이, 단계마다 아래로 내려서 위쪽만 보이게
const BASE_OFFSET: Record<SheetState, string> = {
  full: "0px",
  expanded: "60%",
  collapsed: `100% - ${COLLAPSED_PEEK}`,
  hidden: "100%",
};

type ShopListSheetProps = {
  state: SheetState;
  onStateChange: (state: Exclude<SheetState, "hidden">) => void;
  header: ReactNode;
  /** 전체 화면일 때 핸들 자리에 보여줄 검색창 */
  fullHeader?: ReactNode;
  floating?: ReactNode;
  children: ReactNode;
};

export default function ShopListSheet({
  state,
  onStateChange,
  header,
  fullHeader,
  floating,
  children,
}: ShopListSheetProps) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ y: number; moved: boolean } | null>(null);
  const isFull = state === "full";

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // 정렬 메뉴 / 칩 / 검색창은 끌기 대상에서 제외
    if ((e.target as HTMLElement).closest("button, input, [role=listbox]")) return;
    start.current = { y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dy = e.clientY - start.current.y;
    if (Math.abs(dy) > 4) start.current.moved = true;
    // 전체 화면에서 더 위로, 접힌 상태에서 더 아래로는 못 끌게
    setDragY(isFull ? Math.max(0, dy) : state === "collapsed" ? Math.min(0, dy) : dy);
  };

  const handlePointerUp = () => {
    if (!start.current) return;
    const { moved } = start.current;
    start.current = null;
    setDragging(false);
    setDragY(0);

    if (!moved) {
      if (state === "expanded") onStateChange("collapsed");
      else if (state === "collapsed") onStateChange("expanded");
      return;
    }
    if (dragY < -SNAP_DISTANCE) {
      if (state === "collapsed") onStateChange("expanded");
      else if (state === "expanded") onStateChange("full");
    } else if (dragY > SNAP_DISTANCE) {
      if (isFull) onStateChange("expanded");
      else if (state === "expanded") onStateChange("collapsed");
    }
  };

  return (
    <section
      aria-label="샵 목록"
      // 전체 화면일 땐 지도 검색창(z-30)보다 위로
      className={`absolute inset-0 flex flex-col ${isFull ? "z-40" : "z-20"} ${
        dragging ? "" : "transition-transform duration-300 ease-out"
      }`}
      style={{ transform: `translateY(calc(${BASE_OFFSET[state]} + ${dragY}px))` }}
    >
      {floating && state !== "hidden" && !isFull && (
        <div className="absolute right-4 bottom-full mb-4">{floating}</div>
      )}

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`shrink-0 touch-none bg-white select-none ${isFull ? "pt-4" : "rounded-t-xlarge"}`}
      >
        {isFull ? (
          fullHeader
        ) : (
          <div className="flex h-7 cursor-grab items-center justify-center" aria-hidden="true">
            <span className="h-1 w-[60px] rounded-full bg-[#ddd]" />
          </div>
        )}
        {header}
      </div>

      <div
        className={`flex-1 bg-white ${state === "expanded" || isFull ? "overflow-y-auto" : "overflow-hidden"}`}
        // 시트가 화면 전체 높이라 펼침일 땐 아래 60%가 화면 밖 → 그만큼 더 띄워야 끝까지 보임
        style={{
          paddingBottom:
            state === "expanded"
              ? `calc(var(--app-height) * 0.6 + ${NAV_SPACE})`
              : `calc(${NAV_SPACE})`,
        }}
      >
        {children}
      </div>
    </section>
  );
}
