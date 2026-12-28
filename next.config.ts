import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    NEXT_PUBLIC_AUTH_API_ORIGIN: process.env.API_PROXY_TARGET
      ? new URL(process.env.API_PROXY_TARGET).origin
      : "",
  },
  // /api/* 요청을 실제 API 서버로 전달 (브라우저 입장에선 같은 주소라 CORS 안 걸림)
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    if (!target) {
      throw new Error(
        "API_PROXY_TARGET 환경변수가 없습니다. .env.example을 .env.local로 복사해 값을 넣어주세요.",
      );
    }
    return [{ source: "/api/:path*", destination: `${target}/api/:path*` }];
  },
  // 서비스 워커는 항상 최신 파일을 받게 (캐시되면 예전 코드가 계속 동작)
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  images: {
    // 디자인 사진 (S3 서명 URL)
    remotePatterns: [
      { protocol: "https", hostname: "nailroad-images.s3.ap-northeast-2.amazonaws.com" },
      { protocol: "https", hostname: "d1bqcb53lj1tkd.cloudfront.net" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
