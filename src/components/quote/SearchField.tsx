import type { FormEvent } from "react";

import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import SearchIcon from "@/components/icons/SearchIcon";

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  /** 돋보기 버튼 또는 키보드 엔터 */
  onSearch?: (value: string) => void;
  /** 넘기면 왼쪽에 뒤로가기 버튼 표시 */
  onBack?: () => void;
  placeholder?: string;
  /** map: 지도 위 (반투명 흰색 + 그림자) / plain: 회색 배경, 입력 있으면 X로 지우기 */
  variant?: "map" | "plain";
  className?: string;
};

/**
 * 견적 검색창 (지역 선택 / 전체 지도 / 지정 샵 검색)
 * - 반투명 흰 배경 + 그림자 → 지도 위에 띄워 쓰기 좋게
 * - 실제 검색은 화면에서 onSearch로 연결 (아직 검색 방식 미정)
 */
export default function SearchField({
  value,
  onChange,
  onSearch,
  onBack,
  placeholder,
  variant = "map",
  className = "",
}: SearchFieldProps) {
  // form으로 감싸서 키보드 엔터 / 모바일 "검색" 키도 onSearch로
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(value);
  };

  const showClear = variant === "plain" && value !== "";
  const surface =
    variant === "plain" ? "bg-gray-100" : "bg-white/89 shadow-[0_4px_12px_0_rgba(0,0,0,0.08)]";

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`rounded-medium px-medium gap-medium flex w-full items-center justify-between py-3 ${surface} ${className}`}
    >
      {onBack && (
        <button
          type="button"
          aria-label="이전 페이지"
          onClick={onBack}
          className="shrink-0 cursor-pointer text-gray-900"
        >
          <NavArrowBackIcon />
        </button>
      )}
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder ?? "검색"}
        className="typo-body2-medium min-w-0 flex-1 bg-transparent text-gray-900 placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {showClear ? (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => onChange("")}
          className="flex size-5 shrink-0 cursor-pointer items-center justify-center text-gray-600"
        >
          <CloseIcon />
        </button>
      ) : (
        <button type="submit" aria-label="검색" className="shrink-0 cursor-pointer text-gray-600">
          <SearchIcon />
        </button>
      )}
    </form>
  );
}
