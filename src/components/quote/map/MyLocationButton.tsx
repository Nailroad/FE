import MyLocationIcon from "@/components/icons/MyLocationIcon";

type MyLocationButtonProps = {
  onClick: () => void;
  className?: string;
};

/** 내 위치로 이동 버튼 (지도 오른쪽 아래). 반투명 흰 원 + 그림자 */
export default function MyLocationButton({ onClick, className = "" }: MyLocationButtonProps) {
  return (
    <button
      type="button"
      aria-label="내 위치로 이동"
      onClick={onClick}
      className={`flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/70 text-gray-900 shadow-[0_4px_12px_0_rgba(0,0,0,0.08)] ${className}`}
    >
      <MyLocationIcon />
    </button>
  );
}
