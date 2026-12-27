/**
 * 사진 업로드
 * 1. 백엔드에 업로드 주소 요청 (POST /api/v1/images/presigned-url)
 * 2. 받은 주소(S3)로 사진 파일을 직접 PUT
 * 3. imageKey를 돌려줌 → 샵 / 디자이너 저장 API에 이 값을 넣음
 */

import { apiRequest } from "./client";

export type ImagePurpose =
  "SHOP" | "DESIGN" | "REVIEW" | "DESIGNER" | "ESTIMATE" | "EVENT" | "MAGAZINE";

/** 백엔드 제한: 사진 1장당 5MB */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

type PresignedUrlResponse = {
  items: { uploadUrl: string; imageKey: string; expiresInSeconds: number }[];
};

type UploadImagesOptions = {
  accessToken: string;
  purpose: ImagePurpose;
  shopId?: number;
  files: File[];
};

/** 사진 여러 장 업로드 → 순서대로 imageKey 목록 */
export async function uploadImages({ accessToken, purpose, shopId, files }: UploadImagesOptions) {
  if (files.length === 0) return [];
  if (files.some((file) => file.size > MAX_IMAGE_BYTES)) {
    throw new Error("사진은 한 장에 5MB까지 올릴 수 있어요.");
  }

  const { items } = await apiRequest<PresignedUrlResponse>("/api/v1/images/presigned-url", {
    method: "POST",
    accessToken,
    body: {
      purpose,
      shopId,
      files: files.map((file) => ({ contentType: file.type, sizeBytes: file.size })),
    },
  });

  await Promise.all(
    items.map(async ({ uploadUrl }, index) => {
      const file = files[index];
      // S3 서명 주소는 요청 때 알려준 contentType과 같아야 통과됨
      const res = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error("사진을 올리지 못했어요.");
    }),
  );

  return items.map(({ imageKey }) => imageKey);
}
