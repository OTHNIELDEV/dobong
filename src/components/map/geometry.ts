/**
 * 도봉구 개략도 좌표 (viewBox 0 0 640 480).
 * 실제 측량 좌표가 아닌 노선 관계만 표현한 도식이다. 실제 지도(GIS) 연계 시
 * 이 파일과 DistrictMap 을 지도 라이브러리 구현으로 교체한다 — docs/ROADMAP.md.
 */
export const MAP_VIEWBOX = { width: 640, height: 480 };

export const DISTRICT_OUTLINE =
  "M96 44 Q200 6 330 22 Q470 8 566 40 Q606 150 584 262 Q602 380 560 452 Q420 478 280 466 Q150 474 70 436 Q34 330 52 232 Q38 120 96 44 Z";

/** 도봉산 일대 녹지 */
export const PARK_AREA = "M96 44 Q150 24 214 20 Q226 90 196 150 Q150 176 62 168 Q48 100 96 44 Z";

/** 중랑천 */
export const RIVER_PATH = "M574 34 Q590 150 566 250 Q552 350 566 452";

/** 도로 구간 id → SVG path. id 는 RoadSegment.id 와 같다. */
export const SEGMENT_PATHS: Record<string, string> = {
  d1: "M250 44 Q247 112 236 180",
  d2: "M236 180 Q227 256 214 328",
  d3: "M214 328 Q208 392 200 452",
  m1: "M420 40 Q415 120 404 200",
  m2: "M404 200 Q398 290 390 378",
  e1: "M546 36 Q556 132 540 232",
  e2: "M540 232 Q528 342 536 452",
  h1: "M250 84 Q336 68 418 78",
  h2: "M72 192 Q150 178 236 180 Q322 186 404 200",
  h3: "M62 300 Q130 288 219 286",
  h4: "M214 328 Q300 352 390 378",
};

export const PLACE_LABELS: { text: string; x: number; y: number; anchor?: "start" | "middle" | "end" }[] = [
  { text: "도봉산", x: 128, y: 96, anchor: "middle" },
  { text: "도봉산역", x: 262, y: 40 },
  { text: "도봉역", x: 432, y: 44 },
  { text: "방학사거리", x: 226, y: 170, anchor: "end" },
  { text: "방학역", x: 416, y: 196 },
  { text: "쌍문역", x: 202, y: 346, anchor: "end" },
  { text: "창동역", x: 402, y: 396 },
  { text: "창동교", x: 528, y: 228, anchor: "end" },
  { text: "중랑천", x: 596, y: 300, anchor: "middle" },
];

export const ROAD_LABELS: { text: string; x: number; y: number }[] = [
  { text: "도봉로", x: 254, y: 124 },
  { text: "마들로", x: 424, y: 128 },
  { text: "동부간선도로", x: 452, y: 150 },
  { text: "도봉산길", x: 306, y: 62 },
  { text: "방학로", x: 108, y: 174 },
  { text: "해등로", x: 104, y: 282 },
  { text: "노해로", x: 276, y: 372 },
];

export const PARKING_PINS: Record<string, { x: number; y: number }> = {
  p1: { x: 418, y: 366 },
  p2: { x: 312, y: 248 },
  p3: { x: 150, y: 214 },
  p4: { x: 182, y: 312 },
  p5: { x: 292, y: 100 },
  p6: { x: 478, y: 330 },
};

export const CCTV_POINTS: [number, number][] = [
  [249, 84], [240, 150], [228, 252], [214, 328], [205, 410], [418, 78], [410, 150], [404, 200], [397, 300],
  [390, 378], [548, 120], [540, 232], [532, 360], [150, 180], [320, 187], [140, 289], [300, 352],
];
