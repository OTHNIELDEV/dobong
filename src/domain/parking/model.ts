import type {
  DayType,
  Dong,
  DongGap,
  LotState,
  LotStatus,
  LotType,
  NeedRank,
  ParkingLot,
  ShareCandidate,
} from "./types";

/**
 * 시연용 주차 수요 모델.
 * 실제 서비스에서는 입출차 로그로 학습한 시계열 모델의 추론 결과로 `occupancyRate` 를 대체한다.
 */

const gaussian = (h: number, center: number, width: number) =>
  Math.exp(-((h - center) * (h - center)) / (2 * width * width));
const clamp = (v: number) => Math.min(1, Math.max(0.03, v));
/** 심야에 1, 한낮에 0 에 가까운 값 */
const nightFactor = (h: number) => 1 - gaussian(h, 13, 4.2);

export const isNightHour = (h: number) => h >= 19 || h <= 7;

export function occupancyRate(type: LotType, hour: number, day: DayType): number {
  const weekday = day === "weekday";
  switch (type) {
    case "commute":
      return clamp(
        weekday
          ? 0.3 + 0.68 * Math.max(gaussian(hour, 9.5, 2), gaussian(hour, 14, 3), gaussian(hour, 18.5, 2.2))
          : 0.28 + 0.4 * gaussian(hour, 14, 4),
      );
    case "office":
      return clamp(weekday ? 0.12 + 0.74 * gaussian(hour, 13, 3.2) : 0.1 + 0.2 * gaussian(hour, 13, 3));
    case "resident":
      return clamp(weekday ? 0.5 + 0.47 * nightFactor(hour) : 0.62 + 0.34 * nightFactor(hour));
    case "leisure":
      return clamp(weekday ? 0.16 + 0.25 * gaussian(hour, 11, 3) : 0.18 + 0.82 * gaussian(hour, 10.5, 2.8));
    case "evening":
      return clamp(weekday ? 0.18 + 0.62 * gaussian(hour, 19.5, 2) : 0.22 + 0.7 * gaussian(hour, 15, 3.5));
  }
}

export function statusOf(occupancy: number): LotStatus {
  if (occupancy >= 0.95) return "만차 임박";
  if (occupancy >= 0.8) return "혼잡";
  return "여유";
}

export function computeLotState(lot: ParkingLot, hour: number, day: DayType): LotState {
  const occupancy = occupancyRate(lot.type, hour, day);
  const nextOccupancy = occupancyRate(lot.type, (hour + 1) % 24, day);
  const diff = Math.round(nextOccupancy * 100) - Math.round(occupancy * 100);
  return {
    lot,
    occupancy,
    nextOccupancy,
    free: lot.capacity - Math.round(lot.capacity * occupancy),
    status: statusOf(occupancy),
    trend: diff > 1 ? "증가" : diff < -1 ? "감소" : "유지",
  };
}

export function lotSeries(lot: ParkingLot, day: DayType): number[] {
  return Array.from({ length: 24 }, (_, h) => occupancyRate(lot.type, h, day));
}

/** 선택 시각부터 24시간 안에 처음 만차(95% 이상)에 이르는 시각. 없으면 null */
export function firstFullHour(series: number[], fromHour: number): number | null {
  for (let i = 0; i < 24; i++) {
    const h = (fromHour + i) % 24;
    if (series[h] >= 0.95) return h;
  }
  return null;
}

export function guidanceMessage(target: LotState, all: LotState[]): string {
  if (target.occupancy < 0.8) return `${target.lot.name} 이용 가능 (잔여 ${target.free}면).`;
  const alternative = all.filter((l) => l.lot.id !== target.lot.id).sort((a, b) => b.free - a.free)[0];
  const base = `${target.lot.name} ${target.status} (잔여 ${target.free}면).`;
  return alternative ? `${base} 인근 ${alternative.lot.name}(잔여 ${alternative.free}면)을 이용해 주세요.` : base;
}

function sharedSpacesFor(dong: string, hour: number, day: DayType, shares: ShareCandidate[], active: ReadonlySet<string>) {
  return shares.reduce((sum, s) => {
    const applies =
      active.has(s.id) && s.dong === dong && (!s.nightOnly || isNightHour(hour)) && (!s.weekdayOnly || day === "weekday");
    return sum + (applies ? s.addSpaces : 0);
  }, 0);
}

export function dongDemand(dong: Dong, hour: number, day: DayType): number {
  const profile = day === "weekday" ? 0.58 + 0.42 * nightFactor(hour) : 0.72 + 0.28 * nightFactor(hour);
  return dong.peakDemand * profile;
}

export function computeDongGap(
  dong: Dong,
  hour: number,
  day: DayType,
  shares: ShareCandidate[],
  active: ReadonlySet<string>,
): DongGap {
  const sharedSpaces = sharedSpacesFor(dong.name, hour, day, shares, active);
  const gap = Math.round(dongDemand(dong, hour, day) - dong.supply - sharedSpaces);
  return { dong, gap, sharedSpaces, severity: gap >= 100 ? 2 : gap > 0 ? 1 : 0 };
}

export const totalShortage = (gaps: DongGap[]) => gaps.reduce((a, g) => a + Math.max(0, g.gap), 0);

/** 심야(02시) 최대 부족 기준 신규 주차장 필요지역 순위 */
export function rankNeeds(
  dongs: Dong[],
  day: DayType,
  shares: ShareCandidate[],
  active: ReadonlySet<string>,
  limit = 4,
): NeedRank[] {
  const none = new Set<string>();
  return dongs
    .map((d) => ({
      dong: d.name,
      shortage: computeDongGap(d, 2, day, shares, active).gap,
      base: computeDongGap(d, 2, day, shares, none).gap,
    }))
    .filter((n) => n.shortage > 0)
    .sort((a, b) => b.shortage - a.shortage)
    .slice(0, limit)
    .map((n, i) => ({
      rank: i + 1,
      dong: n.dong,
      shortage: n.shortage,
      advice:
        n.shortage >= 150
          ? "공영주차장 신설 검토 권고"
          : n.shortage < n.base
            ? "공유 확대로 추가 해소 가능"
            : "유휴공간 공유 우선 검토",
    }));
}
