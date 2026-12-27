"use client";

import { useState } from "react";

import Button from "@/components/common/Button";
import MyDialog from "@/components/my/MyDialog";

const MAX_REASON_LENGTH = 100;

export default function ShopRejectSheet({
  onDismiss,
  onReject,
  loading,
  error,
}: {
  onDismiss: () => void;
  onReject: (reason: string) => void;
  loading: boolean;
  error?: string;
}) {
  const [reason, setReason] = useState("");

  return (
    <MyDialog
      label="반려 사유"
      variant="sheet"
      onDismiss={() => {
        if (!loading) onDismiss();
      }}
    >
      <div className="px-medium pt-3 pb-[max(16px,env(safe-area-inset-bottom))]">
        <div aria-hidden="true" className="mx-auto mb-3 h-1 w-[60px] rounded-full bg-gray-300" />
        <h2 className="typo-heading2-semibold">반려 사유</h2>
        <p className="typo-body2-medium mt-1 text-gray-600">
          입점 신청을 반려하는 사유를 입력해 주세요.
        </p>
        <textarea
          aria-label="반려 사유"
          value={reason}
          disabled={loading}
          maxLength={MAX_REASON_LENGTH}
          placeholder="반려 사유를 입력해 주세요."
          onChange={(event) => {
            setReason(event.target.value);
          }}
          className="rounded-medium typo-body2-medium focus:border-primary-500 mt-3 h-[104px] w-full resize-none border border-gray-300 p-4 focus:outline-none"
        />
        <p className="typo-caption1-medium text-right text-gray-500">
          {reason.length}/{MAX_REASON_LENGTH}
        </p>
        {error && (
          <p role="status" className="typo-caption1-medium mt-2 text-gray-600">
            {error}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onDismiss}
            className="typo-body1-semibold rounded-medium2 h-[50px] cursor-pointer border border-gray-300"
          >
            취소
          </button>
          <Button
            className="h-[50px] cursor-pointer"
            loading={loading}
            disabled={!reason.trim()}
            onClick={() => onReject(reason.trim())}
          >
            반려
          </Button>
        </div>
      </div>
    </MyDialog>
  );
}
