import type { RoadSegment } from "@/domain/traffic/types";

/**
 * 시연용 가상 데이터. 도로명·구간명은 실제 지명이지만 속도·교통량 수치는 가정값이다.
 * 실제 연계 시 서울시 교통정보(TOPIS) 등 공개 API 와 CCTV 영상 분석 결과로 대체한다.
 */
export const ROAD_SEGMENTS: RoadSegment[] = [
  { id: "d1", road: "도봉로", section: "도봉산역↔방학사거리", freeFlowKph: 50, amDrop: 0.42, pmDrop: 0.4, peakVolume: 2600, lengthKm: 2.1, detour: "마들로" },
  { id: "d2", road: "도봉로", section: "방학사거리↔쌍문역", freeFlowKph: 50, amDrop: 0.55, pmDrop: 0.62, peakVolume: 3100, lengthKm: 1.8, detour: "마들로" },
  { id: "d3", road: "도봉로", section: "쌍문역↔수유 방면", freeFlowKph: 50, amDrop: 0.5, pmDrop: 0.5, peakVolume: 3300, lengthKm: 1.2, detour: "우이천로 방면" },
  { id: "m1", road: "마들로", section: "도봉역↔방학역", freeFlowKph: 50, amDrop: 0.3, pmDrop: 0.34, peakVolume: 1900, lengthKm: 2.0, detour: "도봉로" },
  { id: "m2", road: "마들로", section: "방학역↔창동역", freeFlowKph: 50, amDrop: 0.38, pmDrop: 0.46, peakVolume: 2300, lengthKm: 2.2, detour: "도봉로" },
  { id: "e1", road: "동부간선도로", section: "수락 방면↔창동교", freeFlowKph: 80, amDrop: 0.5, pmDrop: 0.4, peakVolume: 5200, lengthKm: 2.6, detour: "마들로", expressway: true },
  { id: "e2", road: "동부간선도로", section: "창동교↔월계 방면", freeFlowKph: 80, amDrop: 0.58, pmDrop: 0.5, peakVolume: 5600, lengthKm: 2.4, detour: "마들로", expressway: true },
  { id: "h1", road: "도봉산길", section: "도봉산역 일대", freeFlowKph: 40, amDrop: 0.15, pmDrop: 0.2, peakVolume: 900, lengthKm: 1.4, detour: "마들로" },
  { id: "h2", road: "방학로", section: "방학사거리↔방학역", freeFlowKph: 40, amDrop: 0.3, pmDrop: 0.36, peakVolume: 1500, lengthKm: 1.6, detour: "해등로" },
  { id: "h3", road: "해등로", section: "쌍문동 구간", freeFlowKph: 40, amDrop: 0.22, pmDrop: 0.26, peakVolume: 1100, lengthKm: 1.1, detour: "방학로" },
  { id: "h4", road: "노해로", section: "쌍문역↔창동역", freeFlowKph: 40, amDrop: 0.36, pmDrop: 0.44, peakVolume: 1800, lengthKm: 1.9, detour: "방학로" },
];
