"use client";

import { ArrowRight, Car, Cctv, CircleCheck, Database, Gauge, ScanSearch, Server, BellRing, SquareParking, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { CongestionLegend, DistrictMap } from "@/components/map/DistrictMap";
import { PublicValueBand } from "@/components/ui/PublicContext";
import { Badge, Card, EmptyState, KpiCard, type Tone } from "@/components/ui/primitives";
import { OPS_EVENTS, type EventModule, type EventSeverity } from "@/data/mock/events";
import { computeLotState } from "@/domain/parking/model";
import type { ParkingLot } from "@/domain/parking/types";
import { computeNetwork } from "@/domain/traffic/model";
import { CONGESTION_LABEL, type RoadSegment } from "@/domain/traffic/types";
import { cn } from "@/lib/cn";
import { DEMO_HOUR, useNow } from "@/lib/use-now";

const MODULE: Record<EventModule, { label: string; tone: Tone; href: string }> = {
  traffic: { label: "교통", tone: "traffic", href: "/traffic" },
  parking: { label: "주차", tone: "parking", href: "/parking" },
  missing: { label: "실종", tone: "missing", href: "/missing" },
};

const SEVERITY_TONE: Record<EventSeverity, Tone> = { 긴급: "danger", 높음: "danger", 주의: "warn", 정보: "neutral", 종결: "ok" };

type Filter = "all" | EventModule;
type Layer = "traffic" | "parking" | "cctv";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "traffic", label: "교통" },
  { value: "parking", label: "주차" },
  { value: "missing", label: "실종" },
];

const LAYERS: { value: Layer; label: string }[] = [
  { value: "traffic", label: "교통" },
  { value: "parking", label: "주차" },
  { value: "cctv", label: "CCTV" },
];

const PIPELINE = [
  { stage: "수집", name: "CCTV 영상 스트림", status: "시범구간 채널 연동 중", icon: Cctv },
  { stage: "수집", name: "교통정보 공개 API", status: "정상 수신", icon: Database },
  { stage: "수집", name: "주차장 입출차 로그", status: "정상 수신", icon: Database },
  { stage: "분석", name: "AI 추론 서버 (내부망)", status: "정상 · 영상 외부 반출 없음", icon: Server },
  { stage: "전파", name: "담당자 알림", status: "정상", icon: BellRing },
];

export function DashboardView({ segments, lots }: { segments: RoadSegment[]; lots: ParkingLot[] }) {
  const now = useNow();
  const hour = now?.getHours() ?? DEMO_HOUR;
  const [filter, setFilter] = useState<Filter>("all");
  const [acked, setAcked] = useState<ReadonlySet<string>>(new Set());
  const [layers, setLayers] = useState<ReadonlySet<Layer>>(new Set<Layer>(["traffic", "parking", "cctv"]));

  const network = useMemo(() => computeNetwork(segments, hour, "normal"), [segments, hour]);
  const lotStates = useMemo(() => lots.map((l) => computeLotState(l, hour, "weekday")), [lots, hour]);

  const totalCap = lots.reduce((a, l) => a + l.capacity, 0);
  const totalFree = lotStates.reduce((a, l) => a + l.free, 0);
  const nearFull = lotStates.filter((l) => l.occupancy >= 0.95).length;
  const openCases = OPS_EVENTS.filter((e) => e.module === "missing" && e.severity !== "종결").length;

  const isDone = (id: string, severity: EventSeverity) => severity === "종결" || acked.has(id);
  const events = OPS_EVENTS.filter((e) => filter === "all" || e.module === filter);
  const openCount = OPS_EVENTS.filter((e) => !isDone(e.id, e.severity)).length;

  const toggleLayer = (layer: Layer) =>
    setLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer);
      else next.add(layer);
      return next;
    });

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* 요약 배너 */}
      <section className="hero relative overflow-hidden rounded-[1.6rem] p-5 shadow-pop sm:p-7" aria-label="현재 상황 요약">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
          <div className="min-w-0 flex-1 basis-80">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-white" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              실시간 관제 중 · {hour}시 기준
            </div>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              정체 {network.jamCount}곳 · 서행 {network.slowCount}곳,
              <br className="hidden sm:block" /> 확인이 필요한 이벤트 {openCount}건
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/90">
              가장 지체가 큰 구간은 {network.worst.segment.road} {network.worst.segment.section}(+{network.worst.delayMin.toFixed(1)}분)입니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/missing" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[var(--hero-from)] shadow-card transition hover:bg-white/90">
              <ScanSearch size={17} aria-hidden="true" />
              실종 탐색 열기
            </Link>
            <Link href="/traffic" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/50 bg-white/10 px-4 text-sm font-bold text-white transition hover:bg-white/20">
              교통 예측 보기
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 핵심 지표 */}
      <section aria-label="핵심 지표" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={Gauge} tone="traffic" label="구 평균 통행속도" value={network.avgSpeedKph.toFixed(1)} unit="km/h" note={`주요 도로 ${segments.length}개 구간 기준`} />
        <KpiCard icon={TriangleAlert} tone={network.jamCount ? "danger" : "ok"} label="정체 구간" value={String(network.jamCount)} unit="곳" note={`서행 ${network.slowCount}곳`} />
        <KpiCard icon={SquareParking} tone="parking" label="공영주차장 평균 점유율" value={String(Math.round((1 - totalFree / totalCap) * 100))} unit="%" note={`만차 임박 ${nearFull}곳 · 잔여 ${totalFree}면`} />
        <KpiCard icon={ScanSearch} tone="missing" label="실종 탐색 진행" value={String(openCases)} unit="건" note="후보 검토 대기" />
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        {/* 지도 */}
        <Card
          className="xl:col-span-3"
          title="도봉구 상황 지도"
          hint="노선 관계만 표현한 개략도입니다"
          action={
            <div role="group" aria-label="지도 표시 항목" className="flex gap-1.5">
              {LAYERS.map((l) => {
                const on = layers.has(l.value);
                return (
                  <button
                    key={l.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleLayer(l.value)}
                    className={cn(
                      "min-h-10 rounded-full border px-3.5 text-xs font-bold transition",
                      on ? "border-transparent bg-primary-soft text-primary" : "border-line text-muted hover:text-fg",
                    )}
                  >
                    {l.label}
                  </button>
                );
              })}
            </div>
          }
        >
          <DistrictMap
            title="도봉구 교통·주차·CCTV 현황 개략도"
            segments={
              layers.has("traffic")
                ? network.states.map((s) => ({ id: s.segment.id, level: s.level, label: `${s.segment.road} ${s.segment.section} · ${CONGESTION_LABEL[s.level]}` }))
                : undefined
            }
            parking={layers.has("parking") ? lotStates.map((l) => ({ id: l.lot.id, name: l.lot.name, occupancy: l.occupancy })) : undefined}
            showCctv={layers.has("cctv")}
            alert={openCases > 0 ? { x: 322, y: 318, label: "실종 탐색 중" } : null}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <CongestionLegend />
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-viz-primary" />
              분석 연동 CCTV
            </span>
          </div>
        </Card>

        {/* 이벤트 */}
        <Card className="xl:col-span-2" title="실시간 이벤트" hint={`미확인 ${openCount}건`}>
          <div role="group" aria-label="이벤트 유형" className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-xs font-bold transition",
                  filter === f.value ? "border-transparent bg-fg text-bg" : "border-line text-muted hover:text-fg",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          {events.length === 0 && <EmptyState>해당 유형의 이벤트가 없습니다.</EmptyState>}
          <ul className="flex flex-col gap-2.5 xl:max-h-[31rem] xl:overflow-y-auto xl:pr-1">
            {events.map((e) => {
              const done = isDone(e.id, e.severity);
              const m = MODULE[e.module];
              return (
                <li key={e.id} className={cn("rounded-2xl border border-line bg-surface p-3.5 transition", done && "opacity-60")}>
                  <div className="flex items-center gap-2">
                    <Badge tone={m.tone}>{m.label}</Badge>
                    <Badge tone={SEVERITY_TONE[e.severity]}>{e.severity}</Badge>
                    <span className="ml-auto text-xs tabular-nums text-muted">{e.time}</span>
                  </div>
                  <div className="mt-2 text-sm font-bold">{e.title}</div>
                  <p className="mt-0.5 text-sm text-muted">{e.description}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Link href={m.href} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                      상세 화면
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    {done ? (
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-ok">
                        <CircleCheck size={14} aria-hidden="true" />
                        확인 완료
                      </span>
                    ) : (
                      <button type="button" className="btn-primary ml-auto !min-h-10 text-sm" onClick={() => setAcked((prev) => new Set(prev).add(e.id))}>
                        확인 처리
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* 모듈 바로가기 */}
      <section aria-label="분석 모듈" className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
        {[
          { href: "/traffic", icon: Car, tone: "traffic" as Tone, title: "교통 분석·예측", body: "시간대별 정체 구간, 사고·공사·행사 시나리오 예측, 신호·우회 개선안", stat: `정체 ${network.jamCount}곳 · 서행 ${network.slowCount}곳` },
          { href: "/parking", icon: SquareParking, tone: "parking" as Tone, title: "주차 수요 예측", body: "공영주차장 점유 예측, 동별 야간 부족 면수, 유휴공간 개방 시뮬레이션", stat: `만차 임박 ${nearFull}곳` },
          { href: "/missing", icon: ScanSearch, tone: "missing" as Tone, title: "실종자 탐색", body: "인상착의 기반 유사 인물 탐색, 이동경로 추정, 경찰·보호자 통보", stat: `진행 중 ${openCases}건` },
        ].map((mod) => (
          <Link key={mod.href} href={mod.href} className="card group flex flex-col gap-2 p-5 transition hover:-translate-y-0.5 hover:shadow-pop">
            <div className="flex items-center gap-3">
              <Badge tone={mod.tone} className="!h-10 !w-10 justify-center !rounded-xl !p-0">
                <mod.icon size={19} aria-hidden="true" />
              </Badge>
              <span className="text-base font-extrabold tracking-tight">{mod.title}</span>
              <ArrowRight size={18} aria-hidden="true" className="ml-auto text-muted transition group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <p className="text-sm text-muted">{mod.body}</p>
            <div className="mt-auto pt-1 text-sm font-bold">{mod.stat}</div>
          </Link>
        ))}
      </section>

      {/* 파이프라인 */}
      <Card title="데이터 파이프라인 상태" hint="수집 → 분석 → 전파">
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {PIPELINE.map((p) => (
            <li key={p.name} className="rounded-xl bg-surface-2 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                <p.icon size={14} aria-hidden="true" />
                {p.stage}
              </div>
              <div className="mt-1 text-sm font-bold">{p.name}</div>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-ok">
                <CircleCheck size={13} aria-hidden="true" />
                {p.status}
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <PublicValueBand system="platform" />
    </div>
  );
}
