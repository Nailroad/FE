type QuoteMemoProps = {
  value: string;
  onChange: (value: string) => void;
};

/** 시술 참고사항 (선택) */
export default function QuoteMemo({ value, onChange }: QuoteMemoProps) {
  return (
    <section className="gap-medium2 flex flex-col self-stretch">
      <h2 className="typo-body1-semibold text-black">
        시술 참고사항 <span className="typo-body2-medium text-gray-500">(선택)</span>
      </h2>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={30}
        rows={4}
        placeholder="예) 기존 파츠가 3개 있고, 오른손 검지 1개 보강이 필요해요. 디자인은 사진처럼 투명한 핑크 시럽네일로 부탁드려요."
        className="rounded-medium2 typo-body2-medium resize-none bg-gray-50 px-5 py-4 text-gray-900 placeholder:text-gray-500 focus:outline-none"
      />
      <p className="typo-caption1-medium text-right text-gray-500">{value.length}/30</p>
    </section>
  );
}
