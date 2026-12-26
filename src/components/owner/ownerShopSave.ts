/*
 * 사장님 페이지 - 샵 정보 등록 · 수정 저장 (사진 업로드 → 저장 API)
 * 등록 단계와 수정 탭이 같이 씀
 */

import { uploadImages } from "@/apis/images";
import { createDesign, createDesigner, updateDesigner, updateShop } from "@/apis/shop";

import type { ShopBasicInfo, ShopDesigner, ShopMenu, ShopPhoto } from "./shopInfo";
import {
  fromDesignerResponse,
  toBasicUpdateRequest,
  toDesignerRequest,
  toPriceUpdateRequest,
} from "./shopMapper";

type SaveTarget = { accessToken: string; shopId: number };

/**
 * 기본 정보 저장 → 사진에 imageKey를 채운 기본 정보를 돌려줌 (다음 저장 때 다시 안 올리게)
 * - 사진은 보낸 키 목록으로 통째로 바뀜 → 남길 사진 + 새 사진 키를 전부 보냄
 * - 키를 모르는 기존 사진이 있으면 사진은 안 보냄 (TODO: 내 샵 조회에 imageKey 추가되면 해결)
 */
export async function saveBasicInfo({ accessToken, shopId }: SaveTarget, basic: ShopBasicInfo) {
  const hasUnknownPhoto = basic.photos.some((photo) => !photo.key && !photo.file);
  const newPhotos = basic.photos.filter((photo) => !photo.key && photo.file);

  if (hasUnknownPhoto && newPhotos.length > 0) {
    throw new Error("기존 사진 정보를 확인할 수 없어 사진을 저장하지 못했어요.");
  }

  const keys = await uploadImages({
    accessToken,
    purpose: "SHOP",
    shopId,
    files: newPhotos.map((photo) => photo.file!),
  });
  const photos = basic.photos.map((photo) =>
    newPhotos.includes(photo) ? { ...photo, key: keys[newPhotos.indexOf(photo)] } : photo,
  );

  await updateShop(
    accessToken,
    shopId,
    toBasicUpdateRequest(basic, hasUnknownPhoto ? undefined : photos.map((photo) => photo.key!)),
  );
  return { ...basic, photos };
}

/** 가격 정보 저장 (반만 쓴 줄은 빼고 통째로 교체) */
export function savePrices({ accessToken, shopId }: SaveTarget, menus: ShopMenu[]) {
  return updateShop(accessToken, shopId, toPriceUpdateRequest(menus));
}

/**
 * 디자이너 추가 / 수정 → 서버에 저장된 디자이너
 * - isNew: 추가 (POST), 아니면 수정 (id = designerId)
 * - 사진은 새로 골랐을 때만 올림
 */
export async function saveDesigner(
  { accessToken, shopId }: SaveTarget,
  designer: ShopDesigner,
  isNew: boolean,
) {
  const [profileImageKey] = designer.photo?.file
    ? await uploadImages({ accessToken, purpose: "DESIGNER", shopId, files: [designer.photo.file] })
    : [];
  const body = toDesignerRequest(designer, profileImageKey);

  const saved = isNew
    ? await createDesigner(accessToken, shopId, body)
    : await updateDesigner(accessToken, shopId, Number(designer.id), body);
  return fromDesignerResponse(saved);
}

/** 사진 원본 크기 (디자인 등록에 필요) */
async function imageSize(file: File) {
  const bitmap = await createImageBitmap(file);
  const size = { imageWidth: bitmap.width, imageHeight: bitmap.height };
  bitmap.close();
  return size;
}

/** 디자인 1장 등록 → key가 채워진 사진 (등록된 사진은 다시 안 보냄) */
export async function registerDesign({ accessToken, shopId }: SaveTarget, photo: ShopPhoto) {
  if (photo.key || !photo.file) return photo;

  const [imageKey] = await uploadImages({
    accessToken,
    purpose: "DESIGN",
    shopId,
    files: [photo.file],
  });
  await createDesign(accessToken, shopId, {
    // TODO: 백엔드가 name을 필수에서 빼면 삭제 (화면에 이름 입력란 없음)
    name: "",
    imageKey,
    ...(await imageSize(photo.file)),
  });
  return { ...photo, key: imageKey };
}
