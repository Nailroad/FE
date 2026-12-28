/**
 * 업로드 전에 사진 줄이기 (긴 변 1280px, 품질 80%)
 * - 회전 정보(EXIF)를 반영해서 그림 → 줄인 뒤에도 방향 그대로
 * - 이미 작은 사진 / 줄일 수 없는 형식(gif, heic 등)은 원본 그대로
 * - 형식은 그대로 유지 (S3 업로드 주소가 요청 때 보낸 contentType과 같아야 함)
 */

const MAX_SIDE = 1280;
const QUALITY = 0.8;
const RESIZABLE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function resizeImage(file: File): Promise<File> {
  if (!RESIZABLE_TYPES.includes(file.type)) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }

  try {
    const scale = MAX_SIDE / Math.max(bitmap.width, bitmap.height);
    if (scale >= 1) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, file.type, QUALITY),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name, { type: file.type, lastModified: file.lastModified });
  } finally {
    bitmap.close();
  }
}
