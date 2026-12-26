"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import CameraIcon from "@/components/icons/CameraIcon";
import ImageUploadIcon from "@/components/icons/ImageUploadIcon";

export default function AdminImagePicker({
  label,
  initialUrl,
  onChange,
  height = 200,
  showChangeLabel = false,
}: {
  label: string;
  initialUrl?: string;
  onChange?: (file: File) => void;
  height?: number;
  showChangeLabel?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const src = preview ?? initialUrl;

  return (
    <div>
      <button
        type="button"
        aria-label={label}
        onClick={() => input.current?.click()}
        style={{ height }}
        className="rounded-medium2 relative flex w-full cursor-pointer items-center justify-center overflow-hidden border border-gray-300 bg-gray-50 text-gray-500"
      >
        {src ? (
          <>
            <Image
              src={src}
              alt={label}
              fill
              sizes="(max-width: 480px) 100vw, 448px"
              className="object-cover"
              unoptimized
            />
            {showChangeLabel && (
              <span className="typo-body2-medium rounded-small absolute top-3 right-3 flex items-center gap-1 bg-white/80 px-2 py-1 text-gray-900">
                <CameraIcon size={16} />
                이미지 변경
              </span>
            )}
          </>
        ) : (
          <ImageUploadIcon size={40} />
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            setPreview(URL.createObjectURL(file));
            onChange?.(file);
          }
          event.target.value = "";
        }}
      />
    </div>
  );
}
