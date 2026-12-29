"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";

import Button from "@/components/common/Button";
import BottomActionBar from "@/components/quote/BottomActionBar";
import InfoCard from "@/components/quote/confirm/InfoCard";
import { useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import {
  preferredScheduleLabels,
  preferredSlotsForSchedule,
} from "@/components/quote/schedule/preferredSlots";
import { useCreateEstimate } from "@/hooks/useCreateEstimate";
import { useDesignDetail } from "@/hooks/useDesignDetail";

const REMOVAL_LABELS = { own: "자샵 제거", other: "타샵 제거", none: "아니요" } as const;
const REMOVAL_ITEM_LABELS = { gel: "젤 제거", extension: "연장 제거" } as const;

/**
 * 5. 견적 요청 정보 확인
 * - 요청 성공 후 완료 화면으로 이동
 */
export default function QuoteConfirmScreen() {
  const router = useRouter();
  const { draft, markSubmitted } = useQuote();
  const mutation = useCreateEstimate();
  const submitting = useRef(false);
  const { image, extension, removal, memo, requestType, region, radiusKm, schedules = [] } = draft;

  const { data: detail } = useDesignDetail(image?.type === "design" ? image.designId : 0);
  const imageSrc = image?.type === "upload" ? image.previewUrl : detail?.designImageUrl;

  const designRows = [
    { label: "연장 여부", value: extension === undefined ? "" : extension ? "네" : "아니요" },
    {
      label: "연장 개수",
      value: extension && draft.extensionCount ? `${draft.extensionCount}개` : "",
    },
    { label: "제거 여부", value: removal ? REMOVAL_LABELS[removal] : "" },
    {
      label: "제거 항목",
      value:
        removal && removal !== "none"
          ? (draft.removalItems?.map((item) => REMOVAL_ITEM_LABELS[item]).join(", ") ?? "")
          : "",
    },
    { label: "요청 사항", value: memo ?? "" },
  ].filter((row) => row.value);

  const requestRows = [
    {
      label: "요청 방식",
      value: requestType === "direct" ? "지정한 샵에 요청" : "여러 샵에 요청",
    },
    requestType === "direct"
      ? { label: "요청 샵", value: draft.shopName ?? "" }
      : { label: "요청 지역", value: region ? `${region.address} 반경 ${radiusKm}km` : "" },
    {
      label: "희망 일정",
      value: preferredScheduleLabels(schedules.flatMap(preferredSlotsForSchedule)).join("\n"),
      multiline: true,
    },
  ].filter((row) => row.value);

  const handleSubmit = async () => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await mutation.mutateAsync(draft);
      markSubmitted();
      router.push("/quote/complete");
    } catch {
      submitting.current = false;
    }
  };

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar />

      <div className="flex flex-col gap-7">
        <QuoteTitle>{"견적 요청 정보를\n확인해주세요"}</QuoteTitle>

        <div className="px-medium gap-medium2 flex flex-col">
          <div className="rounded-medium2 relative h-[280px] w-full overflow-hidden bg-[#eaeaea]">
            {imageSrc && (
              <Image src={imageSrc} alt="견적 디자인" fill unoptimized className="object-cover" />
            )}
          </div>
          <InfoCard title="디자인 정보" rows={designRows} />

          <InfoCard title="견적 요청 정보" rows={requestRows} />
        </div>
      </div>

      <BottomActionBar>
        {mutation.error && (
          <p role="alert" className="typo-body2-medium text-[#ed5564]">
            {mutation.error.message}
          </p>
        )}
        <Button loading={mutation.isPending} disabled={mutation.isSuccess} onClick={handleSubmit}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
