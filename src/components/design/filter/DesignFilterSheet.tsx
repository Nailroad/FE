"use client";

import { Fragment } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import { DESIGN_FILTERS, type DesignFilterKey } from "@/components/design/DesignFilterBar";
import BottomSheet from "@/components/design/filter/BottomSheet";
import ChipOptions from "@/components/design/filter/ChipOptions";
import ColorOptions from "@/components/design/filter/ColorOptions";
import { getFilterOptions, HASHTAG_GROUP_LABELS } from "@/components/design/filter/filterOptions";
import FilterTagChip from "@/components/design/filter/FilterTagChip";
import ShapeOptions from "@/components/design/filter/ShapeOptions";
import type { useDesignFilters } from "@/hooks/useDesignFilters";

type DesignFilterSheetProps = {
  open: boolean;
  filterQuery: ReturnType<typeof useDesignFilters>;
  tab: DesignFilterKey;
  onTabChange: (tab: DesignFilterKey) => void;
  selected: Record<DesignFilterKey, string[]>;
  onToggle: (tab: DesignFilterKey, value: string) => void;
  tags?: { key: DesignFilterKey; value: string }[];
  onClose: () => void;
  onReset?: () => void;
  onApply?: () => void;
};

export default function DesignFilterSheet({
  open,
  filterQuery,
  tab,
  onTabChange,
  selected,
  onToggle,
  tags = [],
  onClose,
  onReset,
  onApply,
}: DesignFilterSheetProps) {
  const tabLabel = DESIGN_FILTERS.find((filter) => filter.key === tab)?.label;
  const options = getFilterOptions(filterQuery.data);

  return (
    <BottomSheet open={open} onClose={onClose} label="디자인 필터">
      <div className="gap-xlarge flex min-h-0 flex-1 flex-col self-stretch">
        <div className="flex flex-col self-stretch">
          <div role="tablist" className="px-medium gap-medium flex">
            {DESIGN_FILTERS.map(({ key, label }) => {
              const active = key === tab;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(key)}
                  className={`pb-medium relative cursor-pointer transition-colors ${active ? "typo-body1-semibold text-gray-900" : "typo-body1-medium text-gray-500"}`}
                >
                  {label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-px h-0.5 bg-gray-900"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <hr className="border-gray-300" />
        </div>

        {/* key: 탭을 바꾸면 목록을 새로 그려 맨 위부터 보이게 (이전 탭 스크롤 위치가 남지 않게) */}
        <div
          key={tab}
          className="gap-large flex min-h-0 flex-1 flex-col self-stretch overflow-y-auto pb-4"
        >
          <h2 className="typo-body1-semibold text-center text-gray-900">{tabLabel}</h2>
          {filterQuery.isPending ? (
            <ContentNotice loading message="필터를 불러오고 있어요." />
          ) : filterQuery.isError ? (
            <ContentNotice
              error
              message="필터를 불러오지 못했어요."
              onRetry={() => void filterQuery.refetch()}
            />
          ) : options[tab].length === 0 ? (
            <ContentNotice message="선택할 수 있는 필터가 없어요." />
          ) : (
            <>
              {tab === "category" && (
                <ChipOptions
                  options={options.category}
                  selected={selected.category}
                  onToggle={(value) => onToggle("category", value)}
                />
              )}
              {tab === "color" && (
                <ColorOptions
                  options={options.color}
                  selected={selected.color}
                  onToggle={(value) => onToggle("color", value)}
                />
              )}
              {tab === "shape" && (
                <ShapeOptions
                  options={options.shape}
                  selected={selected.shape}
                  onToggle={(value) => onToggle("shape", value)}
                />
              )}
              {tab === "hashtag" &&
                filterQuery.data?.hashtagGroups.map((group) => (
                  <section key={group.group} className="gap-medium flex flex-col">
                    <h3 className="px-medium typo-caption1-medium text-gray-600">
                      {HASHTAG_GROUP_LABELS[group.group] ?? group.label}
                    </h3>
                    <ChipOptions
                      options={group.items}
                      selected={selected.hashtag}
                      onToggle={(value) => onToggle("hashtag", value)}
                    />
                  </section>
                ))}
            </>
          )}
        </div>
      </div>

      <div className="gap-medium2 flex flex-col self-stretch">
        {tags.length > 0 && (
          <div className="px-medium gap-medium2 flex [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden">
            {tags.map(({ key, value }, i) => {
              const label = options[key].find((item) => item.code === value)?.label;
              if (!label) return null;
              return (
                <Fragment key={`${key}-${value}`}>
                  {i > 0 && tags[i - 1].key !== key && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-px shrink-0 self-center bg-gray-300"
                    />
                  )}
                  <FilterTagChip label={label} onClick={() => onToggle(key, value)} />
                </Fragment>
              );
            })}
          </div>
        )}

        <div className="px-medium gap-medium flex">
          <button
            type="button"
            onClick={onReset}
            className="typo-body1-medium rounded-medium2 flex h-[52px] w-[89px] shrink-0 cursor-pointer items-center justify-center border border-gray-300 p-2.5 text-gray-900"
          >
            초기화
          </button>
          <Button
            disabled={!filterQuery.isSuccess}
            onClick={onApply}
            className="flex-1 cursor-pointer"
          >
            적용하기
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
