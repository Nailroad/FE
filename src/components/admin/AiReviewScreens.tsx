"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { adminReviews, saveAdminReview } from "@/apis/admin";
import { AdminHeader, AdminTabs } from "@/components/admin/AdminControls";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import type { DesignFilterKey } from "@/components/design/DesignFilterBar";
import BottomSheet from "@/components/design/filter/BottomSheet";
import ChipOptions from "@/components/design/filter/ChipOptions";
import ColorOptions from "@/components/design/filter/ColorOptions";
import { getColorSwatch, getFilterOptions } from "@/components/design/filter/filterOptions";
import ShapeOptions from "@/components/design/filter/ShapeOptions";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import { useAdminAction, useAdminPages, useAdminQuery } from "@/hooks/useAdminQueries";
import { useDesignFilters } from "@/hooks/useDesignFilters";
import type { AdminReviewItem, AdminReviewPage, ReviewInput } from "@/types/adminApi";

const LABELS = [
  { key: "category", label: "카테고리" },
  { key: "shape", label: "쉐입" },
  { key: "color", label: "컬러" },
  { key: "hashtag", label: "해시태그" },
] as const;

function ReviewEditor({
  design,
  onPrevious,
  onNext,
  reviewed = false,
  onSaved,
}: {
  design: AdminReviewItem;
  reviewed?: boolean;
  onSaved: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const [selected, setSelected] = useState<Record<DesignFilterKey, string[]>>({
    category: design.styles.map((item) => item.code),
    shape: design.shapes.map((item) => item.code),
    color: design.colors.slice(0, 1).map((item) => item.code),
    hashtag: design.hashtags.map((item) => item.code),
  });
  const [sheet, setSheet] = useState<DesignFilterKey | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const filters = useDesignFilters();
  const options = getFilterOptions(filters.data);
  const mutation = useAdminAction((token, input: ReviewInput) =>
    saveAdminReview(token, design.designId, input),
  );
  const valid =
    LABELS.every(
      ({ key }) =>
        selected[key].length > 0 &&
        selected[key].every((code) => options[key].some((option) => option.code === code)),
    ) && selected.color.length === 1;
  const labelFor = (key: DesignFilterKey, code: string) =>
    options[key].find((item) => item.code === code)?.label ?? code;
  const toggle = (value: string) =>
    setDraft((current) =>
      sheet === "color"
        ? [value]
        : current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value],
    );
  return (
    <>
      <section className="px-medium flex flex-1 flex-col gap-5">
        <p className="typo-body1-medium mt-2 -mb-2 text-center text-gray-600">{design.shopName}</p>
        <div className="rounded-medium2 relative aspect-[343/280] overflow-hidden bg-gray-100">
          <Image
            src={design.designImageUrl}
            alt="검수할 네일 디자인"
            fill
            sizes="448px"
            className="object-cover"
            unoptimized
          />
          {onPrevious && (
            <button
              type="button"
              aria-label="이전 디자인"
              onClick={onPrevious}
              className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white"
            >
              <NavArrowBackIcon />
            </button>
          )}
          {onNext && (
            <button
              type="button"
              aria-label="다음 디자인"
              onClick={onNext}
              className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white"
            >
              <NavArrowBackIcon className="rotate-180" />
            </button>
          )}
        </div>
        {LABELS.map(({ key, label }) => (
          <div key={key} className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-3">
            <h2 className="typo-body1-medium pt-2">{label}</h2>
            <div className="flex flex-wrap gap-2">
              {selected[key].map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-label={item + (key === "color" ? " 변경" : " 제거")}
                  onClick={() => {
                    if (key === "color") {
                      setDraft([item]);
                      setSheet(key);
                    } else setSelected((s) => ({ ...s, [key]: s[key].filter((v) => v !== item) }));
                  }}
                  className="rounded-medium typo-body2-medium flex h-[34px] cursor-pointer items-center gap-1.5 border border-gray-300 px-2"
                >
                  {key === "color" && (
                    <span
                      className="size-4 rounded-full border border-gray-300"
                      style={{
                        background: getColorSwatch({ code: item, label: labelFor(key, item) }),
                      }}
                    />
                  )}
                  {labelFor(key, item)}
                  {key !== "color" && <CloseIcon size={14} className="text-gray-500" />}
                </button>
              ))}
              {(key !== "color" || !selected.color.length) && (
                <button
                  type="button"
                  aria-label={label + (key === "color" ? " 선택" : " 추가")}
                  onClick={() => {
                    setDraft(selected[key]);
                    setSheet(key);
                  }}
                  className="rounded-medium flex size-[34px] cursor-pointer items-center justify-center border border-gray-300"
                >
                  {key === "color" ? "선택" : <PlusIcon size={16} />}
                </button>
              )}
            </div>
          </div>
        ))}
        {design.designId < 0 && <ContentNotice message="테스트용 예시 디자인이에요." />}
        {filters.isError && (
          <ContentNotice
            error
            message={filters.error.message}
            onRetry={() => void filters.refetch()}
          />
        )}
        {mutation.isError && (
          <p role="alert" className="typo-body2-medium text-primary-500">
            {mutation.error.message}
          </p>
        )}
        <Button
          loading={mutation.isPending}
          disabled={design.designId < 0 || !valid || filters.isPending}
          onClick={() =>
            mutation.mutate(
              {
                styles: selected.category,
                shapes: selected.shape,
                colors: selected.color,
                hashtags: selected.hashtag,
              },
              { onSuccess: onSaved },
            )
          }
          className="mt-auto mb-4 cursor-pointer"
        >
          {reviewed ? "수정 내용 저장" : "저장 및 검수 완료"}
        </Button>
      </section>
      {sheet && (
        <BottomSheet
          open
          onClose={() => setSheet(null)}
          label={LABELS.find((item) => item.key === sheet)!.label}
          heightClassName="max-h-[90dvh]"
        >
          <h2 className="typo-heading2-semibold text-center">
            {LABELS.find((item) => item.key === sheet)!.label}
          </h2>
          <div className="min-h-0 overflow-y-auto py-3">
            {sheet === "color" ? (
              <ColorOptions options={options.color} selected={draft} onToggle={toggle} />
            ) : sheet === "shape" ? (
              <ShapeOptions options={options.shape} selected={draft} onToggle={toggle} />
            ) : sheet === "hashtag" ? (
              <div className="flex flex-col gap-4">
                {filters.data?.hashtagGroups.map((group) => (
                  <section key={group.label} className="flex flex-col gap-2">
                    <h3 className="px-medium typo-caption1-medium text-gray-600">{group.label}</h3>
                    <ChipOptions options={group.items} selected={draft} onToggle={toggle} />
                  </section>
                ))}
              </div>
            ) : (
              <ChipOptions options={options[sheet]} selected={draft} onToggle={toggle} />
            )}
          </div>
          <div className="px-medium flex gap-3">
            <button
              type="button"
              disabled={sheet === "color"}
              onClick={() => setDraft([])}
              className="typo-body1-medium rounded-medium2 h-[52px] w-[89px] shrink-0 cursor-pointer border border-gray-300"
            >
              초기화
            </button>
            <Button
              disabled={sheet === "color" && draft.length !== 1}
              onClick={() => {
                setSelected((current) => ({ ...current, [sheet]: draft }));
                setSheet(null);
              }}
            >
              적용하기
            </Button>
          </div>
        </BottomSheet>
      )}
    </>
  );
}

export function AiReviewListScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("tab") === "done" ? "done" : "pending";
  const [index, setIndex] = useState(0);
  const query = useAdminPages<AdminReviewItem, AdminReviewPage>(["reviews", tab], (token, cursor) =>
    adminReviews(token, tab === "done", cursor),
  );
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const count = query.data?.pages[0];
  const currentIndex = Math.min(index, Math.max(0, items.length - 1));
  const selected = items[currentIndex];
  return (
    <main className="flex flex-1 flex-col">
      <AdminHeader title="AI 분류 검수" />
      <AdminTabs
        items={[
          { value: "pending", label: "검수 대기 (" + (count?.pendingCount ?? 0) + ")" },
          { value: "done", label: "검수 완료 (" + (count?.reviewedCount ?? 0) + ")" },
        ]}
        value={tab}
        onChange={(value) => {
          setIndex(0);
          router.replace("/admin/ai-review?tab=" + value);
        }}
      />
      {query.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : query.isError ? (
        <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
      ) : tab === "pending" ? (
        selected ? (
          <ReviewEditor
            key={selected.designId}
            design={selected}
            onPrevious={currentIndex > 0 ? () => setIndex(currentIndex - 1) : undefined}
            onNext={
              currentIndex + 1 < items.length
                ? () => setIndex(currentIndex + 1)
                : query.hasNextPage && !query.isFetchingNextPage
                  ? () =>
                      void query.fetchNextPage().then((result) => {
                        if (
                          (result.data?.pages.flatMap((page) => page.items).length ?? 0) >
                          items.length
                        )
                          setIndex(currentIndex + 1);
                      })
                  : undefined
            }
            onSaved={() => setIndex(0)}
          />
        ) : (
          <ContentNotice message="검수 대기 디자인이 없어요." />
        )
      ) : (
        <section className="px-medium flex flex-col gap-3 pt-4">
          <p className="typo-body2-medium text-gray-600">총 {count?.reviewedCount ?? 0}건</p>
          <div className="grid grid-cols-3 gap-x-2 gap-y-3">
            {items.map((item) => (
              <Link
                key={item.designId}
                href={"/admin/ai-review/" + item.designId}
                className="flex flex-col gap-1.5"
              >
                <span className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-100">
                  <Image
                    src={item.designImageUrl}
                    fill
                    sizes="120px"
                    alt="검수 완료 디자인"
                    className="object-cover"
                    unoptimized
                  />
                </span>
                <span className="typo-body2-medium">{item.shopName}</span>
              </Link>
            ))}
          </div>
          {!items.length && <ContentNotice message="검수 완료 디자인이 없어요." />}
          {query.hasNextPage && (
            <Button loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              더보기
            </Button>
          )}
        </section>
      )}
    </main>
  );
}

export function AiReviewDetailScreen() {
  const { designId } = useParams<{ designId: string }>();
  const router = useRouter();
  const query = useAdminQuery(["review", Number(designId)], async (token) => {
    let cursor: number | undefined;
    do {
      const page = await adminReviews(token, true, cursor);
      const item = page.items.find((item) => item.designId === Number(designId));
      if (item) return item;
      cursor = page.hasNext ? (page.nextCursor ?? undefined) : undefined;
    } while (cursor !== undefined);
    return null;
  });
  const design = query.data;
  return (
    <main className="flex flex-1 flex-col">
      <AdminHeader back="/admin/ai-review?tab=done" />
      {query.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : query.isError ? (
        <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
      ) : design ? (
        <ReviewEditor
          key={design.designId}
          design={design}
          reviewed
          onSaved={() => router.replace("/admin/ai-review?tab=done")}
        />
      ) : (
        <ContentNotice error message="검수 정보를 찾을 수 없어요." />
      )}
    </main>
  );
}
