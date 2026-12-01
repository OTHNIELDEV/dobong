import { createHash } from "node:crypto";

/**
 * 접근 기록(감사 로그) 해시 체인.
 * 각 기록은 직전 기록의 해시를 포함해 서명되므로, 중간 기록을 고치거나 지우면
 * `verifyChain` 이 실패한다 (위·변조 탐지). 서버 전용 모듈이다.
 */

import type { AuditEntry, AuditInput } from "./types";

export const GENESIS_HASH = "0".repeat(64);

export function hashEntry(entry: Omit<AuditEntry, "hash">): string {
  const payload = [
    entry.seq,
    entry.at,
    entry.actorId,
    entry.actorName,
    entry.role,
    entry.action,
    entry.target,
    entry.detail,
    entry.prevHash,
  ].join("␟");
  return createHash("sha256").update(payload).digest("hex");
}

export function appendEntry(chain: readonly AuditEntry[], input: AuditInput, at: Date): AuditEntry {
  const prev = chain[chain.length - 1];
  const base = { ...input, seq: (prev?.seq ?? 0) + 1, at: at.toISOString(), prevHash: prev?.hash ?? GENESIS_HASH };
  return { ...base, hash: hashEntry(base) };
}

export function verifyChain(chain: readonly AuditEntry[]): { valid: boolean; brokenAtSeq: number | null } {
  let prevHash = GENESIS_HASH;
  for (const entry of chain) {
    const { hash, ...rest } = entry;
    if (entry.prevHash !== prevHash || hashEntry(rest) !== hash) return { valid: false, brokenAtSeq: entry.seq };
    prevHash = hash;
  }
  return { valid: true, brokenAtSeq: null };
}
