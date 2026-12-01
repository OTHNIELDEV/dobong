import { connection } from "next/server";

import { appConfig } from "@/lib/config";
import { getAuditRepository } from "@/server/audit-store";
import { ok } from "@/server/http";

/** 상태 점검용. 부하분산기·모니터링에서 호출한다. */
export async function GET() {
  await connection();
  const audit = await getAuditRepository().verify();
  return ok({
    status: audit.valid ? "ok" : "degraded",
    time: new Date().toISOString(),
    version: appConfig.version,
    dataMode: appConfig.dataMode,
    auditChainValid: audit.valid,
  });
}
