"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { MAX_IMAGE_BYTES } from "@/apis/images";
import defaultPhoto from "@/assets/images/default_photo.png";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import CloseIcon from "@/components/icons/CloseIcon";
import PlusIcon from "@/components/icons/PlusIcon";
import StarIcon from "@/components/icons/StarIcon";
import { formatWon } from "@/components/matching/MatchingCards";
import MatchingQueryState from "@/components/matching/MatchingQueryState";
import { usePastReservations, useReservationActions } from "@/hooks/useReservations";
import type { PastReservation } from "@/types/reservation";

import MyBackBar from "./MyBackBar";
import MyDialog from "./MyDialog";
import PhotoSourceSheet from "./PhotoSourceSheet";

const MAX_PHOTOS = 5;
const MAX_REVIEW_LENGTH = 100;
const RATINGS = [1, 2, 3, 4, 5];

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

type ReviewPhoto = { id: number; file: File; url: string; previewFailed?: boolean };

export default function ReviewScreen({ reservationId }: { reservationId: number }) {
  const { session, query } = usePastReservations();
  const user = session.data?.user;
  const treatment = query.data?.pages
    .flatMap((page) => page.items)
    .find((item) => item.reservationId === reservationId);
  const { fetchNextPage, hasNextPage, isFetching, isError } = query;

  // 목록에서 직접 진입하면 기존 페이지를 사용하고, 새로고침 시 필요한 페이지까지 조회
  useEffect(() => {
    if (user && !treatment && hasNextPage && !isFetching && !isError) {
      void fetchNextPage();
    }
  }, [user, treatment, hasNextPage, isFetching, isError, fetchNextPage]);

  if (user && treatment) {
    if (treatment.status !== "COMPLETED") {
      return <ReviewNotice message="시술이 완료된 예약에만 리뷰를 작성할 수 있어요." />;
    }
    return (
      <ReviewForm
        key={user.userId + ":" + reservationId}
        treatment={treatment}
        userId={user.userId}
      />
    );
  }

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="리뷰 쓰기" href="/my/history" />
      <MatchingQueryState session={session} queries={[query]} label="시술 내역" />
      {user &&
        query.data &&
        (query.isError ? (
          <ContentNotice
            error
            message="시술 내역을 불러오지 못했어요."
            onRetry={() => void (query.isFetchNextPageError ? fetchNextPage() : query.refetch())}
          />
        ) : hasNextPage || isFetching ? (
          <ContentNotice message="시술 내역을 확인하고 있어요." />
        ) : (
          <ContentNotice error message="해당 시술 내역을 찾을 수 없어요." />
        ))}
    </main>
  );
}

function ReviewNotice({ message }: { message: string }) {
  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="리뷰 쓰기" href="/my/history" />
      <ContentNotice message={message} />
    </main>
  );
}

function ReviewForm({ treatment, userId }: { treatment: PastReservation; userId: number }) {
  const router = useRouter();
  const { review: reviewMutation } = useReservationActions();
  const submitting = useRef(false);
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
    if (submitting.current) return;
    const notices = new Set<string>();
    const remaining = MAX_PHOTOS - photosRef.current.length;
    const added: ReviewPhoto[] = [];

    for (const selectedFile of files) {
      const extension = selectedFile.name.split(".").pop()?.toLowerCase() ?? "";
      const type = selectedFile.type || IMAGE_TYPES[extension];
      if (!Object.values(IMAGE_TYPES).includes(type)) {
        notices.add("JPG, PNG, WEBP, HEIC 또는 HEIF 사진을 선택해 주세요.");
        continue;
      }
      if (selectedFile.size <= 0 || selectedFile.size > MAX_IMAGE_BYTES) {
        notices.add("사진은 한 장에 5MB까지 올릴 수 있어요.");
        continue;
      }
      if (added.length >= remaining) {
        notices.add("사진은 최대 5장까지 첨부할 수 있어요.");
        continue;
      }
      const file = selectedFile.type
        ? selectedFile
        : new File([selectedFile], selectedFile.name, {
            type,
            lastModified: selectedFile.lastModified,
          });
      added.push({ id: ++nextPhotoId.current, file, url: URL.createObjectURL(file) });
    }
    photosRef.current = [...photosRef.current, ...added];
    setPhotos(photosRef.current);
    setPhotoNotice([...notices].join(" "));
  }

  function removePhoto(photo: ReviewPhoto) {
    if (submitting.current) return;
    URL.revokeObjectURL(photo.url);
    photosRef.current = photosRef.current.filter(({ id }) => id !== photo.id);
    setPhotos(photosRef.current);
    setPhotoNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || complete || treatment.isReviewed) return;
    setAttempted(true);
    if (rating === 0 || !review.trim()) return;
    submitting.current = true;
    try {
      await reviewMutation.mutateAsync({
        reservationId: treatment.reservationId,
        userId,
        rating,
        content: review.trim(),
        files: photosRef.current.map(({ file }) => file),
      });
      setComplete(true);
    } catch {
      // 입력값을 유지하고 요청 오류를 표시
    } finally {
      submitting.current = false;
    }
  }

  function returnToHistory() {
    router.replace("/my/history");
  }

  if (treatment.isReviewed && !complete && !reviewMutation.isPending && !reviewMutation.isSuccess) {
    return <ReviewNotice message="이미 리뷰를 작성한 시술이에요." />;
  }

  const pending = reviewMutation.isPending;

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="리뷰 쓰기" href="/my/history" />
      <form className="flex flex-1 flex-col" onSubmit={(event) => void handleSubmit(event)}>
        <div className="px-medium gap-large mt-2 flex flex-col">
          <div className="rounded-medium gap-medium2 flex items-center border border-gray-300 p-4">
            <Image
              src={treatment.imageUrl || defaultPhoto.src}
              alt=""
              width={80}
              height={80}
              className="rounded-medium size-20 shrink-0 object-cover"
              unoptimized
            />
            <div className="gap-small flex min-w-0 flex-col">
              <p className="typo-heading2-semibold">{treatment.shopName}</p>
              <p className="typo-body1-semibold">{formatWon(treatment.price)}</p>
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
                    disabled={pending}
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
              disabled={pending}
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
                  disabled={pending}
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
                  {photo.previewFailed ? (
                    <span className="typo-caption1-medium flex size-full items-center justify-center px-1 text-center break-all text-gray-600">
                      {photo.file.name}
                    </span>
                  ) : (
                    <Image
                      src={photo.url}
                      alt={"첨부 사진 " + (index + 1)}
                      fill
                      sizes="80px"
                      className="object-cover"
                      unoptimized
                      onError={() =>
                        setPhotos((previous) =>
                          previous.map((item) =>
                            item.id === photo.id ? { ...item, previewFailed: true } : item,
                          ),
                        )
                      }
                    />
                  )}
                  <button
                    type="button"
                    aria-label={`사진 ${index + 1} 삭제`}
                    disabled={pending}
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
          {reviewMutation.error && (
            <p role="alert" className="typo-body2-medium mb-3 text-red-500">
              {reviewMutation.error.message}
            </p>
          )}
          <Button
            type="submit"
            loading={pending}
            disabled={complete}
            className="h-[50px]! cursor-pointer"
          >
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
