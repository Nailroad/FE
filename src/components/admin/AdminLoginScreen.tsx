"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { loginAdmin } from "@/apis/admin";
import Button from "@/components/common/Button";
import { saveAdminSession } from "@/hooks/useAdminSession";

const INPUT_CLASS =
  "rounded-medium typo-body2-medium h-[46px] w-full border border-gray-300 px-3 focus:outline-none focus:border-primary-500";

export default function AdminLoginScreen() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const login = useMutation({
    mutationFn: () => loginAdmin(loginId.trim(), password),
    retry: false,
    gcTime: 0,
    onSuccess: (token) => {
      saveAdminSession(token);
      router.replace("/admin/shops");
    },
  });

  return (
    <main className="px-medium flex flex-1 flex-col">
      <h1 className="typo-title1-semibold mt-[126px] text-center">관리자 로그인</h1>
      <form
        className="mt-[64px] flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!login.isPending) login.mutate();
        }}
      >
        <label className="typo-body2-medium flex flex-col gap-2">
          아이디
          <input
            className={INPUT_CLASS}
            disabled={login.isPending}
            autoComplete="username"
            value={loginId}
            onChange={(event) => {
              setLoginId(event.target.value);
              login.reset();
            }}
            required
          />
        </label>
        <label className="typo-body2-medium flex flex-col gap-2">
          비밀번호
          <input
            className={INPUT_CLASS}
            disabled={login.isPending}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              login.reset();
            }}
            required
          />
        </label>
        <Button
          type="submit"
          loading={login.isPending}
          disabled={!loginId.trim() || !password}
          className="mt-4 h-[50px] cursor-pointer"
        >
          로그인
        </Button>
        {login.isError && (
          <p role="status" className="typo-body2-medium text-gray-600">
            {login.error.message}
          </p>
        )}
      </form>
    </main>
  );
}
