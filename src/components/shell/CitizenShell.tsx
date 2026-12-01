import { ArrowLeft, MapPinned } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { isMockData } from "@/lib/config";

import { ThemeToggle } from "./theme";

/**
 * 구민 공개 화면의 틀. 관제 메뉴·관제요원 정보·시계를 두지 않는다.
 * 시연 모드에서만 관제 화면으로 돌아가는 링크를 보여 준다 (실제 공개 시에는 관제 화면과 분리 배포).
 */
export function CitizenShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-card"
      >
        본문으로 건너뛰기
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl">
        {isMockData && (
          <p className="bg-fg px-4 py-1.5 text-center text-xs font-semibold text-bg">
            제안용 시연 화면입니다 · 도봉구청 공식 서비스가 아닙니다 · 모든 수치는 가상입니다
          </p>
        )}
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/citizen" className="flex min-w-0 items-center gap-3 rounded-xl py-1">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-on-primary shadow-pop"
              style={{ background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))" }}
            >
              <MapPinned size={20} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-xs font-medium text-muted">도봉구</span>
              <span className="text-brand block truncate text-base font-extrabold tracking-tight">생활교통 안내</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            {isMockData && (
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-fg"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>
                  관제 화면<span className="hidden sm:inline">으로</span>
                </span>
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12 pt-5 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-5xl space-y-1 px-4 py-5 text-xs text-muted sm:px-6">
          <p>이 화면의 혼잡·주차 정보는 예측값으로, 참고용입니다. 현장 상황과 다를 수 있습니다.</p>
          <p>공개 항목과 범위는 제안 사항이며 도봉구 정책으로 확정됩니다.</p>
        </div>
      </footer>
    </div>
  );
}
