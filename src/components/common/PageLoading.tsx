import LoadingIndicator from "./LoadingIndicator";

export default function PageLoading() {
  return (
    <div className="bg-background flex min-h-48 flex-1" aria-busy="true">
      <LoadingIndicator className="w-full flex-1" />
    </div>
  );
}
