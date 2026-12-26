"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type FormEvent, type InputHTMLAttributes, type ReactNode, useState } from "react";

import { createShop } from "@/apis/shop";
import Button from "@/components/common/Button";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyBackBar from "@/components/my/MyBackBar";
import MyDialog from "@/components/my/MyDialog";
import { useAuthSession } from "@/hooks/useAuthSession";
import { MOCK_OWNER_APPLICATION_COOKIE } from "@/mocks/my/owner";

import ShopAddressDialog from "./ShopAddressDialog";

const BANKS = [
  "KB국민은행",
  "신한은행",
  "우리은행",
  "하나은행",
  "NH농협은행",
  "IBK기업은행",
  "SC제일은행",
  "Sh수협은행",
  "우체국",
  "카카오뱅크",
  "케이뱅크",
  "토스뱅크",
  "부산은행",
  "경남은행",
  "광주은행",
  "전북은행",
  "제주은행",
  "iM뱅크",
  "새마을금고",
  "신협",
];

const EMPTY_FIELDS = {
  name: "",
  personalPhone: "",
  shopPhone: "",
  accountNumber: "",
  bank: "",
  accountHolder: "",
  address: "",
  detailAddress: "",
};

type Shop = typeof EMPTY_FIELDS;
type Field = keyof Shop;

const BASIC_FIELDS = [
  { field: "name", label: "샵 이름 *", placeholder: "샵이름을 입력해주세요." },
  { field: "personalPhone", label: "개인 연락처 *", placeholder: "010-1234-5678", type: "tel" },
  { field: "shopPhone", label: "샵 연락처 *", placeholder: "050-", type: "tel" },
] as const;

const FIELD_CLASS =
  "rounded-medium typo-body2-medium h-[46px] w-full min-w-0 border bg-gray-0 px-3 placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-primary-500";
const ACTION_CLASS = "h-[50px]! bg-[#ed5564]! hover:bg-primary-600!";

function formatPersonalPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join("-");
}

function validateNumber(input: string, pattern: RegExp, required: string, invalid: string) {
  const value = input.trim();
  if (!value) return required;

  const groupedDigits = /^\d+(?:-\d+)*$/;
  return groupedDigits.test(value) && pattern.test(value.replaceAll("-", "")) ? "" : invalid;
}

function validateShop(shop: Shop): Shop {
  const phoneError = "올바른 전화번호를 입력해 주세요.";

  return {
    name: shop.name.trim() ? "" : "샵 이름을 입력해 주세요.",
    personalPhone: validateNumber(shop.personalPhone, /^010\d{8}$/, "개인 연락처를 입력해 주세요.", phoneError),
    shopPhone: validateNumber(shop.shopPhone, /^0\d{8,11}$/, "샵 연락처를 입력해 주세요.", phoneError),
    accountNumber: validateNumber(
      shop.accountNumber,
      /^\d{8,20}$/,
      "계좌번호를 입력해 주세요.",
      "올바른 계좌번호를 입력해 주세요.",
    ),
    bank: shop.bank ? "" : "은행을 선택해 주세요.",
    accountHolder: shop.accountHolder.trim() ? "" : "예금주명을 입력해 주세요.",
    address: shop.address.trim() ? "" : "주소를 입력해 주세요.",
    detailAddress: shop.detailAddress.trim() ? "" : "상세주소를 입력해 주세요.",
  };
}

export default function OwnerShopScreen({ fromMy = false }: { fromMy?: boolean }) {
  const router = useRouter();
  const [shop, setShop] = useState(EMPTY_FIELDS);
  const [attempted, setAttempted] = useState(false);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const accessToken = useAuthSession().data?.accessToken;
  const queryClient = useQueryClient();
  const errors = attempted ? validateShop(shop) : EMPTY_FIELDS;

  function updateField(field: Field, value: string) {
    const nextValue = field === "personalPhone" ? formatPersonalPhone(value) : value;
    setShop((previous) => ({ ...previous, [field]: nextValue }));
  }

  function fieldProps(field: Field) {
    return {
      field,
      value: shop[field],
      error: errors[field],
      onChange: (value: string) => updateField(field, value),
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (Object.values(validateShop(shop)).some(Boolean) || submitting) return;
    if (!accessToken) {
      setSubmitError("로그인이 필요해요.");
      return;
    }

    // 샵 신청 (POST /shops) → PENDING
    setSubmitting(true);
    setSubmitError("");
    try {
      await createShop(accessToken, {
        shopName: shop.name.trim(),
        shop_owner_phone: shop.personalPhone,
        shopPhone: shop.shopPhone.trim(),
        bankName: shop.bank,
        accountNumber: shop.accountNumber.replaceAll("-", ""),
        accountHolder: shop.accountHolder.trim(),
        shopAddress: shop.address.trim(),
        detailAddress: shop.detailAddress.trim(),
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "신청하지 못했어요. 다시 시도해주세요.");
      return;
    } finally {
      setSubmitting(false);
    }
    queryClient.invalidateQueries({ queryKey: ["owner-shop"] });

    // TODO: 마이페이지 심사 상태를 내 샵 조회 API로 바꾸면 쿠키 삭제
    document.cookie = `${MOCK_OWNER_APPLICATION_COOKIE}=pending; Path=/my; SameSite=Lax`;
    setComplete(true);
  }

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="샵 기본정보" href={fromMy ? "/my" : "/signup/owner"} />
      <form className="px-medium flex flex-1 flex-col pt-3" onSubmit={handleSubmit} noValidate>
        <div className="gap-xlarge flex flex-col">
          {BASIC_FIELDS.map(({ field, ...presentation }) => (
            <ShopField key={field} {...presentation} {...fieldProps(field)} />
          ))}
          <div className="flex flex-col gap-2">
            <ShopField
              {...fieldProps("accountNumber")}
              label="계좌 번호 *"
              inputMode="numeric"
              placeholder="0000000000"
            />
            <div>
              <div className="relative">
                <select
                  name="bank"
                  aria-label="은행 선택"
                  aria-invalid={Boolean(errors.bank)}
                  aria-describedby={errors.bank ? "bank-error" : undefined}
                  required
                  value={shop.bank}
                  onChange={(event) => updateField("bank", event.target.value)}
                  className={`${FIELD_CLASS} h-[50px]! appearance-none pr-10 ${errors.bank ? "border-red-500" : "border-gray-300"} ${shop.bank ? "text-gray-900" : "text-gray-500"}`}
                >
                  <option value="" disabled>은행 선택</option>
                  {BANKS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </select>
                <NavArrowBackIcon
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 -rotate-90 text-gray-500"
                />
              </div>
              <FieldError field="bank" message={errors.bank} />
            </div>
            <ShopField
              {...fieldProps("accountHolder")}
              label="예금주 *"
              placeholder="예금주명을 입력해주세요"
            />
          </div>
          <div className="flex flex-col gap-2">
            <ShopField
              {...fieldProps("address")}
              label="주소 *"
              placeholder="주소를 입력해주세요"
              action={
                <button
                  type="button"
                  className="rounded-medium typo-body2-medium h-[46px] shrink-0 cursor-pointer border border-gray-300 px-4 hover:bg-gray-100"
                  onClick={() => setAddressDialogOpen(true)}
                >
                  주소 검색
                </button>
              }
            />
            <ShopField
              {...fieldProps("detailAddress")}
              label="상세주소"
              hideLabel
              placeholder="상세주소를 입력해주세요. (예: 이화빌딩 301호)"
            />
          </div>
        </div>
        <div className="mt-auto pt-12 pb-[max(36px,env(safe-area-inset-bottom))]">
          {submitError && (
            <p role="alert" className="typo-caption1-medium mb-2 text-center text-red-500">{submitError}</p>
          )}
          <Button type="submit" disabled={submitting} className={ACTION_CLASS}>완료</Button>
        </div>
      </form>
      {addressDialogOpen && (
        <ShopAddressDialog
          onDismiss={() => setAddressDialogOpen(false)}
          onSelect={(address) => {
            updateField("address", address);
            setAddressDialogOpen(false);
          }}
        />
      )}
      {complete && (
        <MyDialog label="샵 등록 신청이 완료되었어요!" onDismiss={() => setComplete(false)}>
          <div className="relative flex flex-col gap-6 px-5 pt-10 pb-5 text-center">
            <button
              type="button"
              aria-label="닫기"
              onClick={() => setComplete(false)}
              className="absolute top-4 right-4 flex size-7 cursor-pointer items-center justify-center text-gray-600"
            >
              <CloseIcon />
            </button>
            <h2 className="typo-heading2-semibold">샵 등록 신청이 완료되었어요!</h2>
            <p className="typo-body1-medium text-gray-600">
              인증 여부는 마이페이지에서 확인할 수 있으며, 인증이 완료되면 알림으로 안내 드릴게요.
            </p>
            <Button
              className={`${ACTION_CLASS} mt-3`}
              onClick={() => router.replace(fromMy ? "/my?shopStatus=pending" : "/home")}
            >
              확인
            </Button>
          </div>
        </MyDialog>
      )}
    </main>
  );
}

type ShopFieldProps = Pick<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "placeholder"> & {
  field: Field;
  label: string;
  error: string;
  value: string;
  onChange: (value: string) => void;
  hideLabel?: boolean;
  action?: ReactNode;
};

function ShopField({ field, label, error, onChange, hideLabel, action, ...inputProps }: ShopFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={field} className={hideLabel ? "sr-only" : "typo-body2-medium"}>
        {label}
      </label>
      <div className="flex items-start gap-2.5">
        <div className="min-w-0 flex-1">
          <input
            {...inputProps}
            id={field}
            name={field}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${field}-error` : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={`${FIELD_CLASS} text-gray-900 ${error ? "border-red-500" : "border-gray-300"}`}
          />
          <FieldError field={field} message={error} />
        </div>
        {action}
      </div>
    </div>
  );
}

function FieldError({ field, message }: { field: Field; message: string }) {
  if (!message) return null;

  return <p id={`${field}-error`} className="typo-caption1-medium mt-1 text-red-500">{message}</p>;
}
