type InfoCardProps = {
  title: string;
  rows: { label: string; value: string; emphasize?: boolean; multiline?: boolean }[];
  compact?: boolean;
};

/** 확인 화면 요약 카드: 제목 / 구분선 / 라벨-값 줄 */
export default function InfoCard({ title, rows, compact = false }: InfoCardProps) {
  return (
    <section className="rounded-medium2 bg-gray-0 p-medium gap-medium2 flex flex-col self-stretch border border-gray-300">
      <h2 className="typo-heading2-semibold text-gray-900">{title}</h2>
      <hr className="h-px border-0 bg-gray-200" />
      <dl className={`flex flex-col ${compact ? "gap-2" : "gap-medium2"}`}>
        {rows.map(({ label, value, emphasize, multiline }) => (
          <div key={label} className="gap-large flex">
            {/* 4글자 라벨 너비(52px)에 맞춰 3글자 라벨도 값이 같은 위치에서 시작 */}
            <dt
              className={`typo-body2-medium shrink-0 text-gray-600 ${compact ? "w-[52px]" : "min-w-[52px]"}`}
            >
              {label}
            </dt>
            <dd
              className={`typo-body2-medium ${multiline ? "min-w-0 break-words whitespace-pre-line" : "line-clamp-2"} ${emphasize ? "text-primary-500" : "text-gray-900"}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
