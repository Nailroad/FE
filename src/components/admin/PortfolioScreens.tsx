"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { AdminConfirm, AdminHeader, OutlineButton } from "@/components/admin/AdminControls";
import AdminImagePicker from "@/components/admin/AdminImagePicker";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";
import SearchField from "@/components/quote/SearchField";
import { portfolioImages, portfolioShops } from "@/mocks/admin/management";

const FILTERS = ["전체", "공개", "숨김"] as const;

export function PortfolioListScreen() {
  const [keyword, setKeyword] = useState("");
  const shops = portfolioShops.filter((shop) =>
    (shop.shopName + shop.shopAddress).includes(keyword.trim()),
  );
  return (
    <main>
      <AdminHeader title="포트폴리오 관리" />
      <section className="px-medium flex flex-col gap-4 pt-5">
        <SearchField
          variant="plain"
          value={keyword}
          onChange={setKeyword}
          placeholder="내용을 입력해주세요."
        />
        <h2 className="typo-heading2-semibold mt-1">
          {keyword ? "검색결과 " + shops.length + "개" : "입점 샵"}
        </h2>
        {shops.length === 0 ? (
          <ContentNotice message="검색 결과가 없어요." />
        ) : (
          <ul>
            {shops.map((shop) => (
              <li key={shop.shopId} className="border-b border-gray-200">
                <Link
                  href={"/admin/portfolio/" + shop.shopId}
                  className="flex min-h-[72px] items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="typo-body1-semibold">{shop.shopName}</p>
                    <p className="typo-caption1-medium mt-1 text-gray-600">{shop.shopAddress}</p>
                  </div>
                  <span className="typo-caption1-medium flex shrink-0 items-center gap-4 text-gray-600">
                    {shop.imageCount}개{" "}
                    <NavArrowBackIcon size={20} className="rotate-180 text-gray-900" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export function PortfolioShopScreen() {
  const { shopId } = useParams<{ shopId: string }>();
  const shop = portfolioShops.find((item) => item.shopId === Number(shopId));
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("전체");
  const [upload, setUpload] = useState(false);
  const [file, setFile] = useState<File>();
  const [notice, setNotice] = useState(false);
  const images = portfolioImages.filter((item) => item.shopId === Number(shopId));
  const shown = images.filter((item) => filter === "전체" || item.visible === (filter === "공개"));
  return (
    <main>
      <AdminHeader back="/admin/portfolio" />
      {!shop ? (
        <ContentNotice message="샵 정보를 찾을 수 없어요." error />
      ) : (
        <section className="px-medium flex flex-col gap-4 pt-4">
          <div className="border-b border-gray-300 pb-5">
            <h1 className="typo-heading2-semibold">{shop.shopName}</h1>
            <p className="typo-body2-medium mt-1 text-gray-600">{shop.shopAddress}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="typo-body2-medium whitespace-nowrap">등록 이미지 {images.length}개</p>
            <Button
              className="h-10! w-[126px]! shrink-0 cursor-pointer text-[14px]!"
              onClick={() => {
                setUpload(true);
                setFile(undefined);
                setNotice(false);
              }}
            >
              ＋ 이미지 등록
            </Button>
          </div>
          <div className="flex gap-2">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={
                  "typo-body1-medium cursor-pointer " +
                  (filter === item ? "text-primary-500" : "text-gray-500")
                }
              >
                {item}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-x-2 gap-y-3">
            {shown.map((item) => (
              <Link
                key={item.designId}
                href={"/admin/portfolio/" + shop.shopId + "/" + item.designId}
                className="flex flex-col gap-1.5"
              >
                <span className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-100">
                  <Image
                    src={item.imageUrl}
                    fill
                    sizes="120px"
                    alt="포트폴리오 이미지"
                    className="object-cover"
                    unoptimized
                  />
                </span>
                <span
                  className={
                    "typo-caption1-medium " + (item.visible ? "text-primary-500" : "text-gray-600")
                  }
                >
                  {item.visible ? "공개" : "숨김"}
                </span>
              </Link>
            ))}
          </div>
          {!shown.length && <ContentNotice message="등록된 이미지가 없어요." />}
        </section>
      )}
      {upload && (
        <MyDialog label="이미지 등록" onDismiss={() => setUpload(false)}>
          <div className="p-medium flex flex-col gap-4">
            <h2 className="typo-heading2-semibold text-center">이미지 등록</h2>
            <AdminImagePicker
              showChangeLabel
              label={file ? "이미지 변경" : "이미지 선택"}
              onChange={(selected) => {
                setFile(selected);
                setNotice(false);
              }}
            />
            {file && <p className="typo-caption1-medium break-words text-gray-600">{file.name}</p>}
            {notice && (
              <p role="status" className="typo-body2-medium text-gray-600">
                이미지 등록 API 연동 준비 중이에요.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <OutlineButton onClick={() => setUpload(false)}>취소</OutlineButton>
              <Button disabled={!file} onClick={() => setNotice(true)}>
                등록하기
              </Button>
            </div>
          </div>
        </MyDialog>
      )}
    </main>
  );
}

export function PortfolioImageScreen() {
  const { shopId, designId } = useParams<{ shopId: string; designId: string }>();
  const shop = portfolioShops.find((item) => item.shopId === Number(shopId));
  const image = portfolioImages.find(
    (item) => item.shopId === Number(shopId) && item.designId === Number(designId),
  );
  const [action, setAction] = useState<"visibility" | "delete" | null>(null);
  const [notice, setNotice] = useState(false);
  const back = "/admin/portfolio/" + shopId;
  return (
    <main>
      <AdminHeader back={back} />
      {!shop || !image ? (
        <ContentNotice error message="디자인 정보를 찾을 수 없어요." />
      ) : (
        <section className="px-medium flex flex-col gap-4 pt-4">
          <h1 className="typo-heading2-semibold">{shop.shopName}</h1>
          <div className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-100">
            <Image
              src={image.imageUrl}
              fill
              sizes="448px"
              alt="포트폴리오 이미지"
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="typo-body1-medium flex justify-between py-2">
            <span>공개 상태</span>
            <span className={image.visible ? "text-primary-500" : "text-gray-600"}>
              {image.visible ? "공개" : "숨김"}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <OutlineButton
              onClick={() => {
                setAction("visibility");
                setNotice(false);
              }}
            >
              {image.visible ? "숨김 처리" : "공개 처리"}
            </OutlineButton>
            <OutlineButton
              danger
              onClick={() => {
                setAction("delete");
                setNotice(false);
              }}
            >
              이미지 삭제
            </OutlineButton>
          </div>
        </section>
      )}
      {action && (
        <AdminConfirm
          title={action === "delete" ? "삭제하시겠습니까?" : "공개 상태를 변경하시겠습니까?"}
          label={action === "delete" ? "삭제" : "확인"}
          onClose={() => setAction(null)}
          onConfirm={() => setNotice(true)}
          notice={notice ? "API 연동 준비 중이에요." : undefined}
        />
      )}
    </main>
  );
}
