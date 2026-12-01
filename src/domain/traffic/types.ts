export type ScenarioId = "normal" | "accident" | "construction" | "event";

/** 0 = 원활, 1 = 서행, 2 = 정체 */
export type CongestionLevel = 0 | 1 | 2;

export interface RoadSegment {
  id: string;
  road: string;
  section: string;
  /** 자유 통행속도 (km/h) */
  freeFlowKph: number;
  /** 출근 첨두 시 속도 감소율 (0~1) */
  amDrop: number;
  /** 퇴근 첨두 시 속도 감소율 (0~1) */
  pmDrop: number;
  /** 첨두 시 교통량 (대/시) */
  peakVolume: number;
  lengthKm: number;
  /** 우회 안내 대상 노선 */
  detour: string;
  /** 간선도시고속도로 여부 (차종 구성비가 다름) */
  expressway?: boolean;
}

export interface SegmentState {
  segment: RoadSegment;
  speedKph: number;
  level: CongestionLevel;
  /** 교통량 (대/시) */
  volume: number;
  /** 자유 통행 대비 추가 지체 (분) */
  delayMin: number;
}

export interface NetworkState {
  hour: number;
  scenario: ScenarioId;
  states: SegmentState[];
  /** 구간 길이 가중 평균 속도 */
  avgSpeedKph: number;
  jamCount: number;
  slowCount: number;
  worst: SegmentState;
}

export interface Recommendation {
  id: string;
  kind: "신호" | "우회" | "현장" | "조정" | "인력";
  title: string;
  body: string;
  effect: string;
}

export interface VehicleMix {
  label: string;
  share: number;
  volume: number;
}

export const CONGESTION_LABEL: Record<CongestionLevel, string> = { 0: "원활", 1: "서행", 2: "정체" };

export const SCENARIOS: Record<ScenarioId, { label: string; note: string }> = {
  normal: { label: "평시", note: "평일 기준 반복 패턴을 표시합니다." },
  accident: { label: "사고 발생", note: "도봉로 방학사거리↔쌍문역 1개 차로 차단(14~17시)을 가정합니다." },
  construction: { label: "도로 공사", note: "마들로 도봉역↔방학역 1개 차로 점용(10~18시)을 가정합니다." },
  event: { label: "지역 행사", note: "창동역 일대 대규모 행사(17~22시)를 가정합니다." },
};
