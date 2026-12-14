"use client";

import { type ReactNode, type TouchEvent, useEffect, useRef } from "react";

type MyDialogProps = {
  label: string;
  children: ReactNode;
  onDismiss: () => void;
  variant?: "center" | "sheet";
};

export default function MyDialog({
  label,
  children,
  onDismiss,
  variant = "center",
}: MyDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const isSheet = variant === "sheet";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    start.current =
      event.touches.length === 1 && touch
        ? { id: touch.identifier, x: touch.clientX, y: touch.clientY }
        : null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const initial = start.current;
    start.current = null;

    const touch = Array.from(event.changedTouches).find(
      ({ identifier }) => identifier === initial?.id,
    );
    if (initial && touch) {
      const offsetY = touch.clientY - initial.y;
      if (offsetY >= 64 && offsetY > Math.abs(touch.clientX - initial.x)) onDismiss();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      className={`bg-gray-0 text-gray-900 backdrop:bg-black/36 ${
        isSheet
          ? "rounded-t-xlarge fixed inset-x-0 top-auto bottom-0 mx-auto my-0 w-full max-w-[480px]"
          : "rounded-large fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[448px]"
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <div
        className={isSheet ? "touch-none" : undefined}
        onTouchStart={isSheet ? handleTouchStart : undefined}
        onTouchEnd={isSheet ? handleTouchEnd : undefined}
        onTouchCancel={
          isSheet
            ? () => {
                start.current = null;
              }
            : undefined
        }
      >
        {children}
      </div>
    </dialog>
  );
}
