"use client";

import { ArrowRight, Ban, Clock3, Eye, Info, Route, ShieldCheck, SquareParking } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { HourSlider, Meter, Segmented } from "@/components/ui/controls";
import { PublicValueBand } from "@/components/ui/PublicContext";
import { Badge, Card, toneText, type Tone } from "@/components/ui/primitives";
import { bestDeparture, dayTypeOf, departureOutlook, lotOutlook, roadOutlook } from "@/domain/citizen/brief";
import { DAY_LABEL, type DayType, type LotStatus, type ParkingLot } from "@/domain/parking/types";
import { CONGESTION_LABEL, type CongestionLevel, type RoadSegment } from "@/domain/traffic/types";
import { cn } from "@/lib/cn";
import { isMockData } from "@/lib/config";
import { formatHour, formatNumber } from "@/lib/format";
import { DEMO_HOUR, useNow } from "@/lib/use-now";

const LEVEL_TONE: Record<CongestionLevel, Tone> = { 0: "ok", 1: "warn", 2: "danger" };
const LOT_TONE: Record<LotStatus, Tone> = { 여유: "ok", 혼잡: "warn", "만차 임박": "danger" };
const occColor = (o: number) => (o >= 0.95 ? "var(--viz-danger)" : o >= 0.8 ? "var(--viz-warn)" : "var(--viz-ok)");
const DAY_OPTIONS = (Object.keys(DAY_LABEL) as DayType[]).map((d) => ({ value: d, label: DAY_LABEL[d] }));
const ROAD_FILTERS = [
  { value: "all", label: "전체 구간" },
  { value: "busy", label: "막히는 구간만" },
] as const;
type RoadFilter = (typeof ROAD_FILTERS)[number]["value"];

/** 혼잡도 표시: 색과 글자를 함께 쓴다 */
function LevelBadge({ level }: { level: CongestionLevel }) {
  return <Badge tone={LEVEL_TONE[level]}>{CONGESTION_LABEL[level]}</Badge>;
}

export function CitizenView({ segments, lots }: { segments: RoadSegment[]; lots: ParkingLot[] }) {
  const now = useNow();
  // 시연용 시각 지정. null 이면 현재 시각을 따른다.
  const [override, setOverride] = useState<{ hour: number; day: DayType } | null>(null);
  const [filter, setFilter] = useState<RoadFilter>("all");

  const hour = override?.hour ?? now?.getHours() ?? DEMO_HOUR;
  const day = override?.day ?? (now ? dayTypeOf(now) : "weekday");

  const roads = useMemo(() => roadOutlook(segments, hour, 3), [segments, hour]);
  const slots = useMemo(() => departureOutlook(segments, hour, 4), [segments, hour]);
  const parking = useMemo(() => lotOutlook(lots, hour, day), [lots, hour, day]);

  const best = bestDeparture(slots);
  const current = slots[0];
  const busyRoads = roads.filter((r) => r.level > 0);
  const shownRoads = filter === "busy" ? busyRoads : roads;
  const totalFree = parking.reduce((a, l) => a + l.free, 0);
  const openLots = parking.filter((l) => l.status === "여유").length;

  const headline =
    current.jamCount > 0
      ? `정체 ${current.jamCount}곳, 서행 ${current.slowCount}곳이 예상됩니다`
      : current.slowCount > 0
        ? `대체로 원활하고, 서행 ${current.slowCount}곳이 예상됩니다`
        : "모두 원활할 것으로 예상됩니다";
  const timeLabel = override ? `${DAY_LABEL[day]} ${formatHour(hour)} (시연용 지정 시각)` : now ? `오늘 ${formatHour(hour)} 기준` : "현재 시각 확인 중";

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="hero relative overflow-hidden rounded-[1.6rem] p-5 shadow-pop sm:p-7" aria-label="지금 도봉구 교통 요약">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <Clock3 size={14} aria-hidden="true" />
          {timeLabel}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
          도봉구 주요 도로는
          <br /> {headline}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-white/90">
          공영주차장 {parking.length}곳 중 {openLots}곳이 여유 있고, 모두 합쳐 {formatNumber(totalFree)}면이 비어 있을 것으로 예상됩니다.
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold">
          <Info size={14} aria-hidden="true" />
          예측값입니다 · 예측 정확도는 아직 검증 전입니다
        </p>
      </section>

      {isMockData && (
        <Card title="시연용: 시각 바꿔 보기" hint="실제 서비스에는 없는 조작입니다. 현재 시각 대신 다른 시각의 예보를 확인합니다.">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-8">
            <div className="lg:flex-[2]">
              <HourSlider label="안내 시각" hour={hour} onChange={(h) => setOverride({ hour: h, day })} />
            </div>
            <div className="flex flex-col gap-2 lg:flex-1">
              <span className="text-sm font-medium text-muted">요일</span>
              <Segmented label="요일" options={DAY_OPTIONS} value={day} onChange={(d) => setOverride({ hour, day: d })} />
            </div>
            <button type="button" className="btn-ghost min-h-11 text-sm" onClick={() => setOverride(null)} disabled={!override}>
              현재 시각으로
            </button>
          </div>
        </Card>
      )}

      <Card title="언제 출발하면 좋을까요" hint="앞으로 4시간 동안 도봉구 주요 도로의 평균 속도 예측">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {slots.map((s, i) => {
            const isBest = s.hour === best.hour;
            return (
              <li
                key={s.hour}
                className={cn("flex flex-col gap-1 rounded-xl border p-3", isBest ? "border-ok/50 bg-ok-soft" : "border-line bg-surface-2")}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-bold">{i === 0 ? "지금" : `${i}시간 뒤`}</span>
                  <span className="text-xs text-muted tabular-nums">{formatHour(s.hour)}</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className={cn("text-2xl font-extrabold tabular-nums", isBest && "text-ok")}>{s.avgSpeedKph.toFixed(1)}</span>
                  <span className="text-xs text-muted">km/h</span>
                </div>
                <div className="text-xs text-muted">
                  정체 {s.jamCount} · 서행 {s.slowCount}
                </div>
                {isBest && (
                  <Badge tone="ok" className="self-start">
                    가장 빠름
                  </Badge>
                )}
              </li>
            );
          })}
        </ol>
        <p className="text-sm">
          {best.hour === current.hour
            ? "지금 출발하는 것이 앞으로 4시간 중 가장 빠를 것으로 예상됩니다."
            : `${formatHour(best.hour)}에 출발하면 지금보다 평균 ${(best.avgSpeedKph - current.avgSpeedKph).toFixed(1)}km/h 빠를 것으로 예상됩니다.`}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-5">
        <Card
          className="xl:col-span-3"
          title="도로별 혼잡 예보"
          hint="막히는 구간이 위에 옵니다. 평일 반복 패턴 기준이며 사고·공사는 반영되지 않습니다."
          action={<Segmented label="구간 거르기" options={[...ROAD_FILTERS]} value={filter} onChange={setFilter} />}
        >
          {shownRoads.length === 0 ? (
            <p className="rounded-xl bg-ok-soft p-4 text-sm font-semibold text-ok">지금은 막히는 구간이 없습니다.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {shownRoads.map((r) => (
                <li key={r.segmentId} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-surface-2 p-3.5">
                  <div className="min-w-0 flex-1 basis-48">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{r.road}</span>
                      <LevelBadge level={r.level} />
                    </div>
                    <div className="text-sm text-muted">
                      {r.section} · 약 {r.speedKph}km/h
                    </div>
                  </div>
                  <ol aria-label={`${r.road} ${r.section} 이후 예보`} className="flex gap-1.5">
                    {r.forecast.map((f) => (
                      <li key={f.hour} className="flex min-w-14 flex-col items-center rounded-lg bg-surface px-2 py-1">
                        <span className="text-[11px] text-muted tabular-nums">{f.hour}시</span>
                        <span className={cn("text-xs font-bold", toneText(LEVEL_TONE[f.level]))}>{CONGESTION_LABEL[f.level]}</span>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="xl:col-span-2" title="공영주차장 빈자리" hint="잔여 면수와 1시간 뒤 예상">
          <ul className="flex flex-col gap-2">
            {parking.map((l) => (
              <li key={l.lotId} className="flex flex-col gap-2 rounded-xl bg-surface-2 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <SquareParking size={16} className="text-parking" aria-hidden="true" />
                  <span className="min-w-0 flex-1 font-bold">{l.name}</span>
                  <Badge tone={LOT_TONE[l.status]}>{l.status}</Badge>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-extrabold tabular-nums">{formatNumber(l.free)}</span>
                  <span className="text-xs text-muted">/ {formatNumber(l.capacity)}면 비어 있음</span>
                </div>
                <Meter ratio={l.occupancy} color={occColor(l.occupancy)} label={`${l.name} 점유율`} />
                <div className="text-xs text-muted">
                  1시간 뒤: <span className={cn("font-bold", toneText(LOT_TONE[l.nextStatus]))}>{l.nextStatus}</span> · 약 {formatNumber(l.nextFree)}면
                  {l.trend !== "유지" && ` (차량 ${l.trend})`}
                </div>
                {l.alternative && (
                  <p className="flex items-start gap-1.5 text-sm font-semibold">
                    <ArrowRight size={15} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    {l.alternative.name}에 {formatNumber(l.alternative.free)}면 여유가 있습니다.
                  </p>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <section id="principles" aria-label="정보 공개와 AI 운영 원칙" className="grid scroll-mt-24 grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-3">
        <Card title="공개하는 정보" as="div">
          <ul className="flex flex-col gap-2 text-sm">
            <PrincipleItem icon={Eye} tone="ok">주요 도로 구간별 혼잡도와 예상 속도</PrincipleItem>
            <PrincipleItem icon={Eye} tone="ok">공영주차장 잔여 면수와 1시간 뒤 예상</PrincipleItem>
            <PrincipleItem icon={Eye} tone="ok">이 화면에 쓰인 AI 운영 원칙</PrincipleItem>
          </ul>
        </Card>
        <Card title="공개하지 않는 정보" as="div">
          <ul className="flex flex-col gap-2 text-sm">
            <PrincipleItem icon={Ban} tone="danger">CCTV 영상과 카메라 위치</PrincipleItem>
            <PrincipleItem icon={Ban} tone="danger">개별 차량·사람의 위치와 이동 경로</PrincipleItem>
            <PrincipleItem icon={Ban} tone="danger">실종자 탐색 등 관제 업무 정보</PrincipleItem>
          </ul>
        </Card>
        <Card title="AI 운영 원칙" as="div">
          <ul className="flex flex-col gap-2 text-sm">
            <PrincipleItem icon={ShieldCheck} tone="primary">얼굴인식 등 생체정보를 쓰지 않습니다</PrincipleItem>
            <PrincipleItem icon={ShieldCheck} tone="primary">AI는 후보만 제시하고, 확정은 사람이 합니다</PrincipleItem>
            <PrincipleItem icon={ShieldCheck} tone="primary">개인정보에 닿는 모든 열람·조치를 기록합니다</PrincipleItem>
            <PrincipleItem icon={Route} tone="primary">예보는 참고용이며, 정확도는 아직 검증 전입니다</PrincipleItem>
          </ul>
        </Card>
      </section>

      <PublicValueBand system="citizen" href="#principles" />
    </div>
  );
}

function PrincipleItem({ icon: Icon, tone, children }: { icon: typeof Eye; tone: Tone; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Icon size={16} className={cn("mt-0.5 shrink-0", toneText(tone))} aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}
