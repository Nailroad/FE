const KEY = "nailroad:quote-return";

export function rememberQuoteEntry(search: string) {
  const params = new URLSearchParams(search);
  const designId = params.get("designId");
  const shopId = params.get("shopId");
  const query = new URLSearchParams();
  for (const [name, value] of [
    ["designId", designId],
    ["shopId", shopId],
  ] as const) {
    if (value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)))
      query.set(name, value);
  }

  try {
    sessionStorage.removeItem("nailroad:my-login-return");
    sessionStorage.setItem(KEY, query.size ? `/quote?${query}` : "/quote");
  } catch {
    // 저장소를 사용할 수 없으면 로그인 후 기본 경로로 이동
  }
}

export function takeQuoteEntry() {
  try {
    const value = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (
      value &&
      /^\/quote(?:\?(?:designId|shopId)=[1-9]\d*(?:&(?:designId|shopId)=[1-9]\d*)?)?$/.test(value)
    )
      return value;
  } catch {
    // 저장소 사용 불가
  }
}
