type InfoCardProps = {
  title: string;
  rows: { label: string; value: string }[];
};

/** 확인 화면 요약 카드: 제목 / 구분선 / 라벨-값 줄 */
export default function InfoCard({ title, rows }: InfoCardProps) {
  return (
    <section className="rounded-medium2 bg-gray-0 p-medium gap-medium2 flex flex-col self-stretch border border-gray-300">
      <h2 className="typo-heading2-semibold text-gray-900">{title}</h2>
      <hr className="h-px border-0 bg-gray-200" />
      <dl className="gap-medium2 flex flex-col">
        {rows.map(({ label, value }) => (
          <div key={label} className="gap-large flex">
            <dt className="typo-body2-medium shrink-0 text-gray-600">{label}</dt>
            <dd className="typo-body2-medium line-clamp-2 text-gray-900">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
