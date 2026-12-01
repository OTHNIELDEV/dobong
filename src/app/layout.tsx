import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// 폐쇄망에서도 동작하도록 글꼴은 외부 CDN 이 아니라 패키지에 포함된 파일을 쓴다.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

import { themeInitScript } from "@/components/shell/theme";
import { appConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: appConfig.name, template: `%s · ${appConfig.shortName}` },
  description: "교통 흐름 예측, 주차 수요 예측, 실종자 조기 발견을 하나로 묶은 도봉구 AI 통합관제 플랫폼",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f8fd" },
    { media: "(prefers-color-scheme: dark)", color: "#06101d" },
  ],
};

/**
 * 최상위 레이아웃: html·body·글꼴·테마만 둔다. 화면 틀은 라우트 그룹마다 다르다.
 * - (console): 관제요원용 AppShell (사이드바·하단 탭)
 * - (citizen): 구민 공개 화면용 CitizenShell (관제 메뉴 없음)
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
