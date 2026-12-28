import type { LocationResult } from "./getAddress";

export default function LocationResults({
  results,
  onSelect,
}: {
  results: LocationResult[];
  onSelect: (result: LocationResult) => void;
}) {
  return (
    <ul
      aria-label="위치 검색 결과"
      className="rounded-medium max-h-40 overflow-y-auto bg-white shadow"
    >
      {results.map((result, index) => (
        <li key={index}>
          <button
            type="button"
            onClick={() => onSelect(result)}
            className="flex w-full cursor-pointer flex-col gap-1 border-b border-gray-200 px-3 py-2 text-left"
          >
            <span className="typo-body2-semibold">{result.name}</span>
            <span className="typo-caption1-medium text-gray-600">{result.address}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
