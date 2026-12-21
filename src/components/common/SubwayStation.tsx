/*
 * 지하철 호선 동그라미 + "OO역에서 400m" (샵 상세 · 사장님 위치정보 공통)
 */

// 2호선만 피그마 색, 나머지는 서울 지하철 노선 색으로 임의 지정
// Tailwind가 클래스를 찾을 수 있게 전체 클래스명으로 적음
const LINE_COLOR: Record<string, string> = {
  "1": "bg-[#0052a4]",
  "2": "bg-[#4d9b3a]",
  "3": "bg-[#ef7c1c]",
  "4": "bg-[#00a5de]",
  "5": "bg-[#996cac]",
  "6": "bg-[#cd7c2f]",
  "7": "bg-[#747f00]",
  "8": "bg-[#e6186c]",
  "9": "bg-[#bdb092]",
};

export type NearbyStation = { line: string; name: string; distance: number };

export default function SubwayStation({ line, name, distance }: NearbyStation) {
  return (
    <span className="flex items-center gap-[7px]">
      <span
        className={`typo-caption2-medium flex size-4 shrink-0 items-center justify-center rounded-full text-white ${LINE_COLOR[line] ?? "bg-gray-500"}`}
      >
        {line}
      </span>
      <span className="typo-caption1-medium text-gray-900">
        {name}에서 {distance}m
      </span>
    </span>
  );
}
