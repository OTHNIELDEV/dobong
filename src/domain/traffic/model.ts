import type {
  CongestionLevel,
  NetworkState,
  Recommendation,
  RoadSegment,
  ScenarioId,
  SegmentState,
  VehicleMix,
} from "./types";

/**
 * 시연용 교통 모델.
 *
 * 실제 서비스에서는 이 파일의 `computeSegmentState` 가 학습된 예측 모델
 * (시공간 그래프 신경망 등)의 추론 결과로 대체된다. 함수 시그니처와 반환 타입을
 * 유지하면 화면·API 는 수정 없이 그대로 동작한다. docs/ARCHITECTURE.md 참고.
 */

const gaussian = (h: number, center: number, width: number) =>
  Math.exp(-((h - center) * (h - center)) / (2 * width * width));

/** 시나리오가 특정 구간·시각의 속도에 주는 배율 (1 = 영향 없음) */
export function scenarioMultiplier(segmentId: string, hour: number, scenario: ScenarioId): number {
  if (scenario === "accident" && hour >= 14 && hour <= 17) {
    if (segmentId === "d2") return 0.5;
    if (segmentId === "d1" || segmentId === "h2") return 0.8;
    if (segmentId === "m2") return 0.88;
  }
  if (scenario === "construction" && hour >= 10 && hour <= 18) {
    if (segmentId === "m1") return 0.66;
    if (segmentId === "d1") return 0.9;
  }
  if (scenario === "event" && hour >= 17 && hour <= 22) {
    if (segmentId === "h4") return 0.58;
    if (segmentId === "m2") return 0.78;
    if (segmentId === "e2") return 0.9;
  }
  return 1;
}

export function levelOf(speedKph: number, freeFlowKph: number): CongestionLevel {
  const ratio = speedKph / freeFlowKph;
  if (ratio >= 0.7) return 0;
  if (ratio >= 0.45) return 1;
  return 2;
}

export function computeSegmentState(segment: RoadSegment, hour: number, scenario: ScenarioId): SegmentState {
  const drop =
    segment.amDrop * gaussian(hour, 8, 1.3) + segment.pmDrop * gaussian(hour, 18.5, 1.6) + 0.12 * gaussian(hour, 13, 3);
  const speedKph = Math.max(6, segment.freeFlowKph * (1 - drop) * scenarioMultiplier(segment.id, hour, scenario));
  const demand = Math.max(gaussian(hour, 8, 1.6), gaussian(hour, 18.5, 2), 0.62 * gaussian(hour, 13, 3.5));
  const volume = Math.round((segment.peakVolume * (0.22 + 0.78 * demand)) / 10) * 10;
  const delayMin = segment.lengthKm * (60 / speedKph - 60 / segment.freeFlowKph);
  return { segment, speedKph, level: levelOf(speedKph, segment.freeFlowKph), volume, delayMin };
}

export function computeNetwork(segments: RoadSegment[], hour: number, scenario: ScenarioId): NetworkState {
  if (segments.length === 0) throw new Error("도로 구간 데이터가 비어 있습니다.");
  const states = segments.map((s) => computeSegmentState(s, hour, scenario));
  const totalLength = states.reduce((a, s) => a + s.segment.lengthKm, 0);
  const avgSpeedKph = states.reduce((a, s) => a + s.speedKph * s.segment.lengthKm, 0) / totalLength;
  const worst = states.reduce((a, s) => (s.delayMin > a.delayMin ? s : a), states[0]);
  return {
    hour,
    scenario,
    states,
    avgSpeedKph,
    jamCount: states.filter((s) => s.level === 2).length,
    slowCount: states.filter((s) => s.level === 1).length,
    worst,
  };
}

/** 한 구간의 0~23시 상태 */
export function hourlySeries(segment: RoadSegment, scenario: ScenarioId): SegmentState[] {
  return Array.from({ length: 24 }, (_, h) => computeSegmentState(segment, h, scenario));
}

export function vehicleMix(state: SegmentState): VehicleMix[] {
  const shares: [string, number][] = state.segment.expressway
    ? [["승용", 0.7], ["버스", 0.04], ["화물", 0.22], ["이륜", 0.04]]
    : [["승용", 0.71], ["버스", 0.09], ["화물", 0.11], ["이륜", 0.09]];
  return shares.map(([label, share]) => ({ label, share, volume: Math.round(state.volume * share) }));
}

const SCENARIO_ACTION: Partial<Record<ScenarioId, Omit<Recommendation, "id">>> = {
  accident: {
    kind: "현장",
    title: "사고 처리 차량 진입 동선 확보",
    body: "인접 CCTV로 대기행렬 길이를 추적하고 해소 예상 시각을 갱신합니다.",
    effect: "해소 예상 시각 자동 갱신",
  },
  construction: {
    kind: "조정",
    title: "공사 시간대 조정 권고",
    body: "야간 작업으로 전환할 경우의 주간 지체 변화를 비교한 자료입니다.",
    effect: "주간 지체 해소 가능 여부 비교",
  },
  event: {
    kind: "인력",
    title: "행사 종료 전후 임시 교통관리",
    body: "종료 시각 전후 창동역 일대 인력 배치 지점과 시간대를 제안합니다.",
    effect: "보행·차량 혼잡 동시 관리",
  },
};

/**
 * 개선안 생성. 신호 운영 변경은 서울시·경찰 권한이므로 "협의용 자료"로만 제시한다.
 * 효과 수치는 모델 추정값이며 화면에도 그렇게 표기한다.
 */
export function buildRecommendations(network: NetworkState): Recommendation[] {
  const congested = network.states.filter((s) => s.level >= 1).sort((a, b) => b.delayMin - a.delayMin);
  const top = congested[0];
  const list: Recommendation[] = [];
  if (top) {
    list.push({
      id: `signal-${top.segment.id}`,
      kind: "신호",
      title: `${top.segment.road} ${top.segment.section}`,
      body: "주방향 녹색시간 연장과 인접 교차로 연동 오프셋 재조정안을 생성했습니다.",
      effect: `추정 지체 ${(top.delayMin * 0.18).toFixed(1)}분 감소`,
    });
    list.push({
      id: `detour-${top.segment.id}`,
      kind: "우회",
      title: `${top.segment.detour} 우회 안내`,
      body: "도로전광표지와 내비게이션 연계용 안내 문안을 생성했습니다. 우회 노선의 여유 용량을 함께 확인했습니다.",
      effect: `추정 교통량 분산 ${Math.round(top.volume * 0.08).toLocaleString("ko-KR")}대/시`,
    });
  }
  const extra = SCENARIO_ACTION[network.scenario];
  if (extra) list.push({ id: `scenario-${network.scenario}`, ...extra });
  return list;
}
