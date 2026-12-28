"use client";

import { useState } from "react";

import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import type { SignupTerm } from "@/types/auth";

const checkboxStyle =
  "size-5 shrink-0 cursor-pointer appearance-none rounded-full border border-gray-400 checked:bg-gray-400 checked:shadow-[inset_0_0_0_3px_white]";

function getTermTitle(content: string, index: number) {
  const firstLine = content.trimStart().split(/\r?\n/, 1)[0].trim();
  const title = firstLine.replace(/^#{1,6}\s+/, "").replace(/\*\*/g, "");
  const isHeading =
    /^#{1,6}\s+/.test(firstLine) ||
    /[（(](필수|선택)[）)]$/.test(title) ||
    /^(서비스 이용약관|개인정보 약관|개인정보 수집 및 이용 동의|SMS 광고 및 알림 수신 동의)$/.test(title);

  return isHeading ? title.replace(/\s*[（(](필수|선택)[）)]$/, "").trim() : `약관 ${index + 1}`;
}

function TermContent({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/);

  return blocks.map((block, index) => {
    const lines = block.split("\n");
    const isTable =
      lines.length >= 2 &&
      lines.every((line) => line.trim().startsWith("|") && line.trim().endsWith("|")) &&
      /^\s*\|[\s:|\-]+\|\s*$/.test(lines[1]);

    if (isTable) {
      const cells = (line: string) => line.trim().slice(1, -1).split("|").map((cell) => cell.trim());
      return (
        <div key={index} className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr>
                {cells(lines[0]).map((cell, column) => (
                  <th key={column} scope="col" className="border border-gray-300 bg-gray-100 p-2">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.slice(2).map((line, row) => (
                <tr key={row}>
                  {cells(line).map((cell, column) => (
                    <td key={column} className="border border-gray-300 p-2 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return (
      <div key={index} className="whitespace-pre-wrap">
        {lines.map((line, lineIndex) => {
          const heading = line.match(/^\s*#{1,6}\s+(.+)$/);
          const text = (heading?.[1] ?? line).replace(/\*\*/g, "").replace(/^\s*\*\s+/, "• ");
          return heading ? (
            <p key={lineIndex} className="font-semibold text-gray-900">
              {text}
            </p>
          ) : (
            <p key={lineIndex}>{text}</p>
          );
        })}
      </div>
    );
  });
}

export default function SignupTerms({
  terms,
  agreed,
  onChange,
  showError,
}: {
  terms: SignupTerm[];
  agreed: number[];
  onChange: (agreed: number[]) => void;
  showError: boolean;
}) {
  const [expanded, setExpanded] = useState<number[]>([]);
  const allAgreed = terms.every(({ termId }) => agreed.includes(termId));

  return (
    <fieldset className="gap-medium2 flex min-w-0 flex-col">
      <legend className="sr-only">회원가입 약관 동의</legend>
      <label className="gap-medium typo-body2-medium flex cursor-pointer items-center border-b border-gray-300 pb-3">
        <input
          type="checkbox"
          className={checkboxStyle}
          checked={allAgreed}
          onChange={(event) =>
            onChange(event.target.checked ? terms.map(({ termId }) => termId) : [])
          }
        />
        약관 전체 동의
      </label>
      {terms.map(({ termId: id, content, required }, index) => {
        const label = getTermTitle(content, index);
        const isExpanded = expanded.includes(id);
        const detailsId = `signup-term-${id}`;

        return (
          <div key={id}>
            <div className="flex items-center justify-between gap-2">
              <label className="gap-medium typo-body2-regular flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  className={checkboxStyle}
                  checked={agreed.includes(id)}
                  onChange={(event) =>
                    onChange(
                      event.target.checked ? [...agreed, id] : agreed.filter((item) => item !== id),
                    )
                  }
                />
                {label} ({required ? "필수" : "선택"})
              </label>
              <button
                type="button"
                aria-label={`${label} 내용 ${isExpanded ? "접기" : "펼치기"}`}
                aria-controls={detailsId}
                aria-expanded={isExpanded}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center"
                onClick={() =>
                  setExpanded(
                    isExpanded ? expanded.filter((item) => item !== id) : [...expanded, id],
                  )
                }
              >
                <NavArrowDownIcon size={20} className={isExpanded ? "rotate-180" : undefined} />
              </button>
            </div>
            <section
              id={detailsId}
              hidden={!isExpanded}
              aria-label={label}
              className="rounded-medium typo-caption1-medium mt-2 max-h-[45dvh] space-y-3 overflow-auto bg-gray-50 p-3 break-words text-gray-600"
            >
              {isExpanded && <TermContent content={content} />}
            </section>
          </div>
        );
      })}
      {showError && (
        <p role="alert" className="typo-caption1-medium text-red-500">
          필수 약관에 동의해 주세요.
        </p>
      )}
    </fieldset>
  );
}
