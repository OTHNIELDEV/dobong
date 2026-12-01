"use client";

import { MapPinned, ShieldCheck, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { appConfig, isMockData } from "@/lib/config";
import { cn } from "@/lib/cn";
import { formatClock, formatDate } from "@/lib/format";
import { useNow } from "@/lib/use-now";

import { NAV_ITEMS, TONE_SOFT_BG, TONE_TEXT, activeItem } from "./nav";
import { ThemeToggle } from "./theme";

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-xl px-2 py-1">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-xl text-on-primary shadow-pop"
        style={{ background: "linear-gradient(135deg, var(--btn-from), var(--btn-to))" }}
      >
        <ShieldCheck size={20} />
      </span>
      <span className="leading-tight">
        <span className="block text-xs font-medium text-muted">도봉구 AI 스마트시티</span>
        <span className="text-brand block text-base font-extrabold tracking-tight">통합 플랫폼</span>
      </span>
    </Link>
  );
}

function Clock() {
  const now = useNow();
  return (
    <div className="hidden text-right leading-tight sm:block" aria-live="off">
      <div className="text-lg font-bold tabular-nums">{now ? formatClock(now) : "--:--:--"}</div>
      <div className="text-xs text-muted">{now ? formatDate(now) : " "}</div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const current = activeItem(pathname);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:shadow-card"
      >
        본문으로 건너뛰기
      </a>

      {/* 데스크톱 사이드바 */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-line bg-surface/70 px-4 py-5 backdrop-blur-xl lg:flex">
        <Brand />
        <nav aria-label="주 메뉴" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.href === current.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition",
                  active ? "nav-active" : "text-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg", TONE_SOFT_BG[item.tone], TONE_TEXT[item.tone])}>
                  <Icon size={17} aria-hidden="true" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3">
          <Link
            href="/citizen"
            className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-muted transition hover:bg-surface-2 hover:text-fg"
          >
            <MapPinned size={16} aria-hidden="true" />
            구민 공개 화면 보기
          </Link>
          <div className="rounded-xl border border-line bg-surface p-3 text-xs text-muted">
            <div className="flex items-center gap-2 text-sm font-semibold text-fg">
              <UserRound size={15} aria-hidden="true" />
              관제요원(시연)
            </div>
            <div className="mt-1">통합관제센터 · 상황관리 권한</div>
          </div>
          <div className="px-1 text-[11px] text-muted">v{appConfig.version}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* 상단 머리글 */}
        <header className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl">
          {isMockData && (
            <p className="bg-fg px-4 py-1.5 text-center text-xs font-semibold text-bg">
              제안용 시연 사이트입니다 · 도봉구청 공식 서비스가 아닙니다 · 모든 데이터는 가상입니다
            </p>
          )}
          <div className="mx-auto flex w-full max-w-[1500px] items-center gap-3 px-4 py-3 sm:px-6">
            <div className="lg:hidden">
              <Brand />
            </div>
            <div className="hidden min-w-0 flex-1 lg:block">
              <h1 className="text-brand truncate text-xl font-extrabold tracking-tight">{current.label}</h1>
              <p className="truncate text-sm text-muted">{current.description}</p>
            </div>
            <div className="ml-auto flex items-center gap-3">
              {isMockData && (
                <span className="hidden rounded-full border border-warn/40 bg-warn-soft px-3 py-1 text-xs font-semibold text-warn sm:inline-block">
                  시연용 가상 데이터
                </span>
              )}
              <Clock />
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
          {/* 모바일에서는 머리글 대신 본문 위에 제목을 둔다 */}
          <div className="mb-4 lg:hidden">
            <h1 className="text-xl font-extrabold tracking-tight">{current.label}</h1>
            <p className="text-sm text-muted">{current.description}</p>
            {isMockData && (
              <span className="mt-2 inline-block rounded-full border border-warn/40 bg-warn-soft px-3 py-1 text-xs font-semibold text-warn sm:hidden">
                시연용 가상 데이터
              </span>
            )}
          </div>
          {children}
        </main>
      </div>

      {/* 모바일 하단 탭 */}
      <nav
        aria-label="주 메뉴"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const active = item.href === current.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
                    active ? "text-primary" : "text-muted",
                  )}
                >
                  <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition", active && "bg-primary-soft")}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  {item.short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
