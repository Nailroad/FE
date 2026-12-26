/*
 * 사장님 페이지 - 샵 정보 등록 · 수정 공통
 * 저장 실패 문구 (하단 버튼 바로 위)
 */
export default function SaveError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="typo-caption1-medium mb-2 text-center text-red-500">
      {message}
    </p>
  );
}
