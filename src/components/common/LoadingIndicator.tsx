type LoadingIndicatorProps = {
  message?: string;
  className?: string;
};

export default function LoadingIndicator({
  message = "불러오고 있어요.",
  className = "",
}: LoadingIndicatorProps) {
  return (
    <div role="status" className={`flex items-center justify-center py-6 ${className}`}>
      <span
        aria-hidden="true"
        className="border-primary-100 border-t-primary-500 size-7 rounded-full border-[3px] motion-safe:animate-spin"
      />
      <span className="sr-only">{message}</span>
    </div>
  );
}
