"use client";

import { type ChangeEvent, useRef } from "react";

import MyDialog from "./MyDialog";

const actionStyle =
  "rounded-medium2 typo-body1-medium h-[50px] w-full cursor-pointer bg-gray-100 hover:bg-gray-200";

type PhotoSourceSheetProps = {
  onChoose: (files: File[]) => void;
  onDismiss: () => void;
  allowMultiple: boolean;
};

export default function PhotoSourceSheet({
  onChoose,
  onDismiss,
  allowMultiple,
}: PhotoSourceSheetProps) {
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;
    onChoose(files);
    onDismiss();
  }

  return (
    <MyDialog label="사진 추가" onDismiss={onDismiss} variant="sheet">
      <div className="gap-medium px-medium flex flex-col pb-[max(64px,env(safe-area-inset-bottom))]">
        <div aria-hidden="true" className="flex h-7 items-center justify-center">
          <span className="h-1 w-[60px] rounded-full bg-[#ddd]" />
        </div>
        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={handleFiles}
        />
        <input
          ref={library}
          type="file"
          accept="image/*"
          multiple={allowMultiple}
          hidden
          onChange={handleFiles}
        />
        <button type="button" className={actionStyle} onClick={() => camera.current?.click()}>
          사진 찍기
        </button>
        <button type="button" className={actionStyle} onClick={() => library.current?.click()}>
          사진 보관함
        </button>
      </div>
    </MyDialog>
  );
}
