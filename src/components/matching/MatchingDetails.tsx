"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";

import Button from "@/components/common/Button";
import CalendarIcon from "@/components/icons/CalendarIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import ProfileIcon from "@/components/icons/ProfileIcon";
import MyBackBar from "@/components/my/MyBackBar";
import MyDialog from "@/components/my/MyDialog";
import BottomActionBar from "@/components/quote/BottomActionBar";
import InfoCard from "@/components/quote/confirm/InfoCard";
import {
  designRows,
  firstNail,
  type MatchQuote,
  type MatchReservation,
  mockAvailability,
  mockOffers,
  type mockPastTreatments,
  mockRefundBanks,
  quoteFilterFor,
  quoteStatusDetails,
  requestImage,
  shopThumbnail,
} from "@/mocks/matching";

import { DepositCard, formatWon, MatchingCardContent } from "./MatchingCards";
import { saveMockReservation, useMockReservations } from "./useMockReservations";

const receivedHref = "/matching/quote/received";
const reservationHref = "/matching?tab=reservation";
const outlineButton =
  "rounded-medium typo-body1-medium flex h-[46px] flex-1 cursor-pointer items-center justify-center border border-gray-300";
const fieldClass = "rounded-medium typo-body2-medium h-[46px] w-full border border-gray-300 px-3";

function DetailLayout({
  title,
  back,
  children,
}: {
  title: string;
  back: string;
  children: ReactNode;
}) {
  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)] [&_a[href]]:cursor-pointer [&_button:enabled]:cursor-pointer [&_select:enabled]:cursor-pointer">
      <MyBackBar title={title} href={back} />
      {children}
    </main>
  );
}

function DetailHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="typo-heading1-semibold">{title}</h2>
      <p className="typo-body1-medium text-gray-600">{description}</p>
    </div>
  );
}

function DesignDetails() {
  return (
    <>
      <Image
        src={requestImage}
        alt="견적 요청 네일 디자인"
        sizes="(max-width: 480px) calc(100vw - 32px), 448px"
        className="rounded-medium2 aspect-[343/280] w-full object-cover"
      />
      <InfoCard title="디자인 정보" rows={designRows} />
    </>
  );
}

export function QuoteDetails({ quote }: { quote: MatchQuote }) {
  const details = quoteStatusDetails[quote.status];
  return (
    <DetailLayout title="견적 상세" back={`/matching?filter=${quoteFilterFor(quote.status)}`}>
      <div className="px-medium flex flex-col gap-3 pb-10">
        <div className="mb-3">
          <DetailHeading title={details.title} description={details.description} />
        </div>
        {quote.status === "received" ? (
          <ul className="flex flex-col gap-3">
            {mockOffers.map((offer) => (
              <li key={offer.id}>
                <Link
                  href={`/matching/offer/${offer.id}`}
                  className="rounded-medium flex items-center gap-4 border border-gray-300 p-4"
                >
                  <MatchingCardContent
                    image={offer.image}
                    title={offer.shop}
                    location={quote.area}
                    date={quote.dates}
                    price={offer.price}
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <DesignDetails />
            <InfoCard
              title="견적 요청 정보"
              rows={[
                { label: "요청 방식", value: "여러 샵에 요청" },
                { label: "요청 지역", value: quote.area },
                { label: "희망 날짜", value: quote.dates },
              ]}
            />
            {quote.status === "rejected" && (
              <InfoCard
                title="거절 사유"
                rows={[{ label: "샵 답변", value: "요청하신 디자인은 시술이 어려워요." }]}
              />
            )}
          </>
        )}
      </div>
    </DetailLayout>
  );
}

export function OfferDetails({ offer }: { offer: (typeof mockOffers)[number] }) {
  const router = useRouter();
  const reservations = useMockReservations();
  const currentReservation = reservations.find(
    ({ id, status }) => offer.id === id && status !== "cancelled",
  );
  const [opened, setOpened] = useState<string | null>(mockAvailability[0].date);
  const [selected, setSelected] = useState<{ date: string; time: string } | null>(null);

  function submitReservation() {
    if (!selected || currentReservation) return;
    saveMockReservation({
      id: offer.id,
      shop: offer.shop,
      price: offer.price,
      duration: offer.duration,
      status: "pending",
      date: selected.date,
      time: selected.time,
    });
    router.replace(reservationHref);
  }

  return (
    <DetailLayout title="견적 상세" back={receivedHref}>
      <div className="px-medium flex flex-1 flex-col gap-3 pt-4">
        <Link
          href={`/shop/${offer.shopId}`}
          className="rounded-medium flex items-center gap-3 border border-gray-300 p-4"
        >
          <Image
            src={shopThumbnail}
            alt=""
            width={80}
            height={80}
            className="rounded-medium size-20 shrink-0 object-cover"
          />
          <div className="flex flex-1 flex-col gap-1">
            <p className="typo-heading2-semibold">{offer.shop}</p>
            <p className="typo-body1-medium">{formatWon(offer.price)}</p>
          </div>
          <NavArrowBackIcon className="rotate-180" />
        </Link>
        <div className="rounded-medium grid grid-cols-2 items-center bg-gray-50 p-4 text-center">
          <div>
            <p className="typo-body2-medium">예상 가격</p>
            <p className="typo-heading1-semibold mt-2">{formatWon(offer.price)}</p>
            <p className="typo-caption1-medium text-primary-500">
              첫 방문 예상가 {formatWon(offer.price * 0.9)}
            </p>
          </div>
          <div className="border-l border-gray-300">
            <p className="typo-body2-medium">예상 소요시간</p>
            <p className="typo-heading1-semibold mt-2 flex items-center justify-center gap-2">
              <ClockIcon />약 {offer.duration}분
            </p>
          </div>
        </div>
        <section aria-label="예약가능 시간" className="mt-2 flex flex-col gap-2">
          <h2 className="typo-body1-semibold">예약가능 시간</h2>
          {mockAvailability.map(({ date, times }, index) => (
            <div key={date} className="rounded-medium border border-gray-300 px-3">
              <button
                type="button"
                aria-expanded={opened === date}
                aria-controls={`matching-times-${index}`}
                onClick={() => setOpened(opened === date ? null : date)}
                className="typo-body1-medium flex h-12 w-full cursor-pointer items-center gap-2"
              >
                <CalendarIcon size={24} />
                {date}
                {selected?.date === date && (
                  <span className="typo-caption1-medium text-primary-500">{selected.time}</span>
                )}
                <NavArrowDownIcon className={`ml-auto ${opened === date ? "rotate-180" : ""}`} />
              </button>
              <div
                id={`matching-times-${index}`}
                hidden={opened !== date}
                className="border-t border-gray-200 py-3"
              >
                <p className="typo-body2-medium flex items-center gap-3">
                  <ProfileIcon />
                  디자이너 서연
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <ClockIcon size={20} className="mr-2" />
                  {times.map((time) => {
                    const active = selected?.date === date && selected.time === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelected({ date, time })}
                        className={`rounded-medium typo-body2-medium min-h-8 cursor-pointer border px-3 ${active ? "border-primary-500 bg-[#fff3f5]" : "border-transparent bg-gray-100"}`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </section>
        <section className="mt-2 flex flex-col gap-2">
          <h2 className="typo-body1-semibold">추가 안내사항</h2>
          <ul className="rounded-medium typo-caption1-medium list-disc space-y-1 bg-gray-100 py-4 pr-4 pl-6">
            <li>예약 시간은 네일샵 사정에 따라 변동될 수 있습니다.</li>
            <li>시술 소요 시간은 약 {offer.duration}분이며, 디자인에 따라 달라질 수 있습니다.</li>
            <li>예약은 고객님의 신청 후 샵의 최종 확인을 거쳐 확정됩니다.</li>
          </ul>
        </section>
      </div>
      <BottomActionBar>
        {currentReservation ? (
          <Link
            href={`/matching/reservation/${currentReservation.id}`}
            className="rounded-medium2 typo-body1-semibold bg-primary-500 text-gray-0 flex h-[52px] items-center justify-center"
          >
            예약 확인하기
          </Link>
        ) : (
          <Button onClick={submitReservation} disabled={!selected}>
            이 샵으로 예약하기
          </Button>
        )}
      </BottomActionBar>
    </DetailLayout>
  );
}

const reservationDescriptions = {
  pending: { title: "예약 대기", message: "샵의 승인을 기다리고 있어요." },
  approved: { title: "예약 승인", message: "샵 사장님이 아래 정보로 예약을 승인했어요" },
  confirmed: { title: "예약 확정", message: "샵 사장님이 아래 정보로 예약을 확정했어요" },
  cancelled: { title: "예약 취소", message: "이미 취소한 예약이에요" },
};

function RefundForm({ onDismiss, onSubmit }: { onDismiss: () => void; onSubmit: () => void }) {
  const [account, setAccount] = useState("");
  const [bank, setBank] = useState("");
  const canSubmit = bank !== "" && /^\d{8,20}$/.test(account.replaceAll("-", ""));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) onSubmit();
  }

  return (
    <MyDialog label="환불 요청" onDismiss={onDismiss}>
      <form onSubmit={submit} className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h3 className="typo-heading2-semibold">환불 요청</h3>
          <p className="typo-body2-medium text-gray-600">
            환불 요청 후 관리자 확인을 거쳐 예약금이 환불돼요
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <input
            aria-label="환불 계좌번호"
            inputMode="numeric"
            value={account}
            onChange={(event) => setAccount(event.target.value.replace(/[^0-9-]/g, ""))}
            maxLength={24}
            placeholder="계좌번호를 입력해주세요"
            className={fieldClass}
          />
          <div className="relative">
            <select
              aria-label="환불 은행"
              value={bank}
              onChange={(event) => setBank(event.target.value)}
              className={`${fieldClass} appearance-none pr-10 ${bank ? "" : "text-gray-500"}`}
            >
              <option value="" disabled>
                은행 선택
              </option>
              {mockRefundBanks.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <NavArrowDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-500" />
          </div>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onDismiss} className={outlineButton}>
            취소
          </button>
          <Button type="submit" disabled={!canSubmit} className="h-[46px] w-auto flex-1">
            등록하기
          </Button>
        </div>
      </form>
    </MyDialog>
  );
}

type PastTreatment = (typeof mockPastTreatments)[number];
type CancelledTreatment = MatchReservation & { status: "cancelled" };

export function PastTreatmentDetails({
  treatment,
  backHref = reservationHref,
}: {
  treatment: PastTreatment | CancelledTreatment;
  backHref?: string;
}) {
  const completed = treatment.status === "completed";
  const description = completed
    ? `${treatment.year}년 ${treatment.date}에 시술을 받았어요`
    : treatment.cancelledBy === "shop"
      ? "샵에서 예약을 취소했어요."
      : "예약을 취소했어요.";

  return (
    <DetailLayout title="시술 내역 상세" back={backHref}>
      <div className="px-medium flex flex-col gap-6 pb-10">
        <DetailHeading title={completed ? "시술 완료" : "예약 취소"} description={description} />
        <div className="flex flex-col gap-3">
          <Image
            src={completed ? treatment.image : firstNail}
            alt="예약한 네일 디자인"
            sizes="(max-width: 480px) calc(100vw - 32px), 448px"
            className="rounded-medium2 aspect-[343/280] w-full object-cover"
          />
          <InfoCard title="디자인 정보" rows={designRows} compact />
          <InfoCard
            title={completed ? "시술 정보" : "예약 정보"}
            rows={[
              { label: completed ? "이용 샵" : "예약 샵", value: treatment.shop },
              { label: completed ? "시술 날짜" : "예약 날짜", value: treatment.date },
              { label: completed ? "시술 시간" : "예약 시간", value: treatment.time },
              { label: "견적 금액", value: formatWon(treatment.price), emphasize: true },
            ]}
            compact
          />
        </div>
      </div>
    </DetailLayout>
  );
}

function ReservationContent({ reservation }: { reservation: MatchReservation }) {
  const [dialog, setDialog] = useState<"cancel" | "refund" | null>(null);
  const { status } = reservation;
  const { title, message } = reservationDescriptions[status];
  const cancellationByShop = status === "cancelled" && reservation.cancelledBy === "shop";
  const back =
    status === "approved" || status === "confirmed"
      ? `${reservationHref}&reservation=${status}`
      : reservationHref;

  return (
    <DetailLayout title="예약 상세" back={back}>
      <div className="px-medium flex flex-col gap-3 pb-10">
        <div className="mb-3 flex flex-col gap-2">
          <DetailHeading
            title={title}
            description={cancellationByShop ? "샵 사장님이 예약 취소 처리했어요" : message}
          />
          {status === "approved" && <DepositCard />}
        </div>
        <DesignDetails />
        <InfoCard
          title="예약 요청 정보"
          rows={[
            { label: "요청 샵", value: reservation.shop },
            { label: "희망 날짜", value: reservation.date },
            { label: "희망 시간", value: `${reservation.time} (${reservation.duration}분 예상)` },
          ]}
        />
        {(status === "pending" || status === "approved") && (
          <button
            type="button"
            onClick={() => setDialog("cancel")}
            className="typo-body1-medium text-primary-500 cursor-pointer py-1"
          >
            예약 취소
          </button>
        )}
        {status === "confirmed" &&
          (reservation.refundRequested ? (
            <p role="status" className="typo-body1-medium py-1 text-center text-gray-600">
              환불 요청을 등록했어요.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setDialog("refund")}
              className="typo-body1-medium text-primary-500 cursor-pointer py-1"
            >
              환불 요청
            </button>
          ))}
      </div>
      {dialog === "cancel" && (
        <MyDialog label="예약 취소 확인" onDismiss={() => setDialog(null)}>
          <div className="relative p-4">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setDialog(null)}
              className="absolute top-4 right-4 cursor-pointer text-gray-600"
            >
              <CloseIcon size={20} />
            </button>
            <h3 className="typo-heading2-semibold py-10 text-center">취소하시겠습니까?</h3>
            <div className="flex gap-3">
              <button type="button" onClick={() => setDialog(null)} className={outlineButton}>
                아니요
              </button>
              <Button
                className="h-[46px] w-auto flex-1"
                onClick={() => {
                  saveMockReservation({
                    ...reservation,
                    status: "cancelled",
                    cancelledBy: "customer",
                  });
                  setDialog(null);
                }}
              >
                취소
              </Button>
            </div>
          </div>
        </MyDialog>
      )}
      {dialog === "refund" && (
        <RefundForm
          onDismiss={() => setDialog(null)}
          onSubmit={() => {
            saveMockReservation({ ...reservation, refundRequested: true });
            setDialog(null);
          }}
        />
      )}
    </DetailLayout>
  );
}

export function ReservationDetails({ id, history = false }: { id: string; history?: boolean }) {
  const reservations = useMockReservations();
  const reservation = reservations.find((item) => item.id === id);

  if (history && reservation?.status === "cancelled") {
    return <PastTreatmentDetails treatment={{ ...reservation, status: "cancelled" }} />;
  }

  if (!reservation || history) {
    return (
      <DetailLayout title={history ? "시술 내역 상세" : "예약 상세"} back={reservationHref}>
        <p className="p-medium text-gray-600">예약 정보를 찾을 수 없어요.</p>
      </DetailLayout>
    );
  }

  return <ReservationContent reservation={reservation} />;
}
