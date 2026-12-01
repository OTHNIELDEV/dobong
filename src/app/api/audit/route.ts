import { z } from "zod";

import type { AuditListResponse } from "@/domain/audit/types";
import { assertPermission, getSession } from "@/server/auth";
import { getAuditRepository } from "@/server/audit-store";
import { handle, ok } from "@/server/http";

/** 화면에서 직접 기록할 수 있는 조치. 탐색 실행(missing.search)은 탐색 API 가 스스로 기록한다. */
const bodySchema = z.object({
  action: z.enum([
    "missing.candidate.confirm",
    "missing.candidate.reject",
    "missing.candidate.reset",
    "missing.notify",
    "missing.close",
  ]),
  target: z.string().trim().min(1).max(64),
  detail: z.string().trim().max(200).default(""),
});

/** GET /api/audit — 접근 기록 목록(최신순)과 해시 체인 무결성 */
export function GET() {
  return handle(async () => {
    assertPermission(await getSession(), "audit:view");
    const repo = getAuditRepository();
    const body: AuditListResponse = { entries: await repo.list(), integrity: await repo.verify(), storage: repo.storage };
    return ok(body);
  });
}

/** POST /api/audit — 관제요원 조치 기록. 행위자는 요청 본문이 아니라 세션에서 가져온다. */
export function POST(request: Request) {
  return handle(async () => {
    const session = await getSession();
    assertPermission(session, "missing:act");
    const input = bodySchema.parse(await request.json());
    const entry = await getAuditRepository().append({
      actorId: session.userId,
      actorName: session.name,
      role: session.role,
      ...input,
    });
    return ok({ entry }, { status: 201 });
  });
}
