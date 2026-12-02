"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import CountStepper from "@/components/quote/design/CountStepper";
import OptionButtons from "@/components/quote/design/OptionButtons";
import QuoteImageBox from "@/components/quote/design/QuoteImageBox";
import QuoteMemo from "@/components/quote/design/QuoteMemo";
import {
  type QuoteRemoval,
  type QuoteRemovalItem,
  useQuote,
} from "@/components/quote/QuoteProvider";
import { useDesignDetail } from "@/hooks/useDesignDetail";

const EXTENSION_OPTIONS = [
  { value: "yes", label: "네" },
  { value: "no", label: "아니요" },
] as const;

const REMOVAL_OPTIONS = [
  { value: "own", label: "자샵 제거" },
  { value: "other", label: "타샵 제거" },
  { value: "none", label: "아니요" },
] as const satisfies readonly { value: QuoteRemoval; label: string }[];

const REMOVAL_ITEM_OPTIONS = [
  { value: "gel", label: "젤 제거" },
  { value: "extension", label: "연장 제거" },
] as const satisfies readonly { value: QuoteRemovalItem; label: string }[];

type QuoteDesignScreenProps = {
  /** 디자인 상세에서 들어오면 디자인 id, 직접 올리기로 들어오면 없음 */
  designId?: number;
};

/**
 * 1. 견적 디자인 확인 (피그마 7835 / 8289 / 이미지 업로드)
 * - designId 있음: "선택한 디자인을 확인해주세요" + 디자인 사진
 * - designId 없음: "이미지를 업로드해주세요" + 업로드 칸 (사진 올린 뒤에도 제목 유지)
 * - 입력값은 QuoteProvider에 저장 → 다음 단계에서 돌아와도 유지
 * - 사진 + 연장 + 제거를 모두 골라야 다음 버튼 활성
 */
export default function QuoteDesignScreen({ designId }: QuoteDesignScreenProps) {
  const router = useRouter();
  const { draft, update } = useQuote();

  // 사진: 직접 올린 사진이 있으면 그것, 없으면 들어온 디자인 사진
  const image = draft.image ?? (designId ? { type: "design" as const, designId } : undefined);

  // 디자인 사진 불러오기 (실패하면 안내 + 다시 시도)
  const { data: detail, isError, refetch } = useDesignDetail(designId ?? 0);
  const imageSrc =
    image?.type === "upload"
      ? image.previewUrl
      : image?.type === "design"
        ? detail?.designImageUrl
        : undefined;

  const handleFileSelect = (file: File) => {
    if (draft.image?.type === "upload") URL.revokeObjectURL(draft.image.previewUrl); // 이전 미리보기 정리
    update({ image: { type: "upload", file, previewUrl: URL.createObjectURL(file) } });
  };

  const { extension, extensionCount = 1, removal, removalItems = [], memo = "" } = draft;
  const needsRemovalItems = removal === "own" || removal === "other";

  // 다음 버튼: 사진 + 연장(네면 개수) + 제거(자샵/타샵이면 항목 1개 이상)
  const canNext =
    !!imageSrc &&
    extension !== undefined &&
    removal !== undefined &&
    (!needsRemovalItems || removalItems.length > 0);

  const handleNext = () => {
    update({ designId, image, extensionCount: extension ? extensionCount : undefined });
    router.push("/quote/type");
  };

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pb-[calc(12px+52px+max(34px,env(safe-area-inset-bottom))+24px)]">
      <TopBar
        left={
          <button
            type="button"
            aria-label="이전 페이지"
            onClick={() => router.back()}
            className="cursor-pointer text-gray-900"
          >
            <NavArrowBackIcon />
          </button>
        }
      />

      <div className="flex flex-col gap-7">
        <h1 className="px-medium typo-title1-semibold whitespace-pre-line text-black">
          {designId ? "선택한 디자인을\n확인해주세요" : "이미지를\n업로드해주세요"}
        </h1>

        <div className="px-medium gap-xlarge flex flex-col">
          <QuoteImageBox
            src={imageSrc}
            loading={image?.type === "design" && !imageSrc && !isError}
            error={image?.type === "design" && !imageSrc && isError}
            onRetry={() => refetch()}
            onFileSelect={handleFileSelect}
          />

          {/* 연장 */}
          <section className="gap-medium2 flex flex-col">
            <h2 className="typo-body1-semibold text-black">연장이 필요하신가요?</h2>
            <OptionButtons
              options={EXTENSION_OPTIONS}
              selected={extension === undefined ? [] : [extension ? "yes" : "no"]}
              onSelect={(value) => update({ extension: value === "yes" })}
            />
          </section>

          {extension && (
            <div className="gap-large flex items-center">
              <span className="typo-body2-medium text-gray-600">연장 개수</span>
              <CountStepper
                value={extensionCount}
                onChange={(count) => update({ extensionCount: count })}
              />
            </div>
          )}

          {/* 제거 */}
          <section className="gap-medium2 flex flex-col">
            <h2 className="typo-body1-semibold text-black">제거가 필요하신가요?</h2>
            <OptionButtons
              options={REMOVAL_OPTIONS}
              selected={removal ? [removal] : []}
              onSelect={(value) =>
                update({ removal: value, removalItems: value === "none" ? [] : removalItems })
              }
            />
          </section>

          {/* 자샵 / 타샵 제거를 골랐을 때만, 여러 개 선택 */}
          {needsRemovalItems && (
            <section className="gap-medium2 flex flex-col">
              <h2 className="typo-body1-semibold text-black">제거가 필요한 항목을 선택해주세요</h2>
              <OptionButtons
                options={REMOVAL_ITEM_OPTIONS}
                selected={removalItems}
                onSelect={(value) =>
                  update({
                    removalItems: removalItems.includes(value)
                      ? removalItems.filter((item) => item !== value)
                      : [...removalItems, value],
                  })
                }
              />
            </section>
          )}

          <QuoteMemo value={memo} onChange={(value) => update({ memo: value })} />
        </div>
      </div>

      {/* 하단 버튼: 흰 배경 바를 화면 맨 아래까지 깔아서 스크롤한 내용이 버튼 주변에 비치지 않게 */}
      <div className="px-medium bg-gray-0 fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] pt-3 pb-[max(34px,env(safe-area-inset-bottom))]">
        <Button disabled={!canNext} onClick={handleNext}>
          다음
        </Button>
      </div>
    </main>
  );
}
