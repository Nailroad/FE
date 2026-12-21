/*
 * 샵 지도 - 아래에서 끌어올리는 목록 시트
 */
"use client";

import { type PointerEvent, type ReactNode, useRef, useState } from "react";

export type SheetState = "expanded" | "collapsed" | "hidden";

const COLLAPSED_PEEK = "90px - 76px - max(34px, env(safe-area-inset-bottom))";
// 이만큼(px) 넘게 끌면 반대 상태로
const SNAP_DISTANCE = 60;

const BASE_OFFSET: Record<SheetState, string> = {
  expanded: "0px",
  collapsed: `100% - ${COLLAPSED_PEEK}`,
  hidden: "100%",
};

type ShopListSheetProps = {
  state: SheetState;
  onStateChange: (state: Exclude<SheetState, "hidden">) => void;
  header: ReactNode;
  floating?: ReactNode;
  children: ReactNode;
};

export default function ShopListSheet({
  state,
  onStateChange,
  header,
  floating,
  children,
}: ShopListSheetProps) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ y: number; moved: boolean } | null>(null);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    // 정렬 메뉴 / 칩은 끌기 대상에서 제외
    if ((e.target as HTMLElement).closest("button, [role=listbox]")) return;
    start.current = { y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dy = e.clientY - start.current.y;
    if (Math.abs(dy) > 4) start.current.moved = true;
    // 펼친 상태에서 더 위로, 접힌 상태에서 더 아래로는 못 끌게
    setDragY(state === "expanded" ? Math.max(0, dy) : Math.min(0, dy));
  };

  const handlePointerUp = () => {
    if (!start.current) return;
    const { moved } = start.current;
    start.current = null;
    setDragging(false);
    setDragY(0);

    if (!moved) {
      onStateChange(state === "expanded" ? "collapsed" : "expanded");
    } else if (state === "expanded" && dragY > SNAP_DISTANCE) {
      onStateChange("collapsed");
    } else if (state === "collapsed" && dragY < -SNAP_DISTANCE) {
      onStateChange("expanded");
    }
  };

  return (
    <section
      aria-label="샵 목록"
      className={`absolute inset-x-0 top-[40%] bottom-0 z-20 flex flex-col ${
        dragging ? "" : "transition-transform duration-300 ease-out"
      }`}
      style={{ transform: `translateY(calc(${BASE_OFFSET[state]} + ${dragY}px))` }}
    >
      {floating && state !== "hidden" && (
        <div className="absolute right-4 bottom-full mb-4">{floating}</div>
      )}

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="rounded-t-xlarge shrink-0 touch-none bg-white select-none"
      >
        <div className="flex h-7 cursor-grab items-center justify-center" aria-hidden="true">
          <span className="h-1 w-[60px] rounded-full bg-[#ddd]" />
        </div>
        {header}
      </div>

      <div
        className={`flex-1 bg-white pb-[calc(76px+max(34px,env(safe-area-inset-bottom)))] ${
          state === "expanded" ? "overflow-y-auto" : "overflow-hidden"
        }`}
      >
        {children}
      </div>
    </section>
  );
}
