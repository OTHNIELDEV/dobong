import "server-only";

import { appendEntry, verifyChain } from "@/domain/audit/chain";
import type { AuditEntry, AuditInput } from "@/domain/audit/types";

/**
 * 접근 기록 저장소.
 *
 * 현재 구현은 서버 프로세스 메모리에만 보관한다 (재시작 시 소실). 운영 전에
 * 추가 전용(append-only) 권한의 DB 테이블 구현으로 교체해야 한다 — docs/ROADMAP.md 2단계.
 * 수정·삭제 메서드는 의도적으로 두지 않는다.
 */
export interface AuditRepository {
  readonly storage: string;
  append(input: AuditInput): Promise<AuditEntry>;
  list(): Promise<AuditEntry[]>;
  verify(): Promise<{ valid: boolean; brokenAtSeq: number | null }>;
}

class InMemoryAuditRepository implements AuditRepository {
  readonly storage = "memory";
  private chain: AuditEntry[] = [];

  async append(input: AuditInput) {
    const entry = appendEntry(this.chain, input, new Date());
    this.chain.push(entry);
    return entry;
  }

  async list() {
    return [...this.chain].reverse();
  }

  async verify() {
    return verifyChain(this.chain);
  }
}

// 개발 서버의 모듈 재로딩에도 같은 인스턴스를 유지한다.
const globalStore = globalThis as typeof globalThis & { __dobongAudit?: AuditRepository };

export function getAuditRepository(): AuditRepository {
  globalStore.__dobongAudit ??= new InMemoryAuditRepository();
  return globalStore.__dobongAudit;
}
