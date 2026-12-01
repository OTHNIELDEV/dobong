import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// 폐쇄망에서도 동작하도록 글꼴은 외부 CDN 이 아니라 패키지에 포함된 파일을 쓴다.
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

import { AppShell } from "@/components/shell/AppShell";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
