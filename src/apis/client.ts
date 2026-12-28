/**
 * API 주소
 * - NEXT_PUBLIC_API_BASE_URL이 비어 있으면 우리 사이트 주소로 요청 → next.config.ts 프록시가 API 서버로 전달
 * - 값이 있으면 그 주소로 직접 요청 (백엔드 CORS 허용 필요)
 */
function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) return process.env.NEXT_PUBLIC_API_BASE_URL;
  // 브라우저에서는 지금 사이트 주소, 서버에서는 실제 API 서버 (.env.local의 API_PROXY_TARGET)
  if (typeof window !== "undefined") return window.location.origin;
  if (!process.env.API_PROXY_TARGET) throw new Error("API_PROXY_TARGET 환경변수가 없습니다.");
  return process.env.API_PROXY_TARGET;
}

/** 모든 API 응답의 공통 형태 */
type ApiResponse<T> = {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
};

/** API가 실패(isSuccess: false)를 돌려줬을 때 던지는 에러 */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

type QueryValue = string | number | readonly string[] | null | undefined;

/**
 * GET 요청 공통 함수
 * - 쿼리 값이 배열이면 같은 이름으로 여러 번 붙임 (colorCode=RED&colorCode=BLUE)
 * - 비어 있는 값은 빼고 보냄
 * - 응답에서 result만 꺼내서 돌려줌
 * - accessToken을 주면 같이 보냄 (비로그인도 되는 API에서 로그인 시 찜 여부 등을 받을 때)
 */
export async function apiGet<T>(
  path: string,
  query?: Record<string, QueryValue>,
  accessToken?: string,
  signal?: AbortSignal,
): Promise<T> {
  const url = new URL(path, getBaseUrl());

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      value.forEach((v: string) => url.searchParams.append(key, v));
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  return requestResult<T>(url, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    signal,
  });
}

type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** 로그인 토큰 (useAuthSession().data.accessToken) */
  accessToken?: string;
  body?: unknown;
};

/**
 * 로그인이 필요한 API 요청 공통 함수
 * - Authorization: Bearer 토큰을 붙여서 보냄
 * - body가 있으면 JSON으로 보냄
 */
export function apiRequest<T>(
  path: string,
  { method = "GET", accessToken, body }: ApiRequestOptions,
) {
  const headers = new Headers();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (body !== undefined) headers.set("Content-Type", "application/json");

  return requestResult<T>(new URL(path, getBaseUrl()), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function requestResult<T>(url: URL, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const json: ApiResponse<T> | null = await res.json().catch(() => null);

  if (!res.ok || !json?.isSuccess) {
    throw new ApiError(
      json?.code ?? "REQUEST_FAILED",
      json?.message ?? "요청을 처리하지 못했어요.",
      res.status,
    );
  }
  return json.result;
}
