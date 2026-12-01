import type { Dong, ParkingLot, ShareCandidate } from "@/domain/parking/types";

/**
 * 시연용 가상 데이터. 동 이름은 실제 행정동이지만 주차장명·면수·수요는 가정값이다.
 * 실제 연계 시 도봉구시설관리공단 입출차 로그와 거주자우선주차 배정 현황으로 대체한다.
 */
export const PARKING_LOTS: ParkingLot[] = [
  { id: "p1", name: "창동역 공영주차장", capacity: 210, type: "commute" },
  { id: "p2", name: "도봉구청 부설주차장", capacity: 180, type: "office" },
  { id: "p3", name: "방학동 공영주차장", capacity: 120, type: "resident" },
  { id: "p4", name: "쌍문역 공영주차장", capacity: 95, type: "commute" },
  { id: "p5", name: "도봉산역 환승주차장", capacity: 260, type: "leisure" },
  { id: "p6", name: "창동 문화체육센터 주차장", capacity: 140, type: "evening" },
];

export const DONGS: Dong[] = [
  { name: "쌍문1동", peakDemand: 1180, supply: 1010 },
  { name: "쌍문2동", peakDemand: 940, supply: 900 },
  { name: "쌍문3동", peakDemand: 1020, supply: 930 },
  { name: "쌍문4동", peakDemand: 860, supply: 880 },
  { name: "방학1동", peakDemand: 1100, supply: 1040 },
  { name: "방학2동", peakDemand: 1240, supply: 1050 },
  { name: "방학3동", peakDemand: 1310, supply: 1060 },
  { name: "창1동", peakDemand: 900, supply: 920 },
  { name: "창2동", peakDemand: 1420, supply: 1190 },
  { name: "창3동", peakDemand: 980, supply: 900 },
  { name: "창4동", peakDemand: 1050, supply: 1070 },
  { name: "창5동", peakDemand: 890, supply: 860 },
  { name: "도봉1동", peakDemand: 1150, supply: 1000 },
  { name: "도봉2동", peakDemand: 760, supply: 800 },
];

/** 유휴 주차공간 개방 후보 — 시설·면수 모두 협의 전 가정값 */
export const SHARE_CANDIDATES: ShareCandidate[] = [
  { id: "s1", name: "초등학교 운동장 야간 개방", dong: "방학3동", addSpaces: 80, when: "19시~익일 7시", nightOnly: true },
  { id: "s2", name: "대형 상가 부설주차장 야간 공유", dong: "창2동", addSpaces: 120, when: "19시~익일 7시", nightOnly: true },
  { id: "s3", name: "종교시설 주차장 평일 공유", dong: "쌍문1동", addSpaces: 60, when: "평일 종일", weekdayOnly: true },
  { id: "s4", name: "공공기관 부설주차장 야간 개방", dong: "도봉1동", addSpaces: 70, when: "19시~익일 7시", nightOnly: true },
];
