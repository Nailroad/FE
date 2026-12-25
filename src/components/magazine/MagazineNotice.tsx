export default function MagazineNotice({
  message,
  onRetry,
  error = false,
}: {
  message: string;
  onRetry?: () => void;
  error?: boolean;
}) {
  return (
    <div className="px-medium flex flex-col items-center gap-3 py-10 text-center">
      <p role={error ? "alert" : "status"} className="typo-body2-medium text-gray-600">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="typo-body2-medium cursor-pointer underline"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
