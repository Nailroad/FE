"use client";

import Image, { type StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";

import Button from "@/components/common/Button";
import CloseIcon from "@/components/icons/CloseIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import StarIcon from "@/components/icons/StarIcon";
import { isTreatmentReviewed, markTreatmentReviewed } from "@/hooks/useReviewedTreatments";

import MyBackBar from "./MyBackBar";
import MyDialog from "./MyDialog";
import PhotoSourceSheet from "./PhotoSourceSheet";

const MAX_PHOTOS = 5;
const MAX_REVIEW_LENGTH = 100;
const RATINGS = [1, 2, 3, 4, 5];

type ReviewTreatment = {
  id: string;
  shopName: string;
  priceLabel: string;
  reviewImage: StaticImageData;
};

type ReviewPhoto = { id: number; file: File; url: string };

export default function ReviewScreen({ treatment }: { treatment: ReviewTreatment }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [complete, setComplete] = useState(false);
  const [photos, setPhotos] = useState<ReviewPhoto[]>([]);
  const [photoNotice, setPhotoNotice] = useState("");
  const photosRef = useRef<ReviewPhoto[]>([]);
  const nextPhotoId = useRef(0);
  const hasRatingError = attempted && rating === 0;
  const hasReviewError = attempted && review.trim() === "";

  useEffect(
    () => () => {
      photosRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    },
    [],
  );

  function addPhotos(files: File[]) {
    const imageFiles = files.filter(
      (file) =>
        file.type.startsWith("image/") ||
        (!file.type && /\.(?:jpe?g|png|webp|heic|heif|gif|avif)$/i.test(file.name)),
    );
    const remaining = MAX_PHOTOS - photosRef.current.length;
    const added = imageFiles.slice(0, remaining).map((file) => ({
      id: ++nextPhotoId.current,
      file,
      url: URL.createObjectURL(file),
    }));

    photosRef.current = [...photosRef.current, ...added];
    setPhotos(photosRef.current);
    if (imageFiles.length < files.length) {
      setPhotoNotice("이미지 파일만 첨부할 수 있어요.");
    } else if (imageFiles.length > remaining) {
      setPhotoNotice("사진은 최대 5장까지 첨부할 수 있어요.");
    } else {
      setPhotoNotice("");
    }
  }

  function removePhoto(photo: ReviewPhoto) {
    URL.revokeObjectURL(photo.url);
    photosRef.current = photosRef.current.filter(({ id }) => id !== photo.id);
    setPhotos(photosRef.current);
    setPhotoNotice("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (rating === 0 || !review.trim()) return;

    if (isTreatmentReviewed(treatment.id)) {
      returnToHistory();
      return;
    }

    markTreatmentReviewed(treatment.id);
    setComplete(true);
  }

  function returnToHistory() {
    router.replace("/my/history");
  }

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="리뷰 쓰기" href="/my/history" />
      <form className="flex flex-1 flex-col" onSubmit={handleSubmit}>
        <div className="px-medium gap-large mt-2 flex flex-col">
          <div className="rounded-medium gap-medium2 flex items-center border border-gray-300 p-4">
            <Image
              src={treatment.reviewImage}
              alt=""
              width={80}
              height={80}
              className="rounded-medium size-20 shrink-0 object-cover"
              unoptimized
            />
            <div className="gap-small flex min-w-0 flex-col">
              <p className="typo-heading2-semibold">{treatment.shopName}</p>
              <p className="typo-body1-semibold">{treatment.priceLabel}</p>
            </div>
          </div>
          <fieldset aria-describedby={hasRatingError ? "review-rating-error" : undefined}>
            <legend className="typo-body1-semibold">만족도</legend>
            <div className="mt-2 flex gap-0.5">
              {RATINGS.map((score) => (
                <label key={score} className="flex cursor-pointer">
                  <input
                    type="radio"
                    name="review-rating"
                    aria-label={`${score}점`}
                    checked={rating === score}
                    onChange={() => setRating(score)}
                    className="peer sr-only"
                  />
                  <StarIcon
                    className={`rounded-small peer-focus-visible:outline-2 ${score <= rating ? "text-[#ed5564] [&>path]:fill-current" : "text-gray-500"}`}
                  />
                </label>
              ))}
            </div>
            {hasRatingError && (
              <p
                id="review-rating-error"
                role="alert"
                className="typo-caption1-medium mt-1 text-red-500"
              >
                만족도를 선택해주세요.
              </p>
            )}
          </fieldset>
          <div>
            <label htmlFor="review-content" className="typo-body1-semibold">
              상세 후기
            </label>
            <textarea
              id="review-content"
              value={review}
              onChange={(event) => setReview(event.target.value)}
              maxLength={MAX_REVIEW_LENGTH}
              placeholder="네일/샵에 대한 경험을 적어주세요."
              aria-invalid={hasReviewError}
              aria-describedby={
                hasReviewError ? "review-content-error review-length" : "review-length"
              }
              className={`rounded-medium typo-body2-medium mt-2 block h-[104px] w-full resize-none border p-4 placeholder:text-gray-500 ${hasReviewError ? "bg-gray-0 border-red-500" : "border-transparent bg-gray-50"}`}
            />
            <div className="mt-1 flex justify-between gap-2">
              {hasReviewError && (
                <p
                  id="review-content-error"
                  role="alert"
                  className="typo-caption1-medium text-red-500"
                >
                  내용을 입력해주세요
                </p>
              )}
              <p id="review-length" className="typo-caption1-medium ml-auto shrink-0 text-gray-500">
                {review.length}/{MAX_REVIEW_LENGTH}
              </p>
            </div>
          </div>
          <section aria-label="사진 첨부">
            <h2 className="typo-body1-semibold">
              사진 첨부{" "}
              <span className="typo-caption1-medium text-gray-600">
                ({photos.length}/{MAX_PHOTOS})
              </span>
            </h2>
            <div className="gap-medium2 mt-2 flex flex-wrap">
              {photos.length < MAX_PHOTOS && (
                <button
                  type="button"
                  aria-label="사진 추가"
                  aria-haspopup="dialog"
                  className="rounded-medium flex size-20 cursor-pointer items-center justify-center border border-dashed border-gray-400 text-gray-500"
                  onClick={() => setPhotoSheetOpen(true)}
                >
                  <PlusIcon />
                </button>
              )}
              {photos.map((photo, index) => (
                <div
                  key={photo.id}
                  className="rounded-medium relative size-20 overflow-hidden bg-gray-100"
                >
                  <Image
                    src={photo.url}
                    alt={`첨부 사진 ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                    unoptimized
                  />
                  <button
                    type="button"
                    aria-label={`사진 ${index + 1} 삭제`}
                    className="text-gray-0 absolute top-1 right-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-gray-900/80"
                    onClick={() => removePhoto(photo)}
                  >
                    <CloseIcon size={8} />
                  </button>
                </div>
              ))}
            </div>
            {photoNotice && (
              <p role="status" className="typo-caption1-medium mt-2 text-gray-600">
                {photoNotice}
              </p>
            )}
          </section>
        </div>
        <div className="px-medium mt-auto pt-8 pb-[max(34px,env(safe-area-inset-bottom))]">
          <Button type="submit" className="h-[50px]! cursor-pointer bg-[#ed5564]!">
            리뷰 등록하기
          </Button>
        </div>
      </form>
      {photoSheetOpen && (
        <PhotoSourceSheet
          onChoose={addPhotos}
          onDismiss={() => setPhotoSheetOpen(false)}
          allowMultiple={photos.length < MAX_PHOTOS - 1}
        />
      )}
      {complete && (
        <MyDialog label="리뷰 등록 완료" onDismiss={returnToHistory}>
          <div className="relative p-4 pt-14 text-center">
            <button
              type="button"
              aria-label="닫기"
              className="absolute top-4 right-4 flex size-6 cursor-pointer items-center justify-center text-gray-600"
              onClick={returnToHistory}
            >
              <CloseIcon />
            </button>
            <h2 className="typo-body1-semibold">리뷰가 등록되었어요</h2>
            <Button className="mt-10 h-12! cursor-pointer bg-[#ed5564]!" onClick={returnToHistory}>
              확인
            </Button>
          </div>
        </MyDialog>
      )}
    </main>
  );
}
