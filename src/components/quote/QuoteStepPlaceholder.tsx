import Link from "next/link";

type QuoteStepPlaceholderProps = {
  /** 화면 제목 (피그마 문구) */
  title: string;
  /** 다음 단계로 가는 링크들 (갈래가 나뉘면 여러 개) */
  nextLinks?: { href: string; label: string }[];
};

/**
 * 견적 요청 단계 임시 화면 (틀만). 단계별 화면을 만들면 교체
 * TODO: 각 단계 화면 구현 후 삭제
 */
export default function QuoteStepPlaceholder({ title, nextLinks = [] }: QuoteStepPlaceholderProps) {
  return (
    <main className="px-medium gap-large flex flex-1 flex-col py-6">
      <h1 className="typo-heading1-semibold whitespace-pre-line text-gray-900">{title}</h1>
      <p className="typo-body2-medium text-gray-500">준비 중인 화면이에요</p>
      <div className="gap-medium mt-auto flex flex-col">
        {nextLinks.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="rounded-medium2 bg-primary-500 typo-body1-semibold text-gray-0 flex h-[52px] items-center justify-center"
          >
            {label}
          </Link>
        ))}
      </div>
    </main>
  );
}
