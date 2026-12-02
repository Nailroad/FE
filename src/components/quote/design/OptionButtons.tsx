type Option<T extends string> = { value: T; label: string };

type OptionButtonsProps<T extends string> = {
  options: readonly Option<T>[];
  /** 선택된 값들 (한 개 선택이면 길이 0~1) */
  selected: readonly T[];
  onSelect: (value: T) => void;
};

export default function OptionButtons<T extends string>({
  options,
  selected,
  onSelect,
}: OptionButtonsProps<T>) {
  return (
    <div className="gap-medium2 flex self-stretch">
      {options.map(({ value, label }) => {
        const active = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(value)}
            className={`rounded-medium flex flex-1 cursor-pointer items-center justify-center border px-2.5 py-3 transition-colors ${
              active
                ? "typo-body2-semibold border-[#ed5564] bg-[#fff3f5] text-gray-900"
                : "typo-body2-medium bg-gray-0 border-gray-300 text-gray-600"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
