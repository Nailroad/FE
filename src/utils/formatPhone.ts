/**
 * 숫자만 받은 전화번호에 하이픈 넣기 (입력 중에도 단계별로)
 * 실제 유효한 전화번호인지는 확인 못함
 */
export function formatPhone(digits: string) {
  const d = digits.replace(/\D/g, "");

  if (/^1[568]/.test(d)) return [d.slice(0, 4), d.slice(4)].filter(Boolean).join("-");

  if (d.startsWith("14")) return [d.slice(0, 2), d.slice(2)].filter(Boolean).join("-");
  const area = d.startsWith("02") ? 2 : d.startsWith("050") || d.startsWith("0303") ? 4 : 3;
  const rest = d.slice(area);
  // 뒷자리 8자리 이상이면 가운데 4자리, 아니면 3자리
  const mid = d.startsWith("010") || d.startsWith("070") || rest.length >= 8 ? 4 : 3;
  return [d.slice(0, area), rest.slice(0, mid), rest.slice(mid)].filter(Boolean).join("-");
}

/** 매장 연락처 형식 검증 (가입 여부나 개통 여부는 확인하지 않음) */
export function isValidShopPhone(value: string) {
  const phone = value.trim();
  if (!/^\d+(?:-\d+)*$/.test(phone)) return false;

  const digits = phone.replaceAll("-", "");
  return /^(?:010\d{8}|070\d{8}|(?:02|0[3-6][0-9]|080|050[0-9]|0303)\d{7,8}|14\d{4}|1[568]\d{6})$/.test(digits);
}
