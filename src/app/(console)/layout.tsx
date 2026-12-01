import type { ReactNode } from "react";

import { AppShell } from "@/components/shell/AppShell";

/** 관제요원용 화면 틀 (사이드바·머리글·모바일 하단 탭) */
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
