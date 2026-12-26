"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { AdminHeader, AdminTabs } from "@/components/admin/AdminControls";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import type { DesignFilterKey } from "@/components/design/DesignFilterBar";
import BottomSheet from "@/components/design/filter/BottomSheet";
import ChipOptions from "@/components/design/filter/ChipOptions";
import ColorOptions from "@/components/design/filter/ColorOptions";
import { COLOR_SWATCHES, FILTER_OPTIONS } from "@/components/design/filter/filterOptions";
import ShapeOptions from "@/components/design/filter/ShapeOptions";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import { reviewDesigns } from "@/mocks/admin/management";
import type { AdminReviewDesign } from "@/types/adminManagement";

const LABELS = [
  { key: "category", label: "카테고리" },
  { key: "shape", label: "쉐입" },
  { key: "color", label: "컬러" },
  { key: "hashtag", label: "해시태그" },
] as const;

const HASHTAG_GROUPS = [
  {
    label: "분위기·콘셉트",
    tags: [
      "#여리여리",
      "#키치네일",
      "#청순네일",
      "#심플네일",
      "#과즙네일",
      "#뮤트네일",
      "#발레코어네일",
      "#갸루네일",
      "#쇠맛네일",
      "#보헤미안네일",
      "#오리엔탈네일",
      "#뉘앙스네일",
    ],
  },
  {
    label: "무늬·모티브",
    tags: ["#니트네일", "#낙서네일", "#레오파드", "#체크네일", "#마블네일", "#벚꽃네일"],
  },
  {
    label: "세부 표현·마감",
    tags: ["#수채화네일", "#3D네일", "#치크네일", "#비비드네일", "#오로라네일"],
  },
  {
    label: "상황·용도",
    tags: ["#웨딩네일", "#졸업네일", "#여행네일", "#페스티벌네일", "#파티네일", "#연말네일"],
  },
  { label: "퍼스널컬러", tags: ["#여쿨네일", "#봄웜네일", "#가을웜네일", "#겨쿨네일"] },
  { label: "현재 시즌", tags: ["#가을네일", "#겨울네일"] },
];

function ReviewEditor({
  design,
  onPrevious,
  onNext,
}: {
  design: AdminReviewDesign;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const [selected, setSelected] = useState<Record<DesignFilterKey, string[]>>({
    category: design.category,
    shape: design.shape,
    color: design.color,
    hashtag: design.hashtag,
  });
  const [sheet, setSheet] = useState<DesignFilterKey | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [notice, setNotice] = useState(false);
  const toggle = (value: string) =>
    setDraft((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  return (
    <>
      <section className="px-medium flex flex-1 flex-col gap-5">
        <p className="typo-body1-medium mt-2 -mb-2 text-center text-gray-600">{design.shopName}</p>
        <div className="rounded-medium2 relative aspect-[343/280] overflow-hidden bg-gray-100">
          <Image
            src={design.imageUrl}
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
                  aria-label={item + " 제거"}
                  onClick={() =>
                    setSelected((s) => ({ ...s, [key]: s[key].filter((v) => v !== item) }))
                  }
                  className="rounded-medium typo-body2-medium flex h-[34px] cursor-pointer items-center gap-1.5 border border-gray-300 px-2"
                >
                  {key === "color" && (
                    <span
                      className="size-4 rounded-full border border-gray-300"
                      style={{ background: COLOR_SWATCHES[item] }}
                    />
                  )}
                  {item}
                  <CloseIcon size={14} className="text-gray-500" />
                </button>
              ))}
              <button
                type="button"
                aria-label={label + " 추가"}
                onClick={() => {
                  setDraft(selected[key]);
                  setSheet(key);
                }}
                className="rounded-medium flex size-[34px] cursor-pointer items-center justify-center border border-gray-300"
              >
                <PlusIcon size={16} />
              </button>
            </div>
          </div>
        ))}
        {notice && (
          <p role="status" className="typo-body2-medium text-gray-600">
            검수 결과 저장 API 연동 준비 중이에요.
          </p>
        )}
        <Button onClick={() => setNotice(true)} className="mt-auto mb-4 cursor-pointer">
          {design.reviewed ? "수정 내용 저장" : "저장 및 검수 완료"}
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
              <ColorOptions selected={draft} onToggle={toggle} />
            ) : sheet === "shape" ? (
              <ShapeOptions selected={draft} onToggle={toggle} />
            ) : sheet === "hashtag" ? (
              <div className="flex flex-col gap-4">
                {HASHTAG_GROUPS.map(({ label, tags }) => (
                  <section key={label} className="flex flex-col gap-2">
                    <h3 className="px-medium typo-caption1-medium text-gray-600">{label}</h3>
                    <ChipOptions
                      options={tags.filter((tag) => FILTER_OPTIONS.hashtag.includes(tag))}
                      selected={draft}
                      onToggle={toggle}
                    />
                  </section>
                ))}
              </div>
            ) : (
              <ChipOptions options={FILTER_OPTIONS[sheet]} selected={draft} onToggle={toggle} />
            )}
          </div>
          <div className="px-medium flex gap-3">
            <button
              type="button"
              onClick={() => setDraft([])}
              className="typo-body1-medium rounded-medium2 h-[52px] w-[89px] shrink-0 cursor-pointer border border-gray-300"
            >
              초기화
            </button>
            <Button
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
  const pending = reviewDesigns.filter((item) => !item.reviewed);
  const done = reviewDesigns.filter((item) => item.reviewed);
  const selected = pending[index];
  return (
    <main className="flex flex-1 flex-col">
      <AdminHeader title="AI 분류 검수" />
      <AdminTabs
        items={[
          { value: "pending", label: "검수 대기 (" + pending.length + ")" },
          { value: "done", label: "검수 완료 (" + done.length + ")" },
        ]}
        value={tab}
        onChange={(value) => router.replace("/admin/ai-review?tab=" + value)}
      />
      {tab === "pending" ? (
        selected ? (
          <ReviewEditor
            key={selected.designId}
            design={selected}
            onPrevious={() => setIndex((index + pending.length - 1) % pending.length)}
            onNext={() => setIndex((index + 1) % pending.length)}
          />
        ) : (
          <ContentNotice message="검수 대기 디자인이 없어요." />
        )
      ) : (
        <section className="px-medium flex flex-col gap-3 pt-4">
          <p className="typo-body2-medium text-gray-600">총 {done.length}건</p>
          <div className="grid grid-cols-3 gap-x-2 gap-y-3">
            {done.map((item) => (
              <Link
                key={item.designId}
                href={"/admin/ai-review/" + item.designId}
                className="flex flex-col gap-1.5"
              >
                <span className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-100">
                  <Image
                    src={item.thumbnailUrl}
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
        </section>
      )}
    </main>
  );
}

export function AiReviewDetailScreen() {
  const { designId } = useParams<{ designId: string }>();
  const design = reviewDesigns.find((item) => item.designId === Number(designId) && item.reviewed);
  return (
    <main className="flex flex-1 flex-col">
      <AdminHeader back="/admin/ai-review?tab=done" />
      {design ? (
        <ReviewEditor key={design.designId} design={design} />
      ) : (
        <ContentNotice error message="검수 정보를 찾을 수 없어요." />
      )}
    </main>
  );
}
