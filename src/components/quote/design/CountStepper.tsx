type CountStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export default function CountStepper({ value, onChange, min = 1, max = 99 }: CountStepperProps) {
  return (
    <div className="rounded-medium flex h-10 items-center border border-gray-300">
      <button
        type="button"
        aria-label="개수 줄이기"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-full w-10 cursor-pointer items-center justify-center text-gray-900 disabled:cursor-not-allowed disabled:text-gray-300"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <span className="typo-body1-medium flex h-full w-14 items-center justify-center border-x border-gray-300 p-3 text-gray-900">
        {value}
      </span>
      <button
        type="button"
        aria-label="개수 늘리기"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-full w-10 cursor-pointer items-center justify-center text-gray-900 disabled:cursor-not-allowed disabled:text-gray-300"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
