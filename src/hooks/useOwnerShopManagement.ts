"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";

import { ApiError } from "@/apis/client";
import { MAX_IMAGE_BYTES, uploadImages } from "@/apis/images";
import {
  createDesigner,
  deleteDesigner,
  getOwnerShop,
  getShop,
  updateDesigner,
  updateShop,
} from "@/apis/shop";
import {
  hasValidMenu,
  isBasicInfoValid,
  type ShopBasicInfo,
  type ShopDesigner,
  type ShopMenu,
} from "@/components/owner/shopInfo";
import {
  toBasicUpdateRequest,
  toDesignerRequest,
  toPriceUpdateRequest,
} from "@/components/owner/shopMapper";

import { authSessionQuery } from "./useAuthSession";
import { useOwnerShop } from "./useOwnerShop";

export function useOwnerShopManagement() {
  const { session, query: ownerShop } = useOwnerShop();
  const auth = session.data;
  const shop = ownerShop.data;
  const detail = useQuery({
    queryKey: ["owner-shop-detail", auth?.user.userId, shop?.shopId],
    enabled: !!auth && shop?.approvalStatus === "APPROVED",
    queryFn: async () => {
      try {
        return await getShop(shop!.shopId, auth!.accessToken);
      } catch (error) {
        // 기본 정보 등록 전에는 공개 샵 상세가 존재하지 않음
        if (shop?.completedSteps === 0 && error instanceof ApiError && error.status === 404)
          return null;
        throw error;
      }
    },
    staleTime: 0,
    retry: false,
  });

  return { session, ownerShop, detail };
}

type ManagementAction =
  | { type: "basic"; value: ShopBasicInfo; original: ShopBasicInfo }
  | { type: "price"; value: ShopMenu[] }
  | { type: "designer"; value: ShopDesigner; existing: boolean }
  | { type: "removeDesigner"; designerId: number };

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

function validateFiles(files: File[]) {
  if (files.some((file) => !IMAGE_TYPES.includes(file.type)))
    throw new Error("JPG, PNG, WEBP, HEIC, HEIF 사진만 올릴 수 있어요.");
  if (files.some((file) => file.size <= 0 || file.size > MAX_IMAGE_BYTES))
    throw new Error("사진은 한 장에 5MB까지 올릴 수 있어요.");
}

export function useShopManagementActions(shopId: number) {
  const queryClient = useQueryClient();
  const inFlight = useRef<Promise<unknown> | null>(null);
  const uploaded = useRef(new WeakMap<File, string>());

  const mutation = useMutation({
    retry: false,
    mutationFn: async (action: ManagementAction) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth || auth.user.accountType !== "SHOP_OWNER")
        throw new ApiError("AUTH_REQUIRED", "사장님 계정으로 로그인해 주세요.", 401);
      const ownerShop = await getOwnerShop(auth.accessToken);
      if (!ownerShop || ownerShop.shopId !== shopId || ownerShop.approvalStatus !== "APPROVED")
        throw new Error("승인된 내 샵만 수정할 수 있어요.");
      const { accessToken, user } = auth;

      async function upload(files: File[], purpose: "SHOP" | "DESIGNER") {
        validateFiles(files);
        const remaining = [...new Set(files.filter((file) => !uploaded.current.has(file)))];
        if (remaining.length) {
          const keys = await uploadImages({
            accessToken,
            purpose,
            shopId: purpose === "SHOP" ? shopId : undefined,
            files: remaining,
          });
          remaining.forEach((file, index) => {
            if (keys[index]) uploaded.current.set(file, keys[index]);
          });
        }
        return files.map((file) => {
          const key = uploaded.current.get(file);
          if (!key) throw new Error("사진 업로드가 완료되지 않았어요.");
          return key;
        });
      }

      if (action.type === "basic") {
        if (!isBasicInfoValid(action.value)) throw new Error("기본 정보 입력값을 확인해 주세요.");
        const { photos } = action.value;
        const original = action.original.photos;
        const unknownOriginal = original.some((photo) => !photo.imageKey && !photo.file);
        const changed =
          photos.length !== original.length ||
          photos.some(
            (photo, index) =>
              photo.file ||
              photo.imageKey !== original[index]?.imageKey ||
              (!unknownOriginal && photo.id !== original[index]?.id),
          );
        let imageKeys: string[] | undefined;
        if (changed) {
          if (unknownOriginal) {
            throw new Error(
              "기존 사진의 저장 정보를 확인할 수 없어요. 사진 수정은 잠시 후 다시 시도해 주세요.",
            );
          }
          if (
            ownerShop.images &&
            (ownerShop.images.length !== original.length ||
              ownerShop.images.some((image, index) => image.imageKey !== original[index]?.imageKey))
          ) {
            throw new Error("샵 사진이 변경되었어요. 화면을 다시 불러와 주세요.");
          }
          const files = photos.flatMap((photo) => (photo.file ? [photo.file] : []));
          const keys = await upload(files, "SHOP");
          let index = 0;
          imageKeys = photos.map((photo) => {
            const key = photo.file ? keys[index++] : photo.imageKey;
            if (!key) throw new Error("기존 사진 정보를 확인해 주세요.");
            return key;
          });
        }
        await updateShop(accessToken, shopId, toBasicUpdateRequest(action.value, imageKeys));
        photos.forEach((photo) => {
          if (photo.file) URL.revokeObjectURL(photo.src);
        });
      } else if (action.type === "price") {
        if (!hasValidMenu(action.value)) throw new Error("시술 메뉴와 가격을 확인해 주세요.");
        await updateShop(accessToken, shopId, toPriceUpdateRequest(action.value));
      } else if (action.type === "designer") {
        const designer = action.value;
        if (
          !designer.name.trim() ||
          designer.name.trim().length > 255 ||
          designer.intro.length > 50 ||
          designer.specialties.some((item) => item.length > 255)
        )
          throw new Error("디자이너 정보를 확인해 주세요.");
        const [imageKey] = designer.photo?.file
          ? await upload([designer.photo.file], "DESIGNER")
          : [];
        const body = toDesignerRequest(designer, imageKey);
        if (action.existing) {
          const id = Number(designer.id);
          if (!ownerShop.designers.some((item) => item.designerId === id))
            throw new Error("디자이너 정보를 찾을 수 없어요.");
          await updateDesigner(accessToken, shopId, id, body);
        } else {
          await createDesigner(accessToken, shopId, body);
        }
        if (designer.photo?.file) URL.revokeObjectURL(designer.photo.src);
      } else {
        if (!ownerShop.designers.some((item) => item.designerId === action.designerId))
          throw new Error("디자이너 정보를 찾을 수 없어요.");
        await deleteDesigner(accessToken, shopId, action.designerId);
      }
      uploaded.current = new WeakMap();
      return user.userId;
    },
    onSuccess: async (userId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["owner-shop", userId] }),
        queryClient.invalidateQueries({ queryKey: ["owner-shop-detail", userId, shopId] }),
        queryClient.invalidateQueries({ queryKey: ["shop", shopId] }),
        queryClient.invalidateQueries({ queryKey: ["shops"] }),
      ]);
    },
  });

  async function save(action: ManagementAction) {
    if (inFlight.current) return inFlight.current;
    const request = mutation.mutateAsync(action);
    inFlight.current = request;
    try {
      return await request;
    } finally {
      inFlight.current = null;
    }
  }

  return { save, isPending: mutation.isPending, error: mutation.error };
}
