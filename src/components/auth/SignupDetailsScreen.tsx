"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useRef, useState } from "react";

import {
  completeSignup,
  getSignupTerms,
  getSocialLoginUrl,
  sendSignupCode,
  verifySignupCode,
} from "@/apis/auth";
import { ApiError } from "@/apis/client";
import successIcon from "@/assets/icons/success.svg";
import Button from "@/components/common/Button";
import LoadingIndicator from "@/components/common/LoadingIndicator";
import PageLoading from "@/components/common/PageLoading";
import CheckCircleIcon from "@/components/icons/CheckCircleIcon";
import MyDialog from "@/components/my/MyDialog";
import { authSessionQuery, useAuthSession } from "@/hooks/useAuthSession";
import type { SocialProvider } from "@/types/auth";

import type { SignupMemberType } from "./options";
import SignupBackBar from "./SignupBackBar";
import SignupTerms from "./SignupTerms";

type PhoneVerification = "idle" | "code-sent" | "verified" | "existing-account";

const FIELD_CLASS =
  "rounded-medium typo-body2-medium flex min-h-[46px] w-full items-center gap-3 border px-3 focus-within:border-gray-900";

const ACTION_CLASS = "h-[50px]! enabled:bg-[#ed5564]! enabled:hover:bg-primary-600!";

function formatPhoneNumber(phone: string) {
  return [phone.slice(0, 3), phone.slice(3, 7), phone.slice(7)].filter(Boolean).join("-");
}

export default function SignupDetailsScreen({
  previousHref,
  memberType,
}: {
  previousHref: string;
  memberType: SignupMemberType;
}) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [verification, setVerification] = useState<PhoneVerification>("idle");
  const [existingProvider, setExistingProvider] = useState<SocialProvider | null>(null);
  const [showExistingAccount, setShowExistingAccount] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [agreed, setAgreed] = useState<number[]>([]);
  const [showTermsError, setShowTermsError] = useState(false);
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState<"send" | "verify" | "signup" | null>(null);
  const [submitError, setSubmitError] = useState("");
  const inFlight = useRef(false);
  const queryClient = useQueryClient();
  const auth = useAuthSession();
  const user = auth.data?.user;

  async function getAccessToken() {
    const session = await queryClient.fetchQuery(authSessionQuery);
    if (!session || (user && session.user.userId !== user.userId))
      throw new ApiError("AUTH_REQUIRED", "로그인을 다시 해 주세요.", 401);
    return session.accessToken;
  }

  const termsQuery = useQuery({
    queryKey: ["signup-terms", user?.userId],
    enabled: Boolean(user && !user.onboardingComplete),
    queryFn: async () => getSignupTerms(await getAccessToken()),
    retry: false,
  });
  const terms = termsQuery.data ?? [];

  const verified = verification === "verified";
  const existingProviderLabel = existingProvider === "KAKAO" ? "카카오" : "구글";
  const isValidPhone = /^010\d{8}$/.test(phone);
  const hasRequiredAgreements = terms.every(
    ({ termId, required }) => !required || agreed.includes(termId),
  );

  async function runRequest(
    action: NonNullable<typeof pending>,
    request: (accessToken: string) => Promise<void>,
    showError: (message: string) => void,
  ) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(action);
    showError("");
    try {
      await request(await getAccessToken());
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "요청에 실패했어요. 다시 시도해 주세요.",
      );
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  }

  function changePhone(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits === phone) return;

    setPhone(digits);
    setPhoneError("");
    setVerification("idle");
    setExistingProvider(null);
    setShowExistingAccount(false);
    setCode("");
    setCodeError("");
  }

  function validatePhone() {
    if (!phone) {
      setPhoneError("전화번호를 입력해 주세요.");
      return false;
    }

    if (!isValidPhone) {
      setPhoneError("올바른 전화번호를 입력해 주세요.");
      return false;
    }

    setPhoneError("");
    return true;
  }

  function requestCode() {
    if (!validatePhone()) return;

    void runRequest(
      "send",
      async (token) => {
        await sendSignupCode(token, phone);
        setExistingProvider(null);
        setShowExistingAccount(false);
        setVerification("code-sent");
        setCode("");
        setCodeError("");
      },
      setPhoneError,
    );
  }

  function verifyCode() {
    if (verification !== "code-sent") return;

    if (code.length !== 6) {
      setCodeError("인증번호 6자리를 입력해 주세요.");
      return;
    }

    void runRequest(
      "verify",
      async (token) => {
        const result = await verifySignupCode(token, phone, code);
        if (result?.existingProvider === "KAKAO" || result?.existingProvider === "GOOGLE") {
          setExistingProvider(result.existingProvider);
          setVerification("existing-account");
          setShowExistingAccount(true);
          return;
        }
        if (result?.existingProvider !== null)
          throw new ApiError(
            "PHONE_VERIFICATION_FAILED",
            "전화번호 인증 상태를 확인하지 못했어요. 다시 시도해 주세요.",
          );
        setVerification("verified");
      },
      setCodeError,
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (existingProvider) {
      setShowExistingAccount(true);
      return;
    }
    if (inFlight.current || terms.length === 0 || termsQuery.isError) return;
    const signupName = name.trim();
    setNameError(signupName ? "" : "이름을 입력해 주세요.");
    const validPhone = validatePhone();
    if (!signupName || !validPhone) return;

    if (!verified) {
      if (verification === "code-sent") {
        setCodeError("인증번호를 확인해 주세요.");
      } else {
        setPhoneError("전화번호 인증을 완료해 주세요.");
      }
      return;
    }

    if (!hasRequiredAgreements) {
      setShowTermsError(true);
      return;
    }

    void runRequest(
      "signup",
      async (token) => {
        const nextUser = await completeSignup(token, {
          accountType: memberType === "owner" ? "SHOP_OWNER" : "CUSTOMER",
          name: signupName,
          phone,
          agreements: terms.map(({ termId }) => ({ termId, agreed: agreed.includes(termId) })),
        });
        const updatedAt = queryClient.getQueryState(authSessionQuery.queryKey)?.dataUpdatedAt;
        queryClient.setQueryData(
          authSessionQuery.queryKey,
          (previous) => previous && { ...previous, user: nextUser },
          { updatedAt },
        );
        setComplete(true);
      },
      setSubmitError,
    );
  }

  if (complete) {
    const isOwner = memberType === "owner";

    return (
      <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col">
        <SignupBackBar href="/home" />
        <div className="px-medium flex flex-1 flex-col items-center gap-8 pt-[clamp(64px,19dvh,157px)] pb-[max(34px,env(safe-area-inset-bottom))]">
          <div className="gap-xlarge flex flex-col items-center text-center">
            <Image src={successIcon} alt="" width={72} height={72} unoptimized />
            <div className="gap-medium flex flex-col">
              <h1 className="typo-title1-semibold">
                회원가입이
                <br />
                완료되었습니다!
              </h1>
              <p className="typo-body2-medium text-[#8d8d8d]">
                {isOwner
                  ? "샵 기본정보를 입력해 등록을 시작해보세요"
                  : "홈에서 취향에 맞는 네일을 탐색해보세요"}
              </p>
            </div>
          </div>
          <Link
            href={isOwner ? "/onboarding/owner" : "/onboarding/customer"}
            className="rounded-medium2 typo-body1-semibold hover:bg-primary-600 mt-auto flex h-[50px] w-full items-center justify-center bg-[#ed5564] text-white"
          >
            {isOwner ? "샵 기본정보 입력하기" : "내 취향 네일 찾기 시작하기"}
          </Link>
        </div>
      </main>
    );
  }

  if (auth.isPending) return <PageLoading />;
  if (!user || user.onboardingComplete) {
    return (
      <Link className="p-medium underline" href={user ? "/home" : "/login"}>
        {user ? "홈으로 이동" : "로그인 후 회원가입을 진행해 주세요"}
      </Link>
    );
  }

  return (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col">
      <SignupBackBar href={previousHref} />
      <div className="px-medium gap-medium2 flex flex-col text-center">
        <h1 className="typo-title1-semibold">추가정보</h1>
        <p className="typo-body1-medium text-gray-600">
          더 나은 서비스를 위해 추가 정보를
          <br />
          기입해주세요
        </p>
      </div>
      <form
        className="px-medium mt-[64px] flex flex-1 flex-col pb-[max(34px,env(safe-area-inset-bottom))]"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="gap-medium mb-6 flex flex-col">
          <label htmlFor="signup-name" className="typo-body2-medium">
            이름
          </label>
          <div className={`${FIELD_CLASS} ${nameError ? "border-red-500" : "border-gray-300"}`}>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              disabled={pending === "signup"}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameError("");
              }}
              placeholder="이름을 입력해주세요"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "signup-name-error" : undefined}
              className="min-w-0 flex-1 placeholder:text-gray-500 focus:outline-none"
            />
          </div>
          {nameError && (
            <p
              id="signup-name-error"
              role="alert"
              className="typo-caption1-medium -mt-1 text-red-500"
            >
              {nameError}
            </p>
          )}
        </div>
        <div className="gap-medium flex flex-col">
          <label htmlFor="signup-phone" className="typo-body2-medium">
            전화번호
          </label>
          <div className={`${FIELD_CLASS} ${phoneError ? "border-red-500" : "border-gray-300"}`}>
            <input
              id="signup-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={formatPhoneNumber(phone)}
              onChange={(event) => changePhone(event.target.value)}
              placeholder="010-1234-5678"
              disabled={pending !== null}
              aria-invalid={Boolean(phoneError)}
              aria-describedby={phoneError ? "signup-phone-error" : undefined}
              className="min-w-0 flex-1 placeholder:text-gray-500 focus:outline-none"
            />
            {verified ? (
              <span role="status" className="shrink-0 text-[#ed5564]">
                <CheckCircleIcon />
                <span className="sr-only">전화번호 인증 완료</span>
              </span>
            ) : verification === "existing-account" ? (
              <button
                type="button"
                onClick={() => setShowExistingAccount(true)}
                className="text-primary-500 shrink-0 cursor-pointer"
              >
                기존 계정 로그인
              </button>
            ) : isValidPhone ? (
              <button
                type="button"
                disabled={pending !== null}
                className="shrink-0 cursor-pointer disabled:cursor-not-allowed"
                onClick={requestCode}
              >
                {pending === "send"
                  ? "발송 중"
                  : verification === "code-sent"
                    ? "재발송"
                    : "인증번호 발송"}
              </button>
            ) : null}
          </div>
          {phoneError && (
            <p
              id="signup-phone-error"
              role="alert"
              className="typo-caption1-medium -mt-1 text-red-500"
            >
              {phoneError}
            </p>
          )}
          {verification === "existing-account" && (
            <div className="typo-caption1-medium flex items-center justify-between gap-2 text-gray-600">
              <span>이미 가입된 전화번호예요.</span>
              <button
                type="button"
                disabled={pending !== null}
                onClick={requestCode}
                className="cursor-pointer underline"
              >
                다시 인증
              </button>
            </div>
          )}
          {verification === "code-sent" && (
            <div className="gap-small flex flex-col">
              <div className={`${FIELD_CLASS} ${codeError ? "border-red-500" : "border-gray-300"}`}>
                <input
                  aria-label="인증번호"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  disabled={pending !== null}
                  placeholder="인증번호 입력"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                    setCodeError("");
                  }}
                  aria-invalid={Boolean(codeError)}
                  aria-describedby={codeError ? "signup-code-error" : undefined}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      verifyCode();
                    }
                  }}
                  className="min-w-0 flex-1 placeholder:text-gray-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={pending !== null}
                  className="shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  onClick={verifyCode}
                >
                  확인
                </button>
              </div>
              {codeError && (
                <p
                  id="signup-code-error"
                  role="alert"
                  className="typo-caption1-medium text-red-500"
                >
                  {codeError}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="mt-[64px] mb-8">
          {termsQuery.isPending ? <LoadingIndicator message="약관을 불러오고 있어요." /> : null}
          {termsQuery.isError || (termsQuery.isSuccess && terms.length === 0) ? (
            <div role="status">
              약관을 불러오지 못했어요.{" "}
              <button type="button" className="underline" onClick={() => void termsQuery.refetch()}>
                다시 시도
              </button>
            </div>
          ) : null}
          {terms.length > 0 && (
            <SignupTerms
              terms={terms}
              agreed={agreed}
              onChange={(next) => {
                setAgreed(next);
                if (terms.every(({ termId, required }) => !required || next.includes(termId))) {
                  setShowTermsError(false);
                }
              }}
              showError={showTermsError}
            />
          )}
        </div>
        {submitError && (
          <p role="alert" className="mb-2 text-red-500">
            {submitError}
          </p>
        )}
        <Button
          type="submit"
          disabled={
            !!existingProvider ||
            terms.length === 0 ||
            termsQuery.isError ||
            !hasRequiredAgreements ||
            pending === "send" ||
            pending === "verify"
          }
          loading={pending === "signup"}
          className={`mt-auto shrink-0 cursor-pointer ${ACTION_CLASS}`}
        >
          회원가입 완료
        </Button>
      </form>
      {showExistingAccount && existingProvider && (
        <MyDialog label="이미 가입된 전화번호예요" onDismiss={() => setShowExistingAccount(false)}>
          <div className="flex flex-col gap-4 p-5 text-center">
            <h2 className="typo-heading2-semibold">이미 가입된 전화번호예요</h2>
            <p className="typo-body2-medium whitespace-pre-line text-gray-600">
              기존 {existingProviderLabel} 계정으로 10분 이내에 로그인하면 현재 소셜 계정과
              연결돼요.
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => window.location.assign(getSocialLoginUrl(existingProvider))}>
                {existingProviderLabel}로 로그인
              </Button>
              <button
                type="button"
                onClick={() => setShowExistingAccount(false)}
                className="typo-body2-medium cursor-pointer py-2 text-gray-600"
              >
                닫기
              </button>
            </div>
          </div>
        </MyDialog>
      )}
    </main>
  );
}
