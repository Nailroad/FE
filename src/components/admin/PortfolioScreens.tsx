"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import {
  adminDesigns,
  adminShop,
  adminShops,
  changeAdminDesign,
  deleteAdminDesign,
  deleteAdminShop,
  registerAdminDesign,
} from "@/apis/admin";
import { uploadImages } from "@/apis/images";
import { AdminConfirm, AdminHeader, OutlineButton } from "@/components/admin/AdminControls";
import AdminImagePicker from "@/components/admin/AdminImagePicker";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import ShopDeleteDialog from "@/components/common/ShopDeleteDialog";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";
import SearchField from "@/components/quote/SearchField";
import { useAdminAction, useAdminQuery } from "@/hooks/useAdminQueries";

const FILTERS = ["전체", "공개", "숨김"] as const;

export function PortfolioListScreen() {
  const [keyword, setKeyword] = useState("");
  const query = useAdminQuery(["shops", "APPROVED"], (token) => adminShops(token, "APPROVED"));
  const shops = (query.data?.shops ?? []).filter((shop) =>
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
        {query.isPending ? (
          <ContentNotice loading message="불러오는 중이에요." />
        ) : query.isError ? (
          <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
        ) : shops.length === 0 ? (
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
                    {shop.designCount}개{" "}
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
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const removeShop = useAdminAction((token, id: number) => deleteAdminShop(token, id));
  const shopQuery = useAdminQuery(["shop", Number(shopId)], (token) =>
    adminShop(token, Number(shopId)),
  );
  const imageQuery = useAdminQuery(["designs", Number(shopId)], (token) =>
    adminDesigns(token, Number(shopId)),
  );
  const shop = shopQuery.data;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("전체");
  const [upload, setUpload] = useState(false);
  const [file, setFile] = useState<File>();
  const uploadAction = useAdminAction(async (token, selected: File) => {
    const bitmap = await createImageBitmap(selected);
    const dimensions = { imageWidth: bitmap.width, imageHeight: bitmap.height };
    bitmap.close();
    const [imageKey] = await uploadImages({
      accessToken: token,
      purpose: "DESIGN",
      shopId: Number(shopId),
      files: [selected],
    });
    return registerAdminDesign(token, Number(shopId), { imageKey, ...dimensions });
  });
  const images = imageQuery.data?.designs ?? [];
  const shown = images.filter((item) => filter === "전체" || item.visible === (filter === "공개"));
  return (
    <main>
      <AdminHeader back="/admin/portfolio" />
      {shopQuery.isPending || imageQuery.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : shopQuery.isError || imageQuery.isError ? (
        <ContentNotice
          error
          message={shopQuery.error?.message ?? imageQuery.error?.message ?? "조회하지 못했어요."}
          onRetry={() => {
            void shopQuery.refetch();
            void imageQuery.refetch();
          }}
        />
      ) : !shop ? (
        <ContentNotice message="샵 정보를 찾을 수 없어요." error />
      ) : (
        <section className="px-medium flex flex-col gap-4 pt-4">
          <div className="border-b border-gray-300 pb-5">
            <div className="flex items-center justify-between gap-2">
              <h1 className="typo-heading2-semibold">{shop.shopName}</h1>
              <button
                type="button"
                className="rounded-medium typo-body2-medium text-primary-500 shrink-0 cursor-pointer border border-gray-300 px-3 py-2"
                disabled={shop.shopId <= 0}
                onClick={() => {
                  removeShop.reset();
                  setConfirmDelete(true);
                }}
              >
                샵 삭제
              </button>
            </div>
            <p className="typo-body2-medium mt-1 text-gray-600">{shop.shopAddress}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="typo-body2-medium whitespace-nowrap">
              등록 이미지 {images.length}개 {images.some((item) => item.designId < 0) && "(예시)"}
            </p>
            <Button
              className="h-10! w-[126px]! shrink-0 cursor-pointer text-[14px]!"
              onClick={() => {
                setUpload(true);
                setFile(undefined);
                uploadAction.reset();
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
                    src={item.designImageUrl}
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
      {confirmDelete && (
        <ShopDeleteDialog
          loading={removeShop.isPending}
          error={removeShop.error?.message}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() =>
            removeShop.mutate(Number(shopId), {
              onSuccess: () => router.replace("/admin/portfolio"),
            })
          }
        />
      )}
      {upload && (
        <MyDialog
          label="이미지 등록"
          onDismiss={() => {
            if (!uploadAction.isPending) setUpload(false);
          }}
        >
          <div className="p-medium flex flex-col gap-4">
            <h2 className="typo-heading2-semibold text-center">이미지 등록</h2>
            <AdminImagePicker
              showChangeLabel
              label={file ? "이미지 변경" : "이미지 선택"}
              onChange={(selected) => {
                setFile(selected);
                uploadAction.reset();
              }}
            />
            {file && <p className="typo-caption1-medium break-words text-gray-600">{file.name}</p>}
            {uploadAction.isError && (
              <p role="status" className="typo-body2-medium text-gray-600">
                {uploadAction.error.message}
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <OutlineButton disabled={uploadAction.isPending} onClick={() => setUpload(false)}>
                취소
              </OutlineButton>
              <Button
                disabled={!file}
                loading={uploadAction.isPending}
                onClick={() =>
                  file && uploadAction.mutate(file, { onSuccess: () => setUpload(false) })
                }
              >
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
  const router = useRouter();
  const shopQuery = useAdminQuery(["shop", Number(shopId)], (token) =>
    adminShop(token, Number(shopId)),
  );
  const imageQuery = useAdminQuery(["designs", Number(shopId)], (token) =>
    adminDesigns(token, Number(shopId)),
  );
  const shop = shopQuery.data;
  const image = imageQuery.data?.designs.find((item) => item.designId === Number(designId));
  const [action, setAction] = useState<"visibility" | "delete" | null>(null);
  const mutation = useAdminAction((token, action: "visibility" | "delete") =>
    action === "delete"
      ? deleteAdminDesign(token, Number(shopId), Number(designId))
      : changeAdminDesign(token, Number(shopId), Number(designId), !image?.visible),
  );
  const back = "/admin/portfolio/" + shopId;
  return (
    <main>
      <AdminHeader back={back} />
      {shopQuery.isPending || imageQuery.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : shopQuery.isError || imageQuery.isError ? (
        <ContentNotice
          error
          message={shopQuery.error?.message ?? imageQuery.error?.message ?? "조회하지 못했어요."}
          onRetry={() => {
            void shopQuery.refetch();
            void imageQuery.refetch();
          }}
        />
      ) : !shop || !image ? (
        <ContentNotice error message="디자인 정보를 찾을 수 없어요." />
      ) : (
        <section className="px-medium flex flex-col gap-4 pt-4">
          <h1 className="typo-heading2-semibold">{shop.shopName}</h1>
          <div className="rounded-medium2 relative aspect-square overflow-hidden bg-gray-100">
            <Image
              src={image.designImageUrl}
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
              disabled={image.designId < 0}
              onClick={() => {
                setAction("visibility");
                mutation.reset();
              }}
            >
              {image.visible ? "숨김 처리" : "공개 처리"}
            </OutlineButton>
            <OutlineButton
              danger
              disabled={image.designId < 0}
              onClick={() => {
                setAction("delete");
                mutation.reset();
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
          onConfirm={() =>
            mutation.mutate(action, {
              onSuccess: () => {
                setAction(null);
                if (action === "delete") router.replace(back);
              },
            })
          }
          loading={mutation.isPending}
          notice={mutation.error?.message}
        />
      )}
    </main>
  );
}
