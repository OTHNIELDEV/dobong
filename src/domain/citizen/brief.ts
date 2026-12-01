import { computeLotState, statusOf } from "../parking/model";
import type { DayType, LotStatus, ParkingLot } from "../parking/types";
import { computeNetwork, computeSegmentState } from "../traffic/model";
import type { CongestionLevel, RoadSegment } from "../traffic/types";

/**
 * 구민 공개 화면용 요약.
 *
 * 관제용 계산 결과에서 구민에게 공개해도 되는 값만 골라 담는다. 반환 타입에는 CCTV 위치,
 * 교통량, 실종자 정보, 관제 이벤트가 들어갈 자리가 없다 — 공개 범위를 넓히려면 이 타입부터
 * 바꿔야 하므로 검토 없이 정보가 새어 나가지 않는다.
 *
 * 시나리오는 항상 평시(normal)다. 사고·공사 같은 돌발 상황은 실제 연계 후 관제요원이
 * 확인한 정보만 공개한다 (docs/ROADMAP.md 2단계).
 */

export interface RoadForecast {
  hour: number;
  level: CongestionLevel;
}

export interface RoadOutlook {
  segmentId: string;
  road: string;
  section: string;
  level: CongestionLevel;
  /** 정수로 반올림한 예상 통행속도 (km/h) */
  speedKph: number;
  /** 이후 몇 시간의 예상 혼잡도 */
  forecast: RoadForecast[];
}

export interface DepartureSlot {
  hour: number;
  /** 구간 길이 가중 평균 속도, 소수 첫째 자리 반올림 */
  avgSpeedKph: number;
  jamCount: number;
  slowCount: number;
}

export interface LotOutlook {
  lotId: string;
  name: string;
  capacity: number;
  free: number;
  occupancy: number;
  status: LotStatus;
  /** 1시간 뒤 예상 */
  nextFree: number;
  nextStatus: LotStatus;
  trend: "증가" | "감소" | "유지";
  /** 혼잡·만차 임박일 때 안내할 다른 주차장 (잔여가 가장 많은 곳) */
  alternative: { name: string; free: number } | null;
}

const wrapHour = (h: number) => ((h % 24) + 24) % 24;

/** 도로 구간별 현재와 이후 `hoursAhead` 시간의 혼잡도. 혼잡한 구간이 먼저 오도록 정렬한다. */
export function roadOutlook(segments: RoadSegment[], hour: number, hoursAhead = 3): RoadOutlook[] {
  return segments
    .map((segment) => {
      const now = computeSegmentState(segment, hour, "normal");
      const forecast = Array.from({ length: hoursAhead }, (_, i) => {
        const h = wrapHour(hour + i + 1);
        return { hour: h, level: computeSegmentState(segment, h, "normal").level };
      });
      const outlook: RoadOutlook = {
        segmentId: segment.id,
        road: segment.road,
        section: segment.section,
        level: now.level,
        speedKph: Math.round(now.speedKph),
        forecast,
      };
      // 정렬 기준(자유속도 대비 비율)은 공개 값에 넣지 않는다
      return { outlook, ratio: now.speedKph / segment.freeFlowKph };
    })
    .sort((a, b) => b.outlook.level - a.outlook.level || a.ratio - b.ratio)
    .map((r) => r.outlook);
}

/** 지금부터 `hours` 시간 동안 시각별 도로 상황 (출발 시각 비교용) */
export function departureOutlook(segments: RoadSegment[], fromHour: number, hours = 4): DepartureSlot[] {
  return Array.from({ length: hours }, (_, i) => {
    const h = wrapHour(fromHour + i);
    const net = computeNetwork(segments, h, "normal");
    return {
      hour: h,
      avgSpeedKph: Math.round(net.avgSpeedKph * 10) / 10,
      jamCount: net.jamCount,
      slowCount: net.slowCount,
    };
  });
}

/** 평균 속도가 가장 빠른 시각. 같으면 이른 시각을 고른다. */
export function bestDeparture(slots: DepartureSlot[]): DepartureSlot {
  if (slots.length === 0) throw new Error("비교할 시각이 없습니다.");
  return slots.reduce((best, s) => (s.avgSpeedKph > best.avgSpeedKph ? s : best), slots[0]);
}

/** 공영주차장별 잔여 면수와 1시간 뒤 예상. 입력 순서를 유지한다. */
export function lotOutlook(lots: ParkingLot[], hour: number, day: DayType): LotOutlook[] {
  const states = lots.map((lot) => computeLotState(lot, hour, day));
  return states.map((s) => {
    const nextFree = s.lot.capacity - Math.round(s.lot.capacity * s.nextOccupancy);
    const crowded = s.status !== "여유";
    const alt = crowded
      ? states.filter((o) => o.lot.id !== s.lot.id && o.status === "여유").sort((a, b) => b.free - a.free)[0]
      : undefined;
    return {
      lotId: s.lot.id,
      name: s.lot.name,
      capacity: s.lot.capacity,
      free: s.free,
      occupancy: s.occupancy,
      status: s.status,
      nextFree,
      nextStatus: statusOf(s.nextOccupancy),
      trend: s.trend,
      alternative: alt ? { name: alt.lot.name, free: alt.free } : null,
    };
  });
}

/** 구민 화면 한 장에 필요한 공개 정보 전체. 공개 API 의 응답 형식이기도 하다. */
export interface CitizenBrief {
  hour: number;
  day: DayType;
  roads: RoadOutlook[];
  departures: DepartureSlot[];
  /** 앞으로 4시간 중 평균 속도가 가장 빠른 시각 */
  bestHour: number;
  lots: LotOutlook[];
}

export function buildCitizenBrief(segments: RoadSegment[], lots: ParkingLot[], hour: number, day: DayType): CitizenBrief {
  const departures = departureOutlook(segments, hour, 4);
  return {
    hour,
    day,
    roads: roadOutlook(segments, hour, 3),
    departures,
    bestHour: bestDeparture(departures).hour,
    lots: lotOutlook(lots, hour, day),
  };
}

/**
 * 서울 시각 기준의 시(0~23)와 요일 유형 (공휴일은 아직 반영하지 않는다). 서버의 시간대 설정과 무관하게 같은 값을 낸다.
 * (구민 화면은 서버에서 시각을 정하므로, 서버가 UTC 로 설정돼 있어도 한국 시각으로 안내해야 한다)
 */
export function seoulClock(date: Date): { hour: number; day: DayType } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const weekday = parts.find((p) => p.type === "weekday")?.value;
  return { hour, day: weekday === "Sun" ? "sun" : weekday === "Sat" ? "sat" : "weekday" };
}
