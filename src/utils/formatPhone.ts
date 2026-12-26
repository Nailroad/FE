/**
 * 숫자만 받은 전화번호에 하이픈 넣기 (입력 중에도 단계별로)
 * 실제 유효한 전화번호인지는 확인 못함
 */
export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, "");

  if (/^1[568]/.test(d)) return [d.slice(0, 4), d.slice(4, 8)].filter(Boolean).join("-");

  if (d.startsWith("14")) return [d.slice(0, 2), d.slice(2, 6)].filter(Boolean).join("-");
  const area = d.startsWith("02") ? 2 : d.startsWith("050") ? 4 : 3;
  const rest = d.slice(area);
  // 뒷자리 8자리 이상이면 가운데 4자리, 아니면 3자리
  const mid = rest.length >= 8 ? 4 : 3;
  return [d.slice(0, area), rest.slice(0, mid), rest.slice(mid, mid + 4)].filter(Boolean).join("-");
}
