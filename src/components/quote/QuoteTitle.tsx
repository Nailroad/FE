type QuoteTitleProps = {
  /** 줄바꿈은 \n 으로 */
  children: string;
};

/** 견적 단계 큰 제목 (title1 semibold, 좌우 16px) */
export default function QuoteTitle({ children }: QuoteTitleProps) {
  return (
    <h1 className="px-medium typo-title1-semibold whitespace-pre-line text-black">{children}</h1>
  );
}
