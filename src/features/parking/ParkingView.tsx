"use client";

import { Building2, CircleCheck, CircleParking, Megaphone, SquareParking, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";

import { HourBars, HourSlider, Meter, Segmented } from "@/components/ui/controls";
import { DataSourcingList, PublicValueBand } from "@/components/ui/PublicContext";
import { Badge, Card, EmptyState, KpiCard, Stat, type Tone } from "@/components/ui/primitives";
import {
  computeDongGap,
  computeLotState,
  firstFullHour,
  guidanceMessage,
  lotSeries,
  rankNeeds,
  totalShortage,
} from "@/domain/parking/model";
import { DAY_LABEL, type DayType, type Dong, type LotStatus, type ParkingLot, type ShareCandidate } from "@/domain/parking/types";
import { cn } from "@/lib/cn";
import { formatHour, formatNumber } from "@/lib/format";

const STATUS_TONE: Record<LotStatus, Tone> = { 여유: "ok", 혼잡: "warn", "만차 임박": "danger" };
const occColor = (o: number) => (o >= 0.95 ? "var(--viz-danger)" : o >= 0.8 ? "var(--viz-warn)" : "var(--viz-ok)");
const GAP_TONE: Tone[] = ["ok", "warn", "danger"];
const DAY_OPTIONS = (Object.keys(DAY_LABEL) as DayType[]).map((d) => ({ value: d, label: DAY_LABEL[d] }));
const NO_SHARES: ReadonlySet<string> = new Set();

export function ParkingView({ lots, dongs, shares }: { lots: ParkingLot[]; dongs: Dong[]; shares: ShareCandidate[] }) {
  const [hour, setHour] = useState(20);
  const [day, setDay] = useState<DayType>("weekday");
  const [selectedId, setSelectedId] = useState(lots[0]?.id ?? "");
  const [active, setActive] = useState<ReadonlySet<string>>(NO_SHARES);
  const [sent, setSent] = useState<ReadonlySet<string>>(new Set());

  const lotStates = useMemo(() => lots.map((l) => computeLotState(l, hour, day)), [lots, hour, day]);
  const selected = lotStates.find((l) => l.lot.id === selectedId) ?? lotStates[0];
  const series = useMemo(() => lotSeries(selected.lot, day), [selected.lot, day]);
  const gaps = useMemo(() => dongs.map((d) => computeDongGap(d, hour, day, shares, active)), [dongs, hour, day, shares, active]);
  const baseShortage = useMemo(() => totalShortage(dongs.map((d) => computeDongGap(d, hour, day, shares, NO_SHARES))), [dongs, hour, day, shares]);
  const needs = useMemo(() => rankNeeds(dongs, day, shares, active), [dongs, day, shares, active]);

  const shortage = totalShortage(gaps);
  const shareEffect = baseShortage - shortage;
  const totalCap = lots.reduce((a, l) => a + l.capacity, 0);
  const totalFree = lotStates.reduce((a, l) => a + l.free, 0);
  const shortDongs = gaps.filter((g) => g.gap > 0).length;

  const peakHour = series.indexOf(Math.max(...series));
  const fullAt = firstFullHour(series, hour);
  const message = guidanceMessage(selected, lotStates);
  const sentKey = `${selected.lot.id}-${hour}-${day}`;

  const toggleShare = (id: string) =>
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <Card className="lg:flex-row lg:items-center lg:gap-8">
        <div className="lg:flex-[2]">
          <HourSlider hour={hour} onChange={setHour} />
        </div>
        <div className="flex flex-col gap-2 lg:flex-1">
          <span className="text-sm font-medium text-muted">요일</span>
          <Segmented label="요일" options={DAY_OPTIONS} value={day} onChange={setDay} />
        </div>
      </Card>

      <section aria-label="핵심 지표" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard icon={SquareParking} tone="parking" label="공영주차장 평균 점유율" value={String(Math.round((1 - totalFree / totalCap) * 100))} unit="%" note={`${lots.length}곳 · 총 ${formatNumber(totalCap)}면`} />
        <KpiCard icon={CircleParking} tone="ok" label="공영주차장 잔여" value={formatNumber(totalFree)} unit="면" note={`만차 임박 ${lotStates.filter((l) => l.occupancy >= 0.95).length}곳`} />
        <KpiCard icon={Building2} tone={shortDongs ? "danger" : "ok"} label="주차 부족 동" value={String(shortDongs)} unit="곳" note={`${dongs.length}개 동 중`} />
        <KpiCard icon={TriangleAlert} tone="danger" label="거주자 주차 총 부족" value={formatNumber(shortage)} unit="면" note={shareEffect > 0 ? `공유 개방 효과 -${shareEffect}면` : "공유 개방 미적용"} />
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3" title="공영주차장 점유 현황" hint="현재 점유율과 1시간 뒤 예측 · 주차장명과 면수는 예시">
          <ul className="flex flex-col gap-2">
            {lotStates.map((l) => {
              const isActive = l.lot.id === selected.lot.id;
              return (
                <li key={l.lot.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedId(l.lot.id)}
                    className={cn(
                      "flex w-full flex-col gap-2 rounded-2xl border p-3.5 text-left transition",
                      isActive ? "border-parking bg-parking-soft" : "border-line bg-surface hover:bg-surface-2",
                    )}
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold">{l.lot.name}</span>
                      <span className="text-xs text-muted">{l.lot.capacity}면</span>
                      <Badge tone={STATUS_TONE[l.status]} className="ml-auto">
                        {l.status}
                      </Badge>
                    </span>
                    <Meter ratio={l.occupancy} color={occColor(l.occupancy)} label={`${l.lot.name} 점유율`} />
                    <span className="flex flex-wrap gap-x-4 gap-y-0.5 text-sm tabular-nums text-muted">
                      <span>점유 {Math.round(l.occupancy * 100)}%</span>
                      <span>잔여 {l.free}면</span>
                      <span>
                        1시간 뒤 {Math.round(l.nextOccupancy * 100)}% ({l.trend})
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="xl:col-span-2" as="div">
          <div>
            <div className="text-xs font-semibold text-muted">선택 주차장</div>
            <h2 className="text-lg font-extrabold tracking-tight">{selected.lot.name}</h2>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="잔여" value={String(selected.free)} unit="면" tone={STATUS_TONE[selected.status]} />
            <Stat label="최대 혼잡" value={`${peakHour}시`} />
            <Stat label="만차 예상" value={fullAt === null ? "없음" : fullAt === hour ? "현재" : `${fullAt}시`} />
          </div>
          <HourBars
            caption="24시간 점유율 예측 · 막대를 누르면 해당 시각으로 이동"
            hour={hour}
            onSelect={setHour}
            bars={series.map((o) => ({ ratio: o, color: occColor(o), label: `점유율 ${Math.round(o * 100)}퍼센트` }))}
          />
          <div className="rounded-2xl border border-line bg-surface p-3.5">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Megaphone size={15} aria-hidden="true" />
              실시간 안내 문안 (자동 생성)
            </h3>
            <p className="mt-1.5 text-sm">{message}</p>
            <div className="mt-2.5">
              {sent.has(sentKey) ? (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-ok">
                  <CircleCheck size={15} aria-hidden="true" />
                  송출 대상으로 표시됨
                </span>
              ) : (
                <button type="button" className="btn-primary text-sm" onClick={() => setSent((prev) => new Set(prev).add(sentKey))}>
                  전광판·앱 송출 대상으로 표시
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-muted">전광판·앱 연동은 2단계에서 구현합니다 (현재는 표시만 됩니다).</p>
          </div>
        </Card>
      </div>

      <Card title="동별 거주자 주차 수급" hint={`${formatHour(hour)} 기준 · 수요에서 공급(거주자우선 + 공유 면수)을 뺀 값`}>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7">
          {gaps.map((g) => (
            <li key={g.dong.name} className={cn("rounded-xl border border-line p-3", g.severity === 0 ? "bg-ok-soft" : g.severity === 1 ? "bg-warn-soft" : "bg-danger-soft")}>
              <div className="text-sm font-semibold">{g.dong.name}</div>
              <div className={cn("text-lg font-extrabold tabular-nums", g.severity === 0 ? "text-ok" : g.severity === 1 ? "text-warn" : "text-danger")}>
                {g.gap > 0 ? `부족 ${g.gap}면` : `여유 ${-g.gap}면`}
              </div>
              <div className="text-xs text-muted">{g.sharedSpaces ? `공유 +${g.sharedSpaces}면 반영` : `공급 ${formatNumber(g.dong.supply)}면`}</div>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3" title="유휴 주차공간 개방 시뮬레이션" hint="후보를 켜면 위 동별 수급과 지표가 다시 계산됩니다. 시설과 면수는 협의 전 가정값입니다.">
          <ul className="flex flex-col gap-2">
            {shares.map((s) => {
              const on = active.has(s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggleShare(s.id)}
                    className={cn(
                      "flex min-h-14 w-full flex-wrap items-center gap-3 rounded-2xl border p-3.5 text-left transition",
                      on ? "border-parking bg-parking-soft" : "border-line bg-surface hover:bg-surface-2",
                    )}
                  >
                    <span className="min-w-0 flex-1 basis-52">
                      <span className="block text-sm font-bold">{s.name}</span>
                      <span className="block text-xs text-muted">
                        {s.dong} · {s.when}
                      </span>
                    </span>
                    <span className="text-sm font-extrabold tabular-nums text-parking">+{s.addSpaces}면</span>
                    <span aria-hidden="true" className={cn("relative h-7 w-12 rounded-full transition", on ? "bg-viz-warn" : "bg-line-strong")}>
                      <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left]", on ? "left-6" : "left-1")} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="xl:col-span-2" title="신규 주차장 설치 필요지역" hint={`심야 최대 부족 면수 기준 · ${DAY_LABEL[day]} · 개방 시뮬레이션 반영`}>
          {needs.length === 0 && <EmptyState>현재 조건에서는 부족 지역이 없습니다.</EmptyState>}
          <ol className="flex flex-col gap-2">
            {needs.map((n) => (
              <li key={n.dong} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-parking-soft text-sm font-extrabold text-parking">{n.rank}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{n.dong}</span>
                  <span className="block text-xs text-muted">{n.advice}</span>
                </span>
                <Badge tone={GAP_TONE[n.shortage >= 100 ? 2 : 1]}>-{n.shortage}면</Badge>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card title="데이터 수집 방식" hint="공영주차장과 수급 분석은 추가 장비 없이 가능하고, 노상 주차의 실시간 파악만 센서가 필요합니다">
        <DataSourcingList system="parking" />
      </Card>
      <PublicValueBand system="parking" />
    </div>
  );
}
