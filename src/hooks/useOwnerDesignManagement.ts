"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLayoutEffect, useRef, useState } from "react";

import { ApiError } from "@/apis/client";
import { MAX_IMAGE_BYTES, uploadImages } from "@/apis/images";
import {
  createShopDesign,
  deleteShopDesign,
  getOwnerShop,
  getShopDesigns,
  updateShopDesignOrder,
} from "@/apis/shop";
import type { ShopPhoto } from "@/components/owner/shopInfo";
import type { ShopDesignResponse } from "@/types/shop";

import { authSessionQuery, useAuthSession } from "./useAuthSession";

type DesignDraft = { photos: ShopPhoto[]; originalIds: number[] };

const toPhoto = (design: ShopDesignResponse): ShopPhoto => ({
  id: String(design.designId),
  src: design.designImageUrl,
});
const ids = (designs: ShopDesignResponse[]) => designs.map((design) => design.designId);
const sameOrder = (a: number[], b: number[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

async function imageDimensions(file: File) {
  if (!IMAGE_TYPES.includes(file.type))
    throw new Error("JPG, PNG, WEBP, HEIC, HEIF 사진만 올릴 수 있어요.");
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES)
    throw new Error("사진은 한 장에 5MB까지 올릴 수 있어요.");
  const src = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    if (image.naturalWidth <= 0 || image.naturalHeight <= 0) throw new Error();
    return { imageWidth: image.naturalWidth, imageHeight: image.naturalHeight };
  } catch {
    throw new Error(
      "사진의 크기를 확인할 수 없어요. 브라우저에서 열 수 있는 이미지로 다시 선택해 주세요.",
    );
  } finally {
    URL.revokeObjectURL(src);
  }
}

export function useOwnerDesignManagement(shopId: number) {
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const auth = session.data;
  const key = ["owner-shop-designs", auth?.user.userId, shopId] as const;
  const query = useQuery({
    queryKey: key,
    enabled: !!auth && auth.user.accountType === "SHOP_OWNER",
    queryFn: () => getShopDesigns(auth!.accessToken, shopId),
    staleTime: 0,
    retry: false,
  });
  const [draft, setDraft] = useState<DesignDraft | null>(null);
  const draftRef = useRef<DesignDraft | null>(null);
  const uploaded = useRef(new WeakMap<File, string>());
  const inFlight = useRef<Promise<number> | null>(null);

  function changeDraft(value: DesignDraft | null) {
    draftRef.current = value;
    setDraft(value);
  }

  useLayoutEffect(
    () => () => {
      draftRef.current?.photos.forEach((photo) => {
        if (photo.file) URL.revokeObjectURL(photo.src);
      });
      draftRef.current = null;
      setDraft(null);
    },
    [],
  );

  const mutation = useMutation({
    retry: false,
    mutationFn: async (input: DesignDraft) => {
      const currentAuth = await queryClient.fetchQuery(authSessionQuery);
      if (!currentAuth || currentAuth.user.accountType !== "SHOP_OWNER")
        throw new ApiError("AUTH_REQUIRED", "사장님 계정으로 로그인해 주세요.", 401);
      const { accessToken, user } = currentAuth;
      const owner = await getOwnerShop(accessToken);
      if (!owner || owner.shopId !== shopId || owner.approvalStatus !== "APPROVED")
        throw new Error("승인된 내 샵만 수정할 수 있어요.");
      if (!input.photos.length) throw new Error("디자인 사진을 한 장 이상 선택해 주세요.");

      let server = await getShopDesigns(accessToken, shopId);
      if (!sameOrder(ids(server), input.originalIds)) {
        throw new Error("디자인 목록이 변경되었어요. 최신 목록을 다시 불러와 주세요.");
      }

      let target = [...input.photos];
      const newPhotos = target.filter((photo) => photo.file);
      const dimensions = await Promise.all(newPhotos.map((photo) => imageDimensions(photo.file!)));
      function reportProgress() {
        changeDraft({ photos: target, originalIds: ids(server) });
        queryClient.setQueryData(["owner-shop-designs", user.userId, shopId], server);
      }

      try {
        for (const [index, photo] of newPhotos.entries()) {
          const file = photo.file!;
          let imageKey = uploaded.current.get(file);
          if (!imageKey) {
            [imageKey] = await uploadImages({
              accessToken,
              purpose: "DESIGN",
              shopId,
              files: [file],
            });
            if (!imageKey) throw new Error("사진 업로드가 완료되지 않았어요.");
            uploaded.current.set(file, imageKey);
          }
          const created = await createShopDesign(accessToken, shopId, {
            imageKey,
            ...dimensions[index],
          });
          if (!Number.isSafeInteger(created.designId) || created.designId <= 0)
            throw new Error(
              "등록된 디자인 정보를 확인하지 못했어요. 최신 목록을 다시 불러와 주세요.",
            );
          server = [...server, created];
          target = target.map((item) => (item.id === photo.id ? toPhoto(created) : item));
          reportProgress();
          URL.revokeObjectURL(photo.src);
          uploaded.current.delete(file);
        }

        const desiredIds = target.map((photo) => Number(photo.id));
        if (
          desiredIds.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
          new Set(desiredIds).size !== desiredIds.length
        ) {
          throw new Error("디자인 정보를 확인해 주세요.");
        }
        for (const design of server.filter((item) => !desiredIds.includes(item.designId))) {
          await deleteShopDesign(accessToken, shopId, design.designId);
          server = server.filter((item) => item.designId !== design.designId);
          reportProgress();
        }

        const latest = await getShopDesigns(accessToken, shopId);
        if (
          latest.length !== desiredIds.length ||
          latest.some((item) => !desiredIds.includes(item.designId))
        ) {
          throw new Error("디자인 목록이 변경되었어요. 최신 목록을 다시 불러와 주세요.");
        }
        server = latest;
        reportProgress();
        if (!sameOrder(ids(server), desiredIds)) {
          await updateShopDesignOrder(accessToken, shopId, desiredIds);
          server = desiredIds.map((id) => server.find((design) => design.designId === id)!);
          reportProgress();
        }
        const updatedOwner = await getOwnerShop(accessToken);
        if (!updatedOwner || updatedOwner.shopId !== shopId)
          throw new Error("샵 등록 상태를 확인하지 못했어요.");
        queryClient.setQueryData(["owner-shop", user.userId], updatedOwner);
        changeDraft(null);
        uploaded.current = new WeakMap();
        return updatedOwner.completedSteps;
      } finally {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["owner-shop-designs", user.userId, shopId] }),
          queryClient.invalidateQueries({ queryKey: ["owner-shop", user.userId] }),
          queryClient.invalidateQueries({ queryKey: ["shop", shopId] }),
          queryClient.invalidateQueries({ queryKey: ["designs"] }),
          queryClient.invalidateQueries({ queryKey: ["design"] }),
        ]);
      }
    },
  });

  const photos = draft?.photos ?? query.data?.map(toPhoto) ?? [];

  function setPhotos(value: ShopPhoto[]) {
    changeDraft({ photos: value, originalIds: draft?.originalIds ?? ids(query.data ?? []) });
  }

  async function save() {
    if (inFlight.current) return inFlight.current;
    mutation.reset();
    const promise = mutation.mutateAsync(draft ?? { photos, originalIds: ids(query.data ?? []) });
    inFlight.current = promise;
    try {
      return await promise;
    } finally {
      inFlight.current = null;
    }
  }

  async function reload() {
    const result = await query.refetch();
    if (result.isSuccess) {
      draftRef.current?.photos.forEach((photo) => {
        if (photo.file) URL.revokeObjectURL(photo.src);
      });
      changeDraft(null);
      mutation.reset();
    }
  }

  return {
    query,
    photos,
    setPhotos,
    dirty: !!draft,
    save,
    reload,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
