"use client";

import { useEffect, useState } from "react";

import Button from "@/components/common/Button";
import CloseIcon from "@/components/icons/CloseIcon";
import MapPinIcon from "@/components/icons/MapPinIcon";
import MyLocationIcon from "@/components/icons/MyLocationIcon";
import MyDialog from "@/components/my/MyDialog";

type MyLocationButtonProps = {
  onLocate: (coords: GeolocationCoordinates) => void;
  className?: string;
};

/** 내 위치로 이동 버튼 (지도 오른쪽 아래). 반투명 흰 원 + 그림자 */
export default function MyLocationButton({ onLocate, className = "" }: MyLocationButtonProps) {
  const [showGuide, setShowGuide] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function requestLocation() {
    setShowGuide(false);
    setPending(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPending(false);
        onLocate(coords);
      },
      () => {
        setPending(false);
        setNotice("현재 위치를 확인할 수 없어요. 주소를 검색하거나 지도를 움직여 위치를 골라주세요.");
      },
      { timeout: 10000 },
    );
  }

  async function handleClick() {
    if (pending) return;
    setNotice("");
    if (!navigator.geolocation) {
      setNotice("이 브라우저에서는 위치를 알 수 없어요. 주소를 검색하거나 지도를 움직여 위치를 골라주세요.");
      return;
    }

    setPending(true);
    try {
      const permission = await navigator.permissions?.query({ name: "geolocation" });
      if (permission?.state === "granted") {
        requestLocation();
        return;
      }
      if (permission?.state === "denied") {
        setPending(false);
        setNotice("브라우저에서 위치 권한이 차단돼 있어요. 주소 검색으로 계속 진행할 수 있어요.");
        return;
      }
    } catch {
      // 권한을 미리 확인할 수 없는 브라우저에서도 버튼을 누른 뒤 요청할 수 있습니다.
    }
    setPending(false);
    setShowGuide(true);
  }

  return (
    <>
      <button
        type="button"
        aria-label="내 위치로 이동"
        disabled={pending}
        onClick={() => void handleClick()}
        className={`flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/70 text-gray-900 shadow-[0_4px_12px_0_rgba(0,0,0,0.08)] disabled:cursor-wait ${className}`}
      >
        <MyLocationIcon />
      </button>
      {notice && (
        <p role="status" className="rounded-medium typo-caption1-medium pointer-events-none fixed inset-x-4 bottom-[max(110px,env(safe-area-inset-bottom))] z-40 mx-auto w-fit max-w-[calc(100%-32px)] bg-gray-800 px-4 py-2.5 text-center text-white">
          {notice}
        </p>
      )}
      {showGuide && (
        <MyDialog label="내 주변 네일샵을 찾아드릴게요" onDismiss={() => setShowGuide(false)}>
          <div className="relative flex flex-col items-center px-5 pt-10 pb-5 text-center">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setShowGuide(false)}
              className="absolute top-4 right-4 flex size-7 cursor-pointer items-center justify-center text-gray-600"
            >
              <CloseIcon />
            </button>
            <h2 className="typo-heading2-semibold">내 주변 네일샵을 찾아드릴게요</h2>
            <p className="typo-body1-medium mt-1 text-gray-600">
              위치 정보에 동의하면 현재 위치를 기준으로 가까운 네일샵부터 보여드려요.
            </p>
            <MapPinIcon size={80} className="mt-6 text-[#ed5564]" />
            <Button className="mt-8 h-[50px]! bg-[#ed5564]!" onClick={requestLocation}>
              위치 사용하기
            </Button>
            <button
              type="button"
              className="typo-body1-medium mt-3 cursor-pointer text-gray-600"
              onClick={() => setShowGuide(false)}
            >
              다음에
            </button>
          </div>
        </MyDialog>
      )}
    </>
  );
}
