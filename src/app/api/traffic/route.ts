import type { NextRequest } from "next/server";
import { z } from "zod";

import { buildRecommendations, computeNetwork } from "@/domain/traffic/model";
import { assertPermission, getSession } from "@/server/auth";
import { getDataSources } from "@/server/datasources";
import { handle, hourSchema, ok } from "@/server/http";

const querySchema = z.object({
  hour: hourSchema,
  scenario: z.enum(["normal", "accident", "construction", "event"]).default("normal"),
});

/** GET /api/traffic?hour=18&scenario=normal — 구간별 속도·혼잡도·개선안 */
export function GET(request: NextRequest) {
  return handle(async () => {
    assertPermission(await getSession(), "traffic:view");
    const { hour, scenario } = querySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const segments = await getDataSources().traffic.listSegments();
    const network = computeNetwork(segments, hour, scenario);
    return ok({ ...network, recommendations: buildRecommendations(network) });
  });
}
