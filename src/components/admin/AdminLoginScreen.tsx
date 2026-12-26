"use client";

import Link from "next/link";
import { useState } from "react";

import Button from "@/components/common/Button";

const INPUT_CLASS =
  "rounded-medium typo-body2-medium h-[46px] w-full border border-gray-300 px-3 focus:outline-none focus:border-primary-500";

export default function AdminLoginScreen() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(false);

  return (
    <main className="px-medium flex flex-1 flex-col">
      <h1 className="typo-title1-semibold mt-[126px] text-center">관리자 로그인</h1>
      <form
        className="mt-[64px] flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(true);
        }}
      >
        <label className="typo-body2-medium flex flex-col gap-2">
          아이디
          <input
            className={INPUT_CLASS}
            autoComplete="username"
            value={loginId}
            onChange={(event) => {
              setLoginId(event.target.value);
              setMessage(false);
            }}
            required
          />
        </label>
        <label className="typo-body2-medium flex flex-col gap-2">
          비밀번호
          <input
            className={INPUT_CLASS}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setMessage(false);
            }}
            required
          />
        </label>
        <Button type="submit" className="mt-4 h-[50px] cursor-pointer">
          로그인
        </Button>
        {message && (
          <p role="status" className="typo-body2-medium text-gray-600">
            관리자 로그인 API 연동 준비 중이에요.
          </p>
        )}
      </form>
      {process.env.NODE_ENV === "development" && (
        <Link
          href="/admin/shops"
          className="typo-caption1-medium mt-4 self-center text-gray-600 underline"
        >
          관리자 화면 미리보기
        </Link>
      )}
    </main>
  );
}
