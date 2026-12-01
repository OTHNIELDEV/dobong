import type { NextRequest } from "next/server";
import { z } from "zod";

import { isMockData } from "@/lib/config";
import { getCitizenBrief } from "@/server/citizen";
import { fail, handle, hourSchema, ok } from "@/server/http";

/**
 * GET /api/public/citizen — 구민 공개 화면용 요약 (인증 없음).
 *
 * `/api/public/*` 는 로그인 없이 부를 수 있는 유일한 경로다. 그래서 세션·권한 확인 대신
 * 응답 형식을 `CitizenBrief`(domain/citizen/brief.ts) 로 제한해 공개 범위를 지킨다.
 * 시각 지정(`hour`·`day`)은 시연 모드에서만 받는다. 실제 운영에서는 항상 서울 현재 시각이다.
 */
const querySchema = z
  .object({
    hour: hourSchema.optional(),
    day: z.enum(["weekday", "sat", "sun"]).optional(),
  })
  .strict();

export function GET(request: NextRequest) {
  return handle(async () => {
    const { hour, day } = querySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const wantsOverride = hour !== undefined || day !== undefined;
    if (wantsOverride && !isMockData) return fail(400, "OVERRIDE_DISABLED", "시각 지정은 시연 모드에서만 사용할 수 있습니다.");
    if (wantsOverride && hour === undefined) return fail(400, "INVALID_INPUT", "시각(hour)을 함께 지정해 주세요.");
    const brief = await getCitizenBrief(hour === undefined ? undefined : { hour, day: day ?? "weekday" });
    return ok(brief);
  });
}
