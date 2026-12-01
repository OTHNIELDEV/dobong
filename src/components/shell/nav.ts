import { Car, HeartHandshake, LayoutDashboard, ScanSearch, ScrollText, SquareParking, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  /** 모바일 하단 탭에 쓰는 짧은 이름 */
  short: string;
  description: string;
  icon: LucideIcon;
  /** 모듈 식별 색 (globals.css 토큰) */
  tone: "primary" | "traffic" | "parking" | "missing";
}

/** 메뉴를 추가할 때는 여기 한 곳만 고치면 사이드바·모바일 탭·머리글에 모두 반영된다. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "통합 상황판", short: "상황판", description: "데이터 수집 · AI 분석 · 예측 · 상황관리", icon: LayoutDashboard, tone: "primary" },
  { href: "/traffic", label: "교통 분석·예측", short: "교통", description: "주요 도로 구간의 시간대별 통행속도와 정체 예측", icon: Car, tone: "traffic" },
  { href: "/parking", label: "주차 수요 예측", short: "주차", description: "공영주차장 점유 예측과 동별 거주자 주차 수급", icon: SquareParking, tone: "parking" },
  { href: "/missing", label: "실종자 탐색", short: "실종", description: "인상착의 기반 유사 인물 탐색과 이동경로 추정", icon: ScanSearch, tone: "missing" },
  { href: "/public-value", label: "공공성·데이터", short: "공공성", description: "공공 가치와 데이터 수집 방식 (기존 자산 활용 원칙)", icon: HeartHandshake, tone: "primary" },
  { href: "/audit", label: "접근 기록", short: "기록", description: "열람·조치 이력과 위·변조 검증", icon: ScrollText, tone: "primary" },
];

export function activeItem(pathname: string): NavItem {
  return NAV_ITEMS.find((i) => (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href))) ?? NAV_ITEMS[0];
}

export const TONE_TEXT: Record<NavItem["tone"], string> = {
  primary: "text-primary",
  traffic: "text-traffic",
  parking: "text-parking",
  missing: "text-missing",
};

export const TONE_SOFT_BG: Record<NavItem["tone"], string> = {
  primary: "bg-primary-soft",
  traffic: "bg-traffic-soft",
  parking: "bg-parking-soft",
  missing: "bg-missing-soft",
};
