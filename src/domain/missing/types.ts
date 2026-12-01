export type SubjectType = "elder" | "child";
export type ColorId = "black" | "white" | "navy" | "red" | "beige" | "gray";
export type ItemId = "cane" | "backpack" | "hat" | "none";

/**
 * 탐색 조건. 얼굴 등 생체정보는 포함하지 않는다 (복장·소지품 속성만 사용).
 * 이 원칙을 바꾸려면 docs/SECURITY-PRIVACY.md 의 절차를 먼저 따른다.
 */
export interface SearchAttributes {
  subject: SubjectType;
  top: ColorId;
  bottom: ColorId;
  item: ItemId;
  lastSeenTime: string;
  lastSeenPlace: string;
}

/** 영상 분석이 추출한 한 건의 목격(속성 메타데이터). 영상 원본은 담지 않는다. */
export interface Sighting {
  id: string;
  time: string;
  place: string;
  cameraId: string;
  top: ColorId;
  bottom: ColorId;
  item: ItemId;
  build: SubjectType;
  /** 시공간 개연성 점수 0~7 (최종 목격 지점·시각과의 정합성) */
  plausibility: number;
  /** 지도 좌표 (DistrictMap viewBox 기준) */
  x: number;
  y: number;
  /** 이 지점이 마지막 확인일 때의 다음 탐색 권고 구역 */
  nextArea: string;
}

export interface Candidate extends Sighting {
  /** 유사도 3~97 (%) */
  score: number;
}

export type Verdict = "pending" | "confirmed" | "rejected";

export const COLORS: Record<ColorId, { label: string; hex: string }> = {
  black: { label: "검정", hex: "#1b1f27" },
  white: { label: "흰색", hex: "#f2f4f7" },
  navy: { label: "남색", hex: "#27408b" },
  red: { label: "빨강", hex: "#c0392b" },
  beige: { label: "베이지", hex: "#cdb68f" },
  gray: { label: "회색", hex: "#8a93a3" },
};

export const ITEMS: Record<ItemId, string> = { cane: "지팡이", backpack: "배낭", hat: "모자", none: "소지품 없음" };
export const SUBJECTS: Record<SubjectType, string> = { elder: "치매노인", child: "아동" };

export const COLOR_IDS = Object.keys(COLORS) as ColorId[];
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
