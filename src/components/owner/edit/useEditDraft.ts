/*
 * 사장님 페이지 - 샵 정보 수정 (탭 공통)
 * 탭에서 고치는 중인 값 - 저장 전까지는 이 화면에만 있음
 */
import { useLayoutEffect, useState } from "react";

/**
 * - draft: 고친 값 (안 고쳤으면 저장된 값)
 * - 저장 없이 탭 이동 / 뒤로가기 → 고친 값 버림
 *   (Next가 화면을 지우지 않고 숨겨둬서 그냥 두면 다시 왔을 때 남아 있음 → 숨길 때 비움)
 */
export function useEditDraft<T>(saved: T, onSave: (value: T) => Promise<void>) {
  const [edits, setEdits] = useState<T | null>(null);

  useLayoutEffect(() => () => setEdits(null), []);

  return {
    draft: edits ?? saved,
    setDraft: setEdits,
    dirty: edits !== null,
    save: async () => {
      if (edits === null) return;
      try {
        await onSave(edits);
        setEdits(null);
      } catch {
        // 실패하면 입력값 유지
      }
    },
  };
}
