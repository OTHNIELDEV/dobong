export type EventModule = "traffic" | "parking" | "missing";
export type EventSeverity = "긴급" | "높음" | "주의" | "정보" | "종결";

export interface OpsEvent {
  id: string;
  module: EventModule;
  severity: EventSeverity;
  time: string;
  title: string;
  description: string;
}

/** 시연용 가상 이벤트. 실제로는 각 분석 모듈이 발행하는 이벤트 스트림으로 대체한다. */
export const OPS_EVENTS: OpsEvent[] = [
  { id: "ev-1", module: "missing", severity: "긴급", time: "13:58", title: "치매노인 실종 신고 접수 (창2동)", description: "인상착의 등록 완료. CCTV 유사 인물 후보 검토가 필요합니다." },
  { id: "ev-2", module: "traffic", severity: "높음", time: "14:02", title: "도봉로 쌍문역→방학사거리 정체 감지", description: "퇴근 시간대까지 지속될 것으로 예측됩니다." },
  { id: "ev-3", module: "parking", severity: "주의", time: "13:51", title: "창동역 공영주차장 만차 임박", description: "30분 내 만차 예측. 대체 주차장 안내 문안을 생성했습니다." },
  { id: "ev-4", module: "traffic", severity: "주의", time: "13:40", title: "마들로 도로공사 영향 예측", description: "1개 차로 점용. 16시 이후 지체 증가가 예상됩니다." },
  { id: "ev-5", module: "parking", severity: "정보", time: "13:22", title: "방학3동 야간 주차 수요 초과 예측", description: "거주자우선구역 기준 야간 부족 면수가 발생할 전망입니다." },
  { id: "ev-6", module: "missing", severity: "종결", time: "13:05", title: "아동 실종 건 보호자 인계 완료 (쌍문3동)", description: "탐색 데이터는 종결 절차에 따라 파기 대기 중입니다." },
];
