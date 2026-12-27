export type MatchingMode = "owner" | "customer";

function modeKey(userId: number) {
  return `nailroad:matching-mode:${userId}`;
}

export function readMatchingMode(userId: number): MatchingMode {
  try {
    return sessionStorage.getItem(modeKey(userId)) === "customer" ? "customer" : "owner";
  } catch {
    return "owner";
  }
}

export function saveMatchingMode(userId: number, mode: MatchingMode) {
  try {
    sessionStorage.setItem(modeKey(userId), mode);
  } catch {}
}

export function clearMatchingMode(userId: number) {
  try {
    sessionStorage.removeItem(modeKey(userId));
  } catch {}
}
