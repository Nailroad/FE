"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

// 핸들을 이만큼 넘게 끌어내리면 닫힘
const CLOSE_DRAG_PX = 100;

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  label: string;
  /** 시트 높이 클래스 (기본 512px 고정). 내용에 맞추려면 "max-h-[90dvh]" 등 */
  heightClassName?: string;
  children: ReactNode;
};

/**
 * 바텀시트
 * - 배경을 누르거나 ESC를 누르면 닫힘 / 핸들을 잡고 끌어내려도 닫힘
 * - 열려 있는 동안 뒤 화면 스크롤 막음
 */
export default function BottomSheet({
  open,
  onClose,
  label,
  heightClassName = "h-[512px]",
  children,
}: BottomSheetProps) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartY = useRef(0);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[60] transition-opacity duration-300 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      {/* 배경: 누르면 닫힘 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`bg-gray-0 rounded-t-xlarge pb-large gap-medium absolute inset-x-0 bottom-0 mx-auto flex ${heightClassName} w-full max-w-[480px] flex-col ${
          dragging ? "" : "transition-transform duration-300"
        } ${open ? "translate-y-0" : "translate-y-full"}`}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
      >
        <div
          className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center self-stretch"
          onPointerDown={(e) => {
            dragStartY.current = e.clientY;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (dragging) setDragY(Math.max(0, e.clientY - dragStartY.current));
          }}
          onPointerUp={() => {
            if (!dragging) return;
            if (dragY > CLOSE_DRAG_PX) onClose();
            setDragging(false);
            setDragY(0);
          }}
          onPointerCancel={() => {
            setDragging(false);
            setDragY(0);
          }}
        >
          <span className="h-1 w-[60px] rounded-full bg-[#ddd]" />
        </div>

        {children}
      </div>
    </div>
  );
}
