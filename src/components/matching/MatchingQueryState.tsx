import Link from "next/link";

import LoadingIndicator from "@/components/common/LoadingIndicator";
import type { useAuthSession } from "@/hooks/useAuthSession";

type Loadable = {
  isPending: boolean;
  error: Error | null;
  data: unknown;
  refetch: () => void;
};

export default function MatchingQueryState({
  session,
  queries,
  label,
}: {
  session: ReturnType<typeof useAuthSession>;
  queries: Loadable[];
  label: string;
}) {
  if (session.isError) {
    return (
      <MatchingReadError message="로그인 상태를 확인하지 못했어요." onRetry={session.refetch} />
    );
  }
  if (session.isPending) return <Loading />;
  if (!session.data) {
    return (
      <div className="p-medium flex flex-col gap-2">
        <p>{label}을 보려면 로그인해 주세요.</p>
        <Link href="/login" className="cursor-pointer underline">
          로그인하기
        </Link>
      </div>
    );
  }
  const failedQueries = queries.filter((query) => query.error && query.data === undefined);
  if (failedQueries.length) {
    return (
      <MatchingReadError
        message={`${label}을 불러오지 못했어요.`}
        onRetry={() => failedQueries.forEach((query) => query.refetch())}
      />
    );
  }
  if (queries.some(({ isPending }) => isPending)) return <Loading />;
  return null;
}

function Loading() {
  return <LoadingIndicator className="min-h-24" />;
}

export function MatchingReadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="p-medium flex flex-col gap-2">
      <p role="alert">{message}</p>
      <button type="button" className="w-fit cursor-pointer underline" onClick={onRetry}>
        다시 시도
      </button>
    </div>
  );
}

export function LoadMore({
  pending,
  failed,
  onClick,
}: {
  pending: boolean;
  failed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={pending}
      className="rounded-medium mx-auto my-3 block cursor-pointer border border-gray-300 px-4 py-2 disabled:cursor-wait"
      onClick={onClick}
    >
      {pending ? "불러오는 중" : failed ? "다시 시도" : "더 보기"}
    </button>
  );
}
