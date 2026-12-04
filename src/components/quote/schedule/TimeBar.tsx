const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

type TimeBarProps = {
  selected: readonly number[];
  onToggle: (hour: number) => void;
};

/** 시간 지정 막대: 00~24시, 1시간 단위. 여러 칸 선택, 다시 누르면 해제 */
export default function TimeBar({ selected, onToggle }: TimeBarProps) {
  return (
    <div className="-mx-3 self-stretch overflow-x-auto px-3">
      <div className="flex w-max">
        {HOURS.map((hour) => {
          const active = selected.includes(hour);
          return (
            <div key={hour} className="flex w-[35px] flex-col gap-1">
              <span className="typo-caption2-medium text-gray-900">{hour}시</span>
              <button
                type="button"
                aria-label={`${hour}시`}
                aria-pressed={active}
                onClick={() => onToggle(hour)}
                className={`h-[30px] cursor-pointer ${hour === 0 ? "rounded-l-medium" : ""} ${
                  hour === 23 ? "rounded-r-medium" : "border-r"
                } ${active ? "border-[#ef8b95] bg-[#ed5564]" : "border-gray-300 bg-gray-100"}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
