"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type InputHTMLAttributes, type ReactNode, useRef, useState } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyBackBar from "@/components/my/MyBackBar";
import MyDialog from "@/components/my/MyDialog";
import { useCreateOwnerShop, useOwnerShop } from "@/hooks/useOwnerShop";
import { formatPhone, isValidShopPhone } from "@/utils/formatPhone";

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
  { field: "shopPhone", label: "샵 연락처 *", placeholder: "샵 전화번호를 입력해주세요.", type: "tel" },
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
    name: !shop.name.trim()
      ? "샵 이름을 입력해 주세요."
      : shop.name.trim().length > 30
        ? "샵 이름은 30자 이하로 입력해 주세요."
        : "",
    personalPhone: validateNumber(
      shop.personalPhone,
      /^010\d{8}$/,
      "개인 연락처를 입력해 주세요.",
      phoneError,
    ),
    shopPhone: !shop.shopPhone.trim()
      ? "샵 연락처를 입력해 주세요."
      : isValidShopPhone(shop.shopPhone)
        ? ""
        : phoneError,
    accountNumber: validateNumber(
      shop.accountNumber,
      /^\d{1,20}$/,
      "계좌번호를 입력해 주세요.",
      "올바른 계좌번호를 입력해 주세요.",
    ),
    bank: shop.bank ? "" : "은행을 선택해 주세요.",
    accountHolder: !shop.accountHolder.trim()
      ? "예금주명을 입력해 주세요."
      : shop.accountHolder.trim().length > 30
        ? "예금주명은 30자 이하로 입력해 주세요."
        : "",
    address: !shop.address.trim()
      ? "주소를 입력해 주세요."
      : shop.address.trim().length > 255
        ? "주소는 255자 이하로 입력해 주세요."
        : "",
    detailAddress: !shop.detailAddress.trim()
      ? "상세주소를 입력해 주세요."
      : shop.detailAddress.trim().length > 255
        ? "상세주소는 255자 이하로 입력해 주세요."
        : "",
  };
}

export default function OwnerShopScreen({ fromMy = false }: { fromMy?: boolean }) {
  const router = useRouter();
  const { session, query: ownerShop } = useOwnerShop();
  const mutation = useCreateOwnerShop();
  const submitting = useRef(false);
  const [shop, setShop] = useState(EMPTY_FIELDS);
  const [attempted, setAttempted] = useState(false);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [complete, setComplete] = useState(false);
  const errors = attempted ? validateShop(shop) : EMPTY_FIELDS;

  function updateField(field: Field, value: string) {
    const nextValue =
      field === "personalPhone"
        ? formatPersonalPhone(value)
        : field === "shopPhone"
          ? formatPhone(value)
          : value;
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
    if (
      submitting.current ||
      !ownerShop.isSuccess ||
      ownerShop.data !== null ||
      Object.values(validateShop(shop)).some(Boolean)
    )
      return;

    submitting.current = true;
    try {
      await mutation.mutateAsync({
        shopName: shop.name.trim(),
        shop_owner_phone: shop.personalPhone.replaceAll("-", ""),
        shopPhone: shop.shopPhone.replaceAll("-", "").trim(),
        bankName: shop.bank,
        accountNumber: shop.accountNumber.replaceAll("-", "").trim(),
        accountHolder: shop.accountHolder.trim(),
        shopAddress: shop.address.trim(),
        detailAddress: shop.detailAddress.trim(),
      });
      setComplete(true);
    } catch {
      submitting.current = false;
    }
  }

  const user = session.data?.user;
  if (session.isError)
    return (
      <ContentNotice
        error
        message="로그인 상태를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  if (session.isPending) return <ContentNotice loading message="로그인 상태를 확인하고 있어요." />;
  if (!user)
    return (
      <Link href="/login" className="p-medium underline">
        로그인하기
      </Link>
    );
  if (!user.onboardingComplete || user.accountType !== "SHOP_OWNER")
    return <ContentNotice error message="사장님 계정으로 신청해 주세요." />;
  if (!complete && !mutation.isPending) {
    if (ownerShop.isPending) return <ContentNotice loading message="샵 정보를 확인하고 있어요." />;
    if (ownerShop.isError)
      return (
        <ContentNotice
          error
          message="샵 정보를 확인하지 못했어요."
          onRetry={() => void ownerShop.refetch()}
        />
      );
    if (ownerShop.data)
      return (
        <div className="p-medium flex flex-col gap-3">
          <p>이미 신청한 샵이 있어요.</p>
          <Link href="/my" className="underline">
            마이페이지에서 확인하기
          </Link>
        </div>
      );
  }

  function finishApplication() {
    router.replace(fromMy ? "/my" : "/home");
  }

  return (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col">
      <MyBackBar title="샵 기본정보" href={fromMy ? "/home" : "/signup/owner"} />
      <form className="px-medium flex flex-1 flex-col pt-3" onSubmit={handleSubmit} noValidate>
        <fieldset disabled={mutation.isPending || complete} className="gap-xlarge flex flex-col">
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
                  <option value="" disabled>
                    은행 선택
                  </option>
                  {BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
                <NavArrowBackIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 -rotate-90 text-gray-500" />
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
        </fieldset>
        {mutation.error && (
          <p role="alert" className="typo-body2-medium mt-3 text-red-500">
            {mutation.error.message}
          </p>
        )}
        <div className="mt-auto pt-12 pb-[max(36px,env(safe-area-inset-bottom))]">
          <Button
            type="submit"
            className={ACTION_CLASS}
            loading={mutation.isPending}
            disabled={complete}
          >
            완료
          </Button>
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
        <MyDialog label="샵 등록 신청이 완료되었어요!" onDismiss={finishApplication}>
          <div className="relative flex flex-col gap-6 px-5 pt-10 pb-5 text-center">
            <button
              type="button"
              aria-label="닫기"
              onClick={finishApplication}
              className="absolute top-4 right-4 flex size-7 cursor-pointer items-center justify-center text-gray-600"
            >
              <CloseIcon />
            </button>
            <h2 className="typo-heading2-semibold">샵 등록 신청이 완료되었어요!</h2>
            <p className="typo-body1-medium text-gray-600">
              인증 여부는 마이페이지에서 확인할 수 있으며, 인증이 완료되면 알림으로 안내 드릴게요.
            </p>
            <Button className={`${ACTION_CLASS} mt-3`} onClick={finishApplication}>
              확인
            </Button>
          </div>
        </MyDialog>
      )}
    </main>
  );
}

type ShopFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode" | "placeholder"
> & {
  field: Field;
  label: string;
  error: string;
  value: string;
  onChange: (value: string) => void;
  hideLabel?: boolean;
  action?: ReactNode;
};

function ShopField({
  field,
  label,
  error,
  onChange,
  hideLabel,
  action,
  ...inputProps
}: ShopFieldProps) {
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

  return (
    <p id={`${field}-error`} className="typo-caption1-medium mt-1 text-red-500">
      {message}
    </p>
  );
}
