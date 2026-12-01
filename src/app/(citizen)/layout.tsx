import type { ReactNode } from "react";

import { CitizenShell } from "@/components/shell/CitizenShell";

/** 구민 공개 화면 틀 (관제 메뉴 없음) */
export default function CitizenLayout({ children }: { children: ReactNode }) {
  return <CitizenShell>{children}</CitizenShell>;
}
