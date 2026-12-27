import type {
  AuthSession,
  AuthUser,
  CompleteSignupRequest,
  PhoneVerificationResponse,
  PreferredTagsRequest,
  SignupTerm,
  SocialProvider,
} from "@/types/auth";

import { ApiError, apiRequest, requestResult } from "./client";

function authUrl(path: string) {
  return new URL(path, process.env.NEXT_PUBLIC_AUTH_API_ORIGIN);
}

export function getSocialLoginUrl(provider: SocialProvider) {
  return authUrl(`/oauth2/authorization/${provider.toLowerCase()}`).href;
}

function authRequest<T>(path: string, init?: RequestInit) {
  return requestResult<T>(authUrl(path), { ...init, credentials: "include", cache: "no-store" });
}

export async function reissueSession(): Promise<AuthSession | null> {
  try {
    const csrf = await authRequest<string>("/api/v1/auth/csrf");
    return await authRequest<AuthSession>("/api/v1/auth/reissue", {
      method: "POST",
      headers: { "X-XSRF-TOKEN": csrf },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function logout() {
  const csrf = await authRequest<string>("/api/v1/auth/csrf");
  return authRequest<void>("/api/v1/auth/logout", {
    method: "POST",
    headers: { "X-XSRF-TOKEN": csrf },
  });
}

export function deleteMyAccount(accessToken: string) {
  return authRequest<void>("/api/v1/users/me", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

function onboardingRequest<T>(path: string, accessToken: string, body?: object) {
  const headers = new Headers({ Authorization: `Bearer ${accessToken}` });
  if (body === undefined) return authRequest<T>(path, { headers });
  headers.set("Content-Type", "application/json");
  return authRequest<T>(path, { method: "POST", headers, body: JSON.stringify(body) });
}

export function savePreferredTags(accessToken: string, body: PreferredTagsRequest) {
  return apiRequest<void>("/api/v1/users/me/preferred-tags", {
    method: "PATCH",
    accessToken,
    body,
  });
}

export function getSignupTerms(accessToken: string) {
  return onboardingRequest<SignupTerm[]>("/api/v1/onboarding/terms", accessToken);
}

export function sendSignupCode(accessToken: string, phone: string) {
  return onboardingRequest<void>("/api/v1/onboarding/phone/send", accessToken, { phone });
}

export function verifySignupCode(accessToken: string, phone: string, code: string) {
  return onboardingRequest<PhoneVerificationResponse>(
    "/api/v1/onboarding/phone/verify",
    accessToken,
    { phone, code },
  );
}

export function completeSignup(accessToken: string, body: CompleteSignupRequest) {
  return onboardingRequest<AuthUser>("/api/v1/onboarding", accessToken, body);
}
