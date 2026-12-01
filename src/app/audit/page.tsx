import type { Metadata } from "next";

import { AuditView } from "@/features/audit/AuditView";

export const metadata: Metadata = { title: "접근 기록" };

export default function AuditPage() {
  return <AuditView />;
}
