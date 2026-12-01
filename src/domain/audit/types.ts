/** 접근 기록 타입 — 브라우저·서버 공용 (crypto 의존 없음) */

export const AUDIT_ACTIONS = [
  "missing.search",
  "missing.candidate.confirm",
  "missing.candidate.reject",
  "missing.candidate.reset",
  "missing.notify",
  "missing.close",
  "audit.view",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const AUDIT_ACTION_LABEL: Record<AuditAction, string> = {
  "missing.search": "실종자 탐색 실행",
  "missing.candidate.confirm": "후보 일치 확인",
  "missing.candidate.reject": "후보 불일치 처리",
  "missing.candidate.reset": "후보 판정 되돌림",
  "missing.notify": "경찰·보호자 통보",
  "missing.close": "사건 종결 · 탐색 데이터 파기 예약",
  "audit.view": "접근 기록 열람",
};

export interface AuditInput {
  actorId: string;
  actorName: string;
  role: string;
  action: AuditAction;
  /** 대상 식별자 (접수번호, 카메라 ID 등) */
  target: string;
  detail: string;
}

export interface AuditEntry extends AuditInput {
  seq: number;
  at: string;
  prevHash: string;
  hash: string;
}

export interface AuditListResponse {
  entries: AuditEntry[];
  integrity: { valid: boolean; brokenAtSeq: number | null };
  storage: string;
}
