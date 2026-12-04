import type { FormEvent } from "react";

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
  className = "",
}: SearchFieldProps) {
  // form으로 감싸서 키보드 엔터 / 모바일 "검색" 키도 onSearch로
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.(value);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`rounded-medium px-medium gap-medium flex w-full items-center justify-between bg-white/89 py-3 shadow-[0_4px_12px_0_rgba(0,0,0,0.08)] ${className}`}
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
      <button type="submit" aria-label="검색" className="shrink-0 cursor-pointer text-gray-600">
        <SearchIcon />
      </button>
    </form>
  );
}
