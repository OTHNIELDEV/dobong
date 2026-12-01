"use client";

import { Check, CircleCheck, LoaderCircle, Lock, ScanSearch, ScrollText, Send, ShieldCheck, TriangleAlert, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { DistrictMap } from "@/components/map/DistrictMap";
import { Meter, Segmented } from "@/components/ui/controls";
import { PublicValueBand } from "@/components/ui/PublicContext";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { DEMO_CASE_ID } from "@/data/mock/missing";
import { AUDIT_ACTION_LABEL, type AuditAction, type AuditEntry } from "@/domain/audit/types";
import { buildRoute } from "@/domain/missing/matching";
import {
  COLORS,
  COLOR_IDS,
  ITEMS,
  ITEM_IDS,
  SUBJECTS,
  type Candidate,
  type ColorId,
  type ItemId,
  type SearchAttributes,
  type SubjectType,
  type Verdict,
} from "@/domain/missing/types";
import { errorMessage, postJson } from "@/lib/api-client";
import { cn } from "@/lib/cn";
import { formatTimeOfIso } from "@/lib/format";

type Phase = "idle" | "searching" | "results";

const PRINCIPLES = [
  "얼굴인식 미사용 · 복장과 소지품 속성만 비교",
  "경찰 접수 건에 한해 탐색",
  "영상 원본은 관제센터 내부망에서만 처리",
  "AI는 후보만 제시하고 관제요원이 확정",
  "모든 열람·조치는 접근 기록에 저장",
];

const SUBJECT_OPTIONS = (Object.keys(SUBJECTS) as SubjectType[]).map((s) => ({ value: s, label: SUBJECTS[s] }));

const INITIAL: SearchAttributes = { subject: "elder", top: "navy", bottom: "gray", item: "cane", lastSeenTime: "13:20", lastSeenPlace: "창2동 주민센터 앞" };

const VERDICT_ACTION: Record<Verdict, AuditAction> = {
  confirmed: "missing.candidate.confirm",
  rejected: "missing.candidate.reject",
  pending: "missing.candidate.reset",
};

function ColorPicker({ label, value, onChange }: { label: string; value: ColorId; onChange: (c: ColorId) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-muted">
        {label} · <span className="font-bold text-fg">{COLORS[value].label}</span>
      </span>
      <div className="flex flex-wrap gap-1.5">
        {COLOR_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(id)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border-2 bg-surface px-3 text-sm font-semibold transition",
              value === id ? "border-missing" : "border-line hover:border-line-strong",
            )}
          >
            <span aria-hidden="true" className="h-4 w-4 rounded-[5px] border border-line-strong" style={{ background: COLORS[id].hex }} />
            {COLORS[id].label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** 착의 재현 그림. 얼굴 등 식별 정보는 그리지 않는다. */
function OutfitFigure({ top, bottom }: { top: ColorId; bottom: ColorId }) {
  return (
    <div
      role="img"
      aria-label={`착의 재현 그림: 상의 ${COLORS[top].label}, 하의 ${COLORS[bottom].label}`}
      className="flex h-24 w-14 shrink-0 flex-col items-center justify-end gap-0.5 rounded-xl bg-surface-2 pb-2"
    >
      <span className="h-4 w-4 rounded-full bg-line-strong" />
      <span className="h-8 w-8 rounded-t-md border border-line-strong" style={{ background: COLORS[top].hex }} />
      <span className="h-7 w-6 border border-line-strong" style={{ background: COLORS[bottom].hex }} />
    </div>
  );
}

export function MissingView() {
  const itemId = useId();
  const timeId = useId();
  const placeId = useId();

  const [attrs, setAttrs] = useState<SearchAttributes>(INITIAL);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notifiedAt, setNotifiedAt] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [log, setLog] = useState<AuditEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  const edit = (patch: Partial<SearchAttributes>) => {
    setAttrs((prev) => ({ ...prev, ...patch }));
    setPhase("idle");
    setCandidates([]);
    setVerdicts({});
    setNotifiedAt(null);
    setClosed(false);
    setError(null);
  };

  const search = async () => {
    setPhase("searching");
    setError(null);
    setProgress(0);
    setVerdicts({});
    setNotifiedAt(null);
    setClosed(false);
    timer.current = setInterval(() => setProgress((p) => Math.min(92, p + 8)), 140);
    try {
      const [res] = await Promise.all([
        postJson<{ candidates: Candidate[]; audit: AuditEntry }>("/api/missing/search", { caseId: DEMO_CASE_ID, attributes: attrs }),
        new Promise((r) => setTimeout(r, 900)),
      ]);
      setCandidates(res.candidates);
      setLog((prev) => [res.audit, ...prev]);
      setProgress(100);
      setPhase("results");
    } catch (err) {
      setError(errorMessage(err));
      setPhase("idle");
    } finally {
      if (timer.current) clearInterval(timer.current);
    }
  };

  /** 기록이 저장된 뒤에만 화면 상태를 바꾼다 (기록 없는 조치 금지). */
  const record = async (key: string, action: AuditAction, target: string, detail: string, apply: (entry: AuditEntry) => void) => {
    setBusy(key);
    setError(null);
    try {
      const { entry } = await postJson<{ entry: AuditEntry }>("/api/audit", { action, target, detail });
      setLog((prev) => [entry, ...prev]);
      apply(entry);
    } catch (err) {
      setError(`${errorMessage(err)} 기록이 저장되지 않아 조치를 적용하지 않았습니다.`);
    } finally {
      setBusy(null);
    }
  };

  const judge = (c: Candidate, verdict: Verdict) =>
    record(c.id, VERDICT_ACTION[verdict], c.cameraId, `${c.place} ${c.time}`, () => {
      setVerdicts((prev) => ({ ...prev, [c.id]: verdict }));
      setNotifiedAt(null);
    });

  const verdictOf = (id: string): Verdict => verdicts[id] ?? "pending";
  const confirmed = buildRoute(candidates.filter((c) => verdictOf(c.id) === "confirmed"));
  const last = confirmed[confirmed.length - 1];
  const searching = phase === "searching";
  const locked = searching || closed;

  const status = closed ? "종결" : notifiedAt ? "통보 완료 · 현장 확인 중" : phase === "results" ? "후보 검토 중" : searching ? "탐색 중" : "접수 · 탐색 대기";

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="missing" className="!px-3 !py-1 !text-sm">
          {status}
        </Badge>
        <span className="text-sm text-muted">사건 {DEMO_CASE_ID} (시연용 · 실제 접수번호 연계 예정)</span>
      </div>

      <section aria-label="운영 원칙" className="card flex flex-wrap gap-x-5 gap-y-2 border-missing/30 bg-missing-soft p-4 text-sm font-medium text-missing">
        {PRINCIPLES.map((p) => (
          <span key={p} className="inline-flex items-center gap-1.5">
            <ShieldCheck size={15} aria-hidden="true" />
            {p}
          </span>
        ))}
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-danger/40 bg-danger-soft p-4 text-sm font-semibold text-danger">
          <TriangleAlert size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        {/* 1. 등록 */}
        <Card className="xl:col-span-2" title="1. 인상착의 등록" hint="조건을 바꾸면 이전 후보는 지워지고 다시 탐색합니다">
          <fieldset disabled={locked} className="flex min-w-0 flex-col gap-4 disabled:opacity-60">
            <legend className="sr-only">탐색 조건</legend>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-muted">대상 유형</span>
              <Segmented label="대상 유형" options={SUBJECT_OPTIONS} value={attrs.subject} onChange={(subject) => edit({ subject })} />
            </div>
            <ColorPicker label="상의 색상" value={attrs.top} onChange={(top) => edit({ top })} />
            <ColorPicker label="하의 색상" value={attrs.bottom} onChange={(bottom) => edit({ bottom })} />
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={itemId} className="text-sm font-medium text-muted">
                  소지품
                </label>
                <select
                  id={itemId}
                  value={attrs.item}
                  onChange={(e) => edit({ item: e.target.value as ItemId })}
                  className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm"
                >
                  {ITEM_IDS.map((id) => (
                    <option key={id} value={id}>
                      {ITEMS[id]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={timeId} className="text-sm font-medium text-muted">
                  최종 목격 시각
                </label>
                <input
                  id={timeId}
                  type="time"
                  required
                  value={attrs.lastSeenTime}
                  onChange={(e) => edit({ lastSeenTime: e.target.value })}
                  className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={placeId} className="text-sm font-medium text-muted">
                최종 목격 장소
              </label>
              <input
                id={placeId}
                type="text"
                maxLength={100}
                value={attrs.lastSeenPlace}
                onChange={(e) => edit({ lastSeenPlace: e.target.value })}
                className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm"
              />
            </div>
          </fieldset>
          <button
            type="button"
            className="btn-primary text-base"
            disabled={locked || !attrs.lastSeenPlace.trim() || !attrs.lastSeenTime}
            onClick={search}
          >
            {searching ? <LoaderCircle size={18} aria-hidden="true" className="animate-spin" /> : <ScanSearch size={18} aria-hidden="true" />}
            {searching ? "탐색 중…" : phase === "results" ? "같은 조건으로 다시 탐색" : "CCTV 유사 인물 탐색 시작"}
          </button>
          {searching && (
            <div role="status" className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">시범구간 CCTV의 최근 영상에서 속성이 일치하는 인물을 찾는 중 · {progress}%</span>
              <Meter ratio={progress / 100} color="var(--viz-missing)" label="탐색 진행률" />
            </div>
          )}
        </Card>

        {/* 2. 후보 */}
        <Card
          className="xl:col-span-3"
          title="2. 유사 인물 후보 검토"
          hint={phase === "results" ? `유사도 40% 이상 ${candidates.length}건 · 유사도 순` : "탐색 전"}
        >
          {phase !== "results" && <EmptyState>인상착의를 등록하고 탐색을 시작하면 후보가 유사도 순으로 표시됩니다.</EmptyState>}
          {phase === "results" && candidates.length === 0 && <EmptyState>조건에 맞는 후보가 없습니다. 색상이나 소지품 조건을 넓혀 다시 탐색해 보세요.</EmptyState>}
          <ul className="flex flex-col gap-2.5">
            {candidates.map((c) => {
              const v = verdictOf(c.id);
              const waiting = busy === c.id;
              return (
                <li
                  key={c.id}
                  className={cn(
                    "flex flex-wrap items-center gap-3 rounded-2xl border bg-surface p-3.5 transition",
                    v === "confirmed" ? "border-ok" : "border-line",
                    v === "rejected" && "opacity-55",
                  )}
                >
                  <OutfitFigure top={c.top} bottom={c.bottom} />
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-sm font-bold">{c.place}</span>
                      <span className="text-xs tabular-nums text-muted">
                        {c.time} · {c.cameraId}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm text-muted">
                      상의 {COLORS[c.top].label} · 하의 {COLORS[c.bottom].label} · {ITEMS[c.item]}
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="flex-1">
                        <Meter ratio={c.score / 100} color="var(--viz-missing)" label="유사도" />
                      </div>
                      <span className="text-sm font-extrabold tabular-nums text-missing">유사도 {c.score}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {v === "pending" ? (
                      <>
                        <button type="button" className="btn-primary text-sm" disabled={waiting || closed} onClick={() => judge(c, "confirmed")}>
                          <Check size={16} aria-hidden="true" />
                          일치
                        </button>
                        <button type="button" className="btn-ghost text-sm" disabled={waiting || closed} onClick={() => judge(c, "rejected")}>
                          <X size={16} aria-hidden="true" />
                          불일치
                        </button>
                      </>
                    ) : (
                      <>
                        <span className={cn("inline-flex items-center gap-1 text-sm font-bold", v === "confirmed" ? "text-ok" : "text-muted")}>
                          {v === "confirmed" ? <CircleCheck size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
                          {v === "confirmed" ? "일치 확인" : "불일치 처리"}
                        </span>
                        <button type="button" className="btn-ghost text-sm" disabled={waiting || closed} onClick={() => judge(c, "pending")}>
                          <Undo2 size={15} aria-hidden="true" />
                          되돌리기
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        {/* 3. 경로 */}
        <Card className="xl:col-span-3" title="3. 이동경로와 예상 위치" hint="숫자 = 일치 확인된 목격 순서 · ? = 검토 대기 후보 · 점선 원 = 다음 탐색 권고 구역">
          <DistrictMap
            title="확인된 목격 지점과 예상 위치 개략도"
            markers={candidates
              .filter((c) => verdictOf(c.id) !== "rejected")
              .map((c) => {
                const order = confirmed.findIndex((x) => x.id === c.id);
                return {
                  id: c.id,
                  x: c.x,
                  y: c.y,
                  text: order >= 0 ? String(order + 1) : "?",
                  title: `${c.place} ${c.time}${order >= 0 ? "" : " (검토 대기)"}`,
                  kind: order >= 0 ? ("confirmed" as const) : ("pending" as const),
                };
              })}
            zone={last ? { x: Math.min(580, last.x + 40), y: Math.max(70, last.y - 16), label: "예상 위치" } : null}
          />
          {confirmed.length === 0 ? (
            <EmptyState>일치 확인된 후보가 생기면 시간순 이동경로와 예상 위치가 표시됩니다.</EmptyState>
          ) : (
            <>
              <ol className="flex flex-col gap-2">
                {confirmed.map((c, i) => (
                  <li key={c.id} className="flex items-center gap-3 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-missing-soft text-xs font-extrabold text-missing">{i + 1}</span>
                    <span className="tabular-nums text-muted">{c.time}</span>
                    <span className="font-semibold">{c.place}</span>
                  </li>
                ))}
              </ol>
              {last && (
                <p className="rounded-xl border border-missing/30 bg-missing-soft p-3.5 text-sm">
                  <span className="font-extrabold text-missing">다음 탐색 권고</span> {last.nextArea} (최종 확인 {last.time} 기준)
                </p>
              )}
            </>
          )}
        </Card>

        <div className="flex flex-col gap-4 sm:gap-5 xl:col-span-2">
          {/* 4. 통보 */}
          <Card title="4. 관계기관 통보" hint={`일치 확인 ${confirmed.length}건 · 확인된 목격 지점과 예상 위치를 전달합니다`}>
            {!notifiedAt ? (
              <button
                type="button"
                className="btn-primary text-base"
                disabled={confirmed.length === 0 || busy === "notify"}
                onClick={() =>
                  record("notify", "missing.notify", DEMO_CASE_ID, `확인 지점 ${confirmed.length}건 전달`, (entry) => setNotifiedAt(entry.at))
                }
              >
                <Send size={17} aria-hidden="true" />
                경찰·보호자에게 통보
              </button>
            ) : (
              <>
                <div className="flex items-center gap-2 rounded-xl border border-ok/40 bg-ok-soft p-3.5 text-sm font-bold text-ok">
                  <CircleCheck size={17} aria-hidden="true" />
                  통보 기록 완료 · {formatTimeOfIso(notifiedAt)}
                </div>
                <p className="text-sm text-muted">대상: 관할 경찰서 담당 부서 · 보호자 등록 연락처 · 구청 당직실</p>
                <button
                  type="button"
                  className="btn-ghost text-sm"
                  disabled={closed || busy === "close"}
                  onClick={() => record("close", "missing.close", DEMO_CASE_ID, "발견·인계 후 종결", () => setClosed(true))}
                >
                  <Lock size={15} aria-hidden="true" />
                  {closed ? "종결 처리됨 · 탐색 데이터 파기 예약" : "발견·인계 후 종결 처리"}
                </button>
              </>
            )}
            <p className="text-xs text-muted">실제 통보 발송(경찰 연계·문자)은 2단계에서 구현합니다. 현재는 조치 사실만 접근 기록에 남깁니다.</p>
          </Card>

          {/* 기록 */}
          <Card
            title="이 화면의 접근 기록"
            hint={`${log.length}건 · 수정·삭제 불가`}
            action={
              <Link href="/audit" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                <ScrollText size={15} aria-hidden="true" />
                전체 기록
              </Link>
            }
          >
            {log.length === 0 ? (
              <p className="text-sm text-muted">탐색·확인·통보를 수행하면 순서대로 기록됩니다.</p>
            ) : (
              <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
                {log.map((e) => (
                  <li key={e.seq} className="flex gap-2.5 rounded-xl bg-surface-2 px-3 py-2 text-sm">
                    <span className="shrink-0 tabular-nums text-muted">{formatTimeOfIso(e.at)}</span>
                    <span className="min-w-0">
                      <span className="font-semibold">{AUDIT_ACTION_LABEL[e.action]}</span>
                      <span className="block truncate text-xs text-muted">
                        {e.target} · {e.detail}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
      <PublicValueBand system="missing" />
    </div>
  );
}
