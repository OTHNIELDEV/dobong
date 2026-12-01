import { z } from "zod";

import { rankCandidates } from "@/domain/missing/matching";
import { COLORS, COLOR_IDS, ITEMS, ITEM_IDS } from "@/domain/missing/types";
import { assertPermission, getSession } from "@/server/auth";
import { getAuditRepository } from "@/server/audit-store";
import { getDataSources } from "@/server/datasources";
import { handle, ok } from "@/server/http";

const bodySchema = z.object({
  caseId: z.string().min(1).max(64),
  attributes: z.object({
    subject: z.enum(["elder", "child"]),
    top: z.enum(COLOR_IDS),
    bottom: z.enum(COLOR_IDS),
    item: z.enum(ITEM_IDS),
    lastSeenTime: z.string().regex(/^\d{2}:\d{2}$/),
    lastSeenPlace: z.string().trim().min(1).max(100),
  }),
});

/**
 * POST /api/missing/search — 인상착의 기반 유사 인물 후보.
 * 탐색은 접수된 사건(caseId)에 한해 허용하고, 실행 사실을 접근 기록에 남긴다.
 */
export function POST(request: Request) {
  return handle(async () => {
    const session = await getSession();
    assertPermission(session, "missing:search");
    const { caseId, attributes } = bodySchema.parse(await request.json());

    const audit = await getAuditRepository().append({
      actorId: session.userId,
      actorName: session.name,
      role: session.role,
      action: "missing.search",
      target: caseId,
      detail: `상의 ${COLORS[attributes.top].label}, 하의 ${COLORS[attributes.bottom].label}, ${ITEMS[attributes.item]}`,
    });

    const sightings = await getDataSources().sightings.findSightings(attributes);
    return ok({ caseId, candidates: rankCandidates(sightings, attributes), audit });
  });
}
