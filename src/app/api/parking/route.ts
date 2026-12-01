import type { NextRequest } from "next/server";
import { z } from "zod";

import { computeDongGap, computeLotState, rankNeeds, totalShortage } from "@/domain/parking/model";
import { assertPermission, getSession } from "@/server/auth";
import { getDataSources } from "@/server/datasources";
import { handle, hourSchema, ok } from "@/server/http";

const querySchema = z.object({
  hour: hourSchema,
  day: z.enum(["weekday", "sat", "sun"]).default("weekday"),
  /** 개방 적용할 유휴공간 id 목록 (쉼표 구분) */
  shares: z.string().max(200).default(""),
});

/** GET /api/parking?hour=20&day=weekday&shares=s1,s2 — 주차장 점유·동별 수급·필요지역 */
export function GET(request: NextRequest) {
  return handle(async () => {
    assertPermission(await getSession(), "parking:view");
    const { hour, day, shares } = querySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const source = getDataSources().parking;
    const [lots, dongs, candidates] = await Promise.all([source.listLots(), source.listDongs(), source.listShareCandidates()]);
    const active = new Set(shares.split(",").filter((id) => candidates.some((c) => c.id === id)));
    const gaps = dongs.map((d) => computeDongGap(d, hour, day, candidates, active));
    return ok({
      hour,
      day,
      lots: lots.map((l) => computeLotState(l, hour, day)),
      dongs: gaps,
      totalShortage: totalShortage(gaps),
      needs: rankNeeds(dongs, day, candidates, active),
    });
  });
}
