export type DayType = "weekday" | "sat" | "sun";

/** 이용 패턴 유형: 역세권 / 관공서 / 주거지 / 여가 / 저녁형 시설 */
export type LotType = "commute" | "office" | "resident" | "leisure" | "evening";

export interface ParkingLot {
  id: string;
  name: string;
  capacity: number;
  type: LotType;
}

export type LotStatus = "여유" | "혼잡" | "만차 임박";

export interface LotState {
  lot: ParkingLot;
  /** 점유율 0~1 */
  occupancy: number;
  /** 1시간 뒤 예측 점유율 0~1 */
  nextOccupancy: number;
  free: number;
  status: LotStatus;
  trend: "증가" | "감소" | "유지";
}

export interface Dong {
  name: string;
  /** 심야 최대 주차 수요 (대) */
  peakDemand: number;
  /** 거주자우선 등 공급 면수 */
  supply: number;
}

export interface ShareCandidate {
  id: string;
  name: string;
  dong: string;
  addSpaces: number;
  when: string;
  nightOnly?: boolean;
  weekdayOnly?: boolean;
}

export interface DongGap {
  dong: Dong;
  /** 양수 = 부족, 음수 = 여유 */
  gap: number;
  sharedSpaces: number;
  /** 0 = 여유, 1 = 부족, 2 = 심각 */
  severity: 0 | 1 | 2;
}

export interface NeedRank {
  rank: number;
  dong: string;
  shortage: number;
  advice: string;
}

export const DAY_LABEL: Record<DayType, string> = { weekday: "평일", sat: "토요일", sun: "일요일" };
