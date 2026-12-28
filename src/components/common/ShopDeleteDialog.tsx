"use client";

import Button from "@/components/common/Button";
import CloseIcon from "@/components/icons/CloseIcon";
import MyDialog from "@/components/my/MyDialog";

export default function ShopDeleteDialog({
  loading,
  error,
  onCancel,
  onConfirm,
}: {
  loading: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <MyDialog
      label="해당 샵을 삭제하시겠습니까?"
      onDismiss={() => {
        if (!loading) onCancel();
      }}
    >
      <div className="p-medium relative pt-[60px]">
        <button
          type="button"
          aria-label="닫기"
          disabled={loading}
          onClick={onCancel}
          className="absolute top-4 right-4 cursor-pointer text-gray-600"
        >
          <CloseIcon size={20} />
        </button>
        <h2 className="typo-heading2-semibold text-center">해당 샵을 삭제하시겠습니까?</h2>
        {error && (
          <p role="alert" className="typo-body2-medium text-primary-500 mt-3">
            {error}
          </p>
        )}
        <div className="mt-10 grid grid-cols-2 gap-[9px]">
          <button
            type="button"
            disabled={loading}
            className="rounded-medium typo-body2-medium h-[46px] cursor-pointer border border-gray-300"
            onClick={onCancel}
          >
            취소
          </button>
          <Button loading={loading} className="h-[46px]!" onClick={onConfirm}>
            삭제
          </Button>
        </div>
      </div>
    </MyDialog>
  );
}
