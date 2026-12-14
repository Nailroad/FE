import MapPinIcon from "@/components/icons/MapPinIcon";

/** 지도 가운데 고정 핀 (핀 끝 = 지도 가운데) */
export default function CenterPin() {
  return (
    <MapPinIcon className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 translate-y-[-37.5px] text-[#ed5564]" />
  );
}
