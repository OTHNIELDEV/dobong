"use client";

import { CircleCheck, FileDown, Gauge, Route, Target, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";

import { CongestionLegend, DistrictMap } from "@/components/map/DistrictMap";
import { HourBars, HourSlider, Meter, Segmented } from "@/components/ui/controls";
import { DataSourcingList, PublicValueBand } from "@/components/ui/PublicContext";
import { Badge, Card, EmptyState, KpiCard, Stat, type Tone } from "@/components/ui/primitives";
import { buildRecommendations, computeNetwork, hourlySeries, vehicleMix } from "@/domain/traffic/model";
import { CONGESTION_LABEL, SCENARIOS, type CongestionLevel, type RoadSegment, type ScenarioId } from "@/domain/traffic/types";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { DEMO_HOUR, useNow } from "@/lib/use-now";

const LEVEL_TONE: Record<CongestionLevel, Tone> = { 0: "ok", 1: "warn", 2: "danger" };
const LEVEL_COLOR: Record<CongestionLevel, string> = { 0: "var(--viz-ok)", 1: "var(--viz-warn)", 2: "var(--viz-danger)" };

const SCENARIO_OPTIONS = (Object.keys(SCENARIOS) as ScenarioId[]).map((id) => ({ value: id, label: SCENARIOS[id].label }));

export function TrafficView({ segments }: { segments: RoadSegment[] }) {
  const now = useNow();
  const currentHour = now?.getHours() ?? DEMO_HOUR;

  const [hour, setHour] = useState(18);
  const [scenario, setScenario] = useState<ScenarioId>("normal");
  const [selectedId, setSelectedId] = useState("d2");
  const [exported, setExported] = useState<ReadonlySet<string>>(new Set());

  const network = useMemo(() => computeNetwork(segments, hour, scenario), [segments, hour, scenario]);
  const selected = network.states.find((s) => s.segment.id === selectedId) ?? network.states[0];
  const series = useMemo(() => hourlySeries(selected.segment, scenario), [selected.segment, scenario]);
  const recommendations = useMemo(() => buildRecommendations(network), [network]);
  const rows = useMemo(() => [...network.states].sort((a, b) => b.delayMin - a.delayMin), [network]);
  const mix = vehicleMix(selected);

  const diff = hour - currentHour;
  const modeBadge =
    diff > 0 ? <Badge tone="warn">예측 · {diff}시간 뒤</Badge> : diff === 0 ? <Badge tone="ok">현재</Badge> : <Badge tone="neutral">이력</Badge>;

  const changeScenario = (next: ScenarioId) => {
    setScenario(next);
    setExported(new Set());
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* 분석 조건 */}
      <Card className="lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:flex-[2]">
          <HourSlider hour={hour} onChange={setHour} badge={modeBadge} />
        </div>
        <div className="flex flex-col gap-2 lg:flex-[3]">
          <span className="text-sm font-medium text-muted">상황 시나리오</span>
          <Segmented label="상황 시나리오" options={SCENARIO_OPTIONS} value={scenario} onChange={changeScenario} />
          <p className="text-sm text-muted">{SCENARIOS[scenario].note}</p>
        </div>
      </Card>

      <section aria-label="핵심 지표" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={Gauge} tone="traffic" label="구 평균 통행속도" value={network.avgSpeedKph.toFixed(1)} unit="km/h" note="구간 길이 가중 평균" />
        <KpiCard icon={TriangleAlert} tone={network.jamCount ? "danger" : "ok"} label="정체 구간" value={String(network.jamCount)} unit="곳" note={`서행 ${network.slowCount}곳`} />
        <KpiCard icon={Route} tone="warn" label="최대 지체 구간" value={`+${network.worst.delayMin.toFixed(1)}`} unit="분" note={`${network.worst.segment.road} ${network.worst.segment.section}`} />
        <KpiCard icon={Target} tone="neutral" label="예측 정확도" value="검증 전" note="시범운영에서 실측 대비 오차율로 검증 예정" />
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3" title="혼잡도 지도" hint="구간을 누르면 상세가 열립니다 · 혼잡할수록 선이 굵습니다">
          <DistrictMap
            title="도로 구간별 혼잡도 개략도"
            selectedId={selected.segment.id}
            onSelect={setSelectedId}
            segments={network.states.map((s) => ({
              id: s.segment.id,
              level: s.level,
              label: `${s.segment.road} ${s.segment.section}, ${CONGESTION_LABEL[s.level]}, 시속 ${s.speedKph.toFixed(0)}킬로미터`,
            }))}
          />
          <CongestionLegend />
        </Card>

        <Card className="xl:col-span-2" as="div">
          <div>
            <div className="text-xs font-semibold text-muted">선택 구간</div>
            <h2 className="text-lg font-extrabold tracking-tight">
              {selected.segment.road} <span className="text-sm font-medium text-muted">{selected.segment.section}</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="통행속도" value={selected.speedKph.toFixed(0)} unit="km/h" tone={LEVEL_TONE[selected.level]} />
            <Stat label="상태" value={CONGESTION_LABEL[selected.level]} tone={LEVEL_TONE[selected.level]} />
            <Stat label="교통량" value={formatNumber(selected.volume)} unit="대/시" />
            <Stat label="추가 지체" value={selected.delayMin.toFixed(1)} unit="분" />
          </div>

          <HourBars
            caption={`24시간 통행속도 · 막대를 누르면 해당 시각으로 이동 · ${currentHour}시 이후는 예측`}
            hour={hour}
            onSelect={setHour}
            bars={series.map((s, h) => ({
              ratio: s.speedKph / selected.segment.freeFlowKph,
              color: LEVEL_COLOR[s.level],
              label: `시속 ${s.speedKph.toFixed(0)}킬로미터, ${CONGESTION_LABEL[s.level]}`,
              forecast: h > currentHour,
            }))}
          />

          <div>
            <h3 className="mb-2 text-sm font-bold">차종별 교통량 (영상 분석)</h3>
            <ul className="flex flex-col gap-2">
              {mix.map((m) => (
                <li key={m.label} className="grid grid-cols-[3rem_1fr_5.5rem] items-center gap-2 text-sm">
                  <span className="text-muted">{m.label}</span>
                  <Meter ratio={m.share} color="var(--viz-primary)" label={`${m.label} 비율`} />
                  <span className="text-right tabular-nums">{formatNumber(m.volume)}대/시</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3" title="구간 목록" hint="추가 지체가 큰 순">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-separate border-spacing-y-1 text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th scope="col" className="px-3 font-medium">구간</th>
                  <th scope="col" className="px-3 font-medium">속도</th>
                  <th scope="col" className="px-3 font-medium">상태</th>
                  <th scope="col" className="px-3 text-right font-medium">추가 지체</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const active = s.segment.id === selected.segment.id;
                  return (
                    <tr key={s.segment.id} className={cn("transition", active ? "bg-primary-soft" : "bg-surface-2/70 hover:bg-surface-2")}>
                      <td className="rounded-l-xl p-0">
                        <button type="button" aria-pressed={active} onClick={() => setSelectedId(s.segment.id)} className="flex min-h-11 w-full items-center gap-2 px-3 text-left">
                          <span className="font-bold">{s.segment.road}</span>
                          <span className="text-muted">{s.segment.section}</span>
                        </button>
                      </td>
                      <td className="px-3 tabular-nums">{s.speedKph.toFixed(0)} km/h</td>
                      <td className="px-3">
                        <Badge tone={LEVEL_TONE[s.level]}>{CONGESTION_LABEL[s.level]}</Badge>
                      </td>
                      <td className="rounded-r-xl px-3 text-right tabular-nums">+{s.delayMin.toFixed(1)}분</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="xl:col-span-2" title="AI 개선안" hint="신호 운영 변경은 서울시·경찰 협의 대상입니다. 효과 수치는 모델 추정값입니다.">
          {recommendations.length === 0 && <EmptyState>이 시각에는 개선이 필요한 구간이 없습니다.</EmptyState>}
          <ul className="flex flex-col gap-2.5">
            {recommendations.map((r) => {
              const done = exported.has(r.id);
              return (
                <li key={r.id} className="rounded-2xl border border-line bg-surface p-3.5">
                  <div className="flex items-center gap-2">
                    <Badge tone="traffic">{r.kind}</Badge>
                    <span className="text-sm font-bold">{r.title}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted">{r.body}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ok">{r.effect}</span>
                    {done ? (
                      <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-ok">
                        <CircleCheck size={14} aria-hidden="true" />
                        협의 자료로 표시됨
                      </span>
                    ) : (
                      <button type="button" className="btn-ghost ml-auto !min-h-10 text-sm" onClick={() => setExported((prev) => new Set(prev).add(r.id))}>
                        <FileDown size={15} aria-hidden="true" />
                        협의 자료로 표시
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted">협의 자료 문서 내보내기는 2단계에서 구현합니다 (현재는 표시만 됩니다).</p>
        </Card>
      </div>

      <Card title="데이터 수집 방식" hint="속도와 정체는 추가 CCTV 없이 가능하고, 교통량 계수만 핵심 지점을 선별 보강합니다">
        <DataSourcingList system="traffic" />
      </Card>
      <PublicValueBand system="traffic" />
    </div>
  );
}
