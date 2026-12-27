const KEY = "nailroad:my-login-return";

export function rememberMyLogin() {
  try {
    sessionStorage.removeItem("nailroad:quote-return");
    sessionStorage.setItem(KEY, "/my");
  } catch {
    // 저장소 사용 불가
  }
}

export function takeMyLoginReturn() {
  try {
    const value = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return value === "/my" ? value : undefined;
  } catch {
    return undefined;
  }
}
