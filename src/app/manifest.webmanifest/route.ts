/*
 * PWA 설정 (홈 화면에 앱처럼 설치) → /manifest.webmanifest 로 제공
 * 아이콘: public/icons (안드로이드 / 설치 창), app/apple-icon.png (아이폰). 1024 원본을 줄여서 만듦
 */
import type { MetadataRoute } from "next";

export function GET() {
  const manifest: MetadataRoute.Manifest = {
    id: "/",
    name: "Nailroad",
    short_name: "Nailroad",
    description: "내가 원하는 네일을 찾는 가장 쉬운 방법",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // 원 / 둥근 사각형으로 잘려도 심볼이 안 잘리는 버전 (안드로이드). 지금 아이콘은 심볼이 안전 영역 안이라 같은 그림
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
  return Response.json(manifest, { headers: { "Content-Type": "application/manifest+json" } });
}
