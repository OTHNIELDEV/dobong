import "server-only";

import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";

import { PermissionError } from "./auth";

export interface ApiError {
  error: { code: string; message: string; issues?: string[] };
}

const NO_STORE = { "Cache-Control": "no-store" } as const;

export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json(data, { ...init, headers: { ...NO_STORE, ...init?.headers } });
}

export function fail(status: number, code: string, message: string, issues?: string[]): Response {
  const body: ApiError = { error: { code, message, ...(issues ? { issues } : {}) } };
  return Response.json(body, { status, headers: NO_STORE });
}

/**
 * 라우트 핸들러 공통 래퍼: 입력 검증 실패 → 400, 권한 없음 → 403, 그 외 → 500.
 * 내부 오류 메시지는 응답에 노출하지 않고 서버 로그에만 남긴다.
 * 모든 API 는 요청 시점에 실행한다 (빌드 시 미리 만들어 두지 않는다).
 */
export async function handle(run: () => Promise<Response>): Promise<Response> {
  try {
    await connection();
    return await run();
  } catch (err) {
    // Next.js 가 흐름 제어에 쓰는 내부 오류는 그대로 통과시킨다.
    unstable_rethrow(err);
    if (err instanceof z.ZodError) {
      return fail(400, "INVALID_INPUT", "요청 값이 올바르지 않습니다.", err.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
    }
    if (err instanceof PermissionError) return fail(403, "FORBIDDEN", err.message);
    if (err instanceof SyntaxError) return fail(400, "INVALID_JSON", "요청 본문을 해석할 수 없습니다.");
    console.error("[api] 처리 중 오류", err);
    return fail(500, "INTERNAL", "요청을 처리하지 못했습니다.");
  }
}

export const hourSchema = z.coerce.number().int().min(0).max(23);
