"use client";

import { Hash, RefreshCw, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { AUDIT_ACTION_LABEL, type AuditListResponse } from "@/domain/audit/types";
import { errorMessage, getJson } from "@/lib/api-client";
import { formatTimeOfIso } from "@/lib/format";

export function AuditView() {
  const [data, setData] = useState<AuditListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    getJson<AuditListResponse>("/api/audit")
      .then((res) => {
        if (!alive) return;
        setData(res);
        setError(null);
      })
      .catch((err: unknown) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const refresh = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  const integrity = data?.integrity;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/40 bg-danger-soft p-4 text-sm font-semibold text-danger">
          <TriangleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="card flex items-center gap-3 p-4 sm:p-5">
          {integrity?.valid === false ? (
            <ShieldAlert size={30} aria-hidden="true" className="shrink-0 text-danger" />
          ) : (
            <ShieldCheck size={30} aria-hidden="true" className="shrink-0 text-ok" />
          )}
          <div>
            <div className="text-sm font-medium text-muted">기록 무결성</div>
            <div className="text-lg font-extrabold">
              {!integrity ? "확인 중" : integrity.valid ? "정상" : `${integrity.brokenAtSeq}번 기록부터 불일치`}
            </div>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4 sm:p-5">
          <Hash size={30} aria-hidden="true" className="shrink-0 text-primary" />
          <div>
            <div className="text-sm font-medium text-muted">전체 기록</div>
            <div className="text-lg font-extrabold tabular-nums">{data ? `${data.entries.length}건` : "-"}</div>
          </div>
        </div>
        <div className="card flex flex-col justify-center gap-1 p-4 sm:p-5">
          <div className="text-sm font-medium text-muted">저장 방식</div>
          {data?.storage === "memory" ? (
            <>
              <Badge tone="warn" className="self-start">
                임시 저장 (서버 메모리)
              </Badge>
              <p className="text-xs text-muted">서버를 다시 시작하면 사라집니다. 운영 전 DB 저장으로 교체해야 합니다.</p>
            </>
          ) : (
            <div className="text-lg font-extrabold">{data?.storage ?? "-"}</div>
          )}
        </div>
      </div>

      <Card
        title="접근 기록"
        hint="각 기록은 직전 기록의 해시를 포함해 연결되므로, 중간 기록을 고치거나 지우면 무결성 검사가 실패합니다."
        action={
          <button type="button" className="btn-ghost text-sm" onClick={refresh} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" className={loading ? "animate-spin" : undefined} />
            새로고침
          </button>
        }
      >
        {data && data.entries.length === 0 && <EmptyState>아직 기록이 없습니다. 실종자 탐색 화면에서 탐색이나 조치를 수행하면 여기에 남습니다.</EmptyState>}
        {data && data.entries.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-separate border-spacing-y-1 text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th scope="col" className="px-3 font-medium">번호</th>
                  <th scope="col" className="px-3 font-medium">시각</th>
                  <th scope="col" className="px-3 font-medium">담당자</th>
                  <th scope="col" className="px-3 font-medium">조치</th>
                  <th scope="col" className="px-3 font-medium">대상 · 내용</th>
                  <th scope="col" className="px-3 font-medium">해시</th>
                </tr>
              </thead>
              <tbody>
                {data.entries.map((e) => (
                  <tr key={e.seq} className="bg-surface-2/70">
                    <td className="rounded-l-xl px-3 py-2.5 tabular-nums">{e.seq}</td>
                    <td className="px-3 py-2.5 tabular-nums">{formatTimeOfIso(e.at)}</td>
                    <td className="px-3 py-2.5">{e.actorName}</td>
                    <td className="px-3 py-2.5 font-semibold">{AUDIT_ACTION_LABEL[e.action]}</td>
                    <td className="px-3 py-2.5 text-muted">
                      {e.target}
                      {e.detail ? ` · ${e.detail}` : ""}
                    </td>
                    <td className="rounded-r-xl px-3 py-2.5 font-mono text-xs text-muted" title={e.hash}>
                      {e.hash.slice(0, 10)}…
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
