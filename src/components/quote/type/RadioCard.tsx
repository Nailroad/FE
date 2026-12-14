import RadioIcon from "@/components/icons/RadioIcon";

type RadioCardProps = {
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
};

export default function RadioCard({ title, description, selected, onSelect }: RadioCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`rounded-medium2 p-medium flex w-full cursor-pointer items-center justify-between gap-3 border text-left transition-colors ${
        selected ? "border-[#ed5564] bg-[#fff3f5]" : "bg-gray-0 border-gray-300"
      }`}
    >
      <span className="flex flex-col gap-1">
        <span className="typo-body1-semibold text-gray-900">{title}</span>
        <span className="typo-caption1-medium whitespace-pre-line text-gray-600">
          {description}
        </span>
      </span>
      <RadioIcon active={selected} className="shrink-0" />
    </button>
  );
}
