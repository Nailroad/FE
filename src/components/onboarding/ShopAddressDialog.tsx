"use client";

import Script from "next/script";
import { useRef, useState } from "react";

import CloseIcon from "@/components/icons/CloseIcon";
import MyDialog from "@/components/my/MyDialog";

const POSTCODE_SCRIPT = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
const SEARCH_UNAVAILABLE = "주소 검색을 사용할 수 없어요. 주소를 직접 입력해 주세요.";

type PostcodeResult = {
  userSelectedType: "R" | "J";
  roadAddress: string;
  jibunAddress: string;
  address: string;
};

type PostcodeOptions = {
  width: string;
  height: string;
  oncomplete: (result: PostcodeResult) => void;
};

type PostcodeWindow = Window & {
  kakao?: {
    Postcode?: new (options: PostcodeOptions) => {
      embed: (container: HTMLElement, options: { autoClose: boolean }) => void;
    };
  };
};

type ShopAddressDialogProps = {
  onDismiss: () => void;
  onSelect: (address: string) => void;
};

export default function ShopAddressDialog({ onDismiss, onSelect }: ShopAddressDialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  function mountPostcode() {
    const container = containerRef.current;
    if (!container) return;

    const Postcode = (window as PostcodeWindow).kakao?.Postcode;
    if (!Postcode) {
      setStatus("failed");
      return;
    }

    try {
      container.replaceChildren();
      new Postcode({
        width: "100%",
        height: "100%",
        oncomplete: ({ userSelectedType, roadAddress, jibunAddress, address }) => {
          const selectedAddress = (userSelectedType === "R" ? roadAddress : jibunAddress) || address;
          if (selectedAddress) onSelect(selectedAddress);
        },
      }).embed(container, { autoClose: false });
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <MyDialog label="주소 검색" onDismiss={onDismiss}>
      <div className="overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-5 py-3">
          <h2 className="typo-heading2-semibold">주소 검색</h2>
          <button
            type="button"
            aria-label="닫기"
            className="flex size-8 cursor-pointer items-center justify-center text-gray-600"
            onClick={onDismiss}
          >
            <CloseIcon />
          </button>
        </div>
        <Script
          id="kakao-postcode"
          src={POSTCODE_SCRIPT}
          onReady={() => {
            window.requestAnimationFrame(mountPostcode);
          }}
          onError={() => setStatus("failed")}
        />
        {status === "failed" ? (
          <p role="status" className="typo-body2-medium px-5 pb-5 text-gray-600">
            {SEARCH_UNAVAILABLE}
          </p>
        ) : (
          <div className="relative">
            {status === "loading" && (
              <p role="status" className="typo-body2-medium absolute inset-x-0 top-4 text-center text-gray-600">
                주소 검색을 불러오는 중이에요.
              </p>
            )}
            <div ref={containerRef} className="h-[min(480px,65dvh)] w-full" />
          </div>
        )}
      </div>
    </MyDialog>
  );
}
