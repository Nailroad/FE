/*
 * 사장님 페이지 - 샵 정보 등록 · 수정 공통
 * 저장 버튼 상태 - 저장 중(버튼 막기) + 실패 문구
 */
"use client";

import { useRef, useState } from "react";

export function useSaveAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  // 버튼이 막히기 전에 두 번 눌려도 한 번만 (디자인 중복 등록 방지)
  const runningRef = useRef(false);

  /** 저장 중이면 무시, 실패하면 에러 문구만 남김 */
  const run = async (action: () => Promise<void>) => {
    if (runningRef.current) return;
    runningRef.current = true;
    setPending(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장하지 못했어요. 다시 시도해주세요.");
    } finally {
      runningRef.current = false;
      setPending(false);
    }
  };

  return { run, pending, error };
}
