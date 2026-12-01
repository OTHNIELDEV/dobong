import type { Sighting } from "@/domain/missing/types";

/**
 * 시연용 가상 데이터. 실제 인물·영상과 무관하다.
 * 실제 연계 시 관제센터 내부망의 영상 분석 서버가 반환하는 속성 메타데이터로 대체한다.
 */
export const SIGHTINGS: Sighting[] = [
  { id: "c1", time: "13:34", place: "창2동 주민센터 앞 사거리", cameraId: "CAM-C2-014", top: "navy", bottom: "gray", item: "cane", build: "elder", plausibility: 7, x: 322, y: 318, nextArea: "창동역 방면 노해로 일대 반경 300m" },
  { id: "c2", time: "13:47", place: "창동역 2번 출구", cameraId: "CAM-C4-003", top: "navy", bottom: "gray", item: "cane", build: "elder", plausibility: 6, x: 382, y: 366, nextArea: "창동역 동측 문화체육센터 방면 반경 300m" },
  { id: "c3", time: "13:52", place: "노해로 버스정류장", cameraId: "CAM-N-021", top: "navy", bottom: "black", item: "none", build: "elder", plausibility: 4, x: 300, y: 362, nextArea: "노해로 서측 쌍문역 방면 반경 300m" },
  { id: "c4", time: "14:03", place: "창동 문화체육센터 앞", cameraId: "CAM-C5-008", top: "navy", bottom: "gray", item: "cane", build: "elder", plausibility: 5, x: 458, y: 348, nextArea: "문화체육센터 북측 중랑천 산책로 진입부 반경 300m" },
  { id: "c5", time: "13:41", place: "방학역 1번 출구", cameraId: "CAM-B1-011", top: "black", bottom: "gray", item: "hat", build: "elder", plausibility: 2, x: 398, y: 196, nextArea: "방학역 일대 반경 300m" },
  { id: "c6", time: "13:58", place: "쌍문역 3번 출구", cameraId: "CAM-S1-006", top: "beige", bottom: "gray", item: "backpack", build: "elder", plausibility: 2, x: 206, y: 322, nextArea: "쌍문역 일대 반경 300m" },
  { id: "c7", time: "13:44", place: "쌍문3동 어린이공원", cameraId: "CAM-S3-002", top: "red", bottom: "navy", item: "backpack", build: "child", plausibility: 5, x: 118, y: 300, nextArea: "어린이공원 인근 통학로 반경 300m" },
];

/** 시연용 사건 식별자. 실제로는 경찰 접수번호를 연계한다. */
export const DEMO_CASE_ID = "DEMO-CASE-001";
