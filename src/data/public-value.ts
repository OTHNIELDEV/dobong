/**
 * 공공성과 데이터 수집 방식 — 화면 여러 곳에서 함께 쓰는 고정 내용.
 * 사업계획서의 "공공성" 장, "기존 CCTV 활용 원칙" 장과 같은 내용을 유지한다.
 * 공개·귀속·공유 범위는 제안 사항이며 계약과 도봉구 정책으로 확정된다.
 */

export type SystemKey = "traffic" | "parking" | "missing" | "citizen" | "platform";

export interface PublicValue {
  id: string;
  title: string;
  description: string;
}

export const PUBLIC_VALUES: PublicValue[] = [
  { id: "safety", title: "생명·안전", description: "실종된 치매노인·아동의 조기 발견, 긴급차량 출동로 확보" },
  { id: "equity", title: "형평성", description: "특정 계층이 아닌 구민 전체가 혜택. 교통약자와 주거 밀집 지역 우선" },
  { id: "accountability", title: "투명성·책임성", description: "AI가 아닌 사람이 확정하고, 전 과정을 기록하며, 운영 원칙을 공개" },
  { id: "stewardship", title: "재정 책임", description: "기존 CCTV와 관제센터를 활용해 중복 투자와 공급사 종속을 방지" },
  { id: "openness", title: "개방·확산", description: "표준을 문서화해 다른 자치구와 공유하고, 공개 가능한 정보는 구민에게 개방" },
];

export interface SystemPublicValue {
  key: SystemKey;
  name: string;
  beneficiaries: string;
  value: string;
  safeguards: string;
  /** 각 화면 하단 띠에 보여 주는 세 가지 */
  highlights: [string, string, string];
}

export const SYSTEM_PUBLIC_VALUES: Record<SystemKey, SystemPublicValue> = {
  traffic: {
    key: "traffic",
    name: "교통 분석·예측",
    beneficiaries: "구민 전체, 대중교통 이용자, 긴급차량",
    value: "이동 시간 절감, 통학로·출동로 안전",
    safeguards: "협의 근거 자료 공개, 구청 권한 안에서 운영",
    highlights: ["출퇴근 구민·버스·긴급차량 모두가 혜택", "어린이보호구역·출동로 정체 우선 관리", "혼잡 예측 정보를 구민에게 공개 (제안)"],
  },
  parking: {
    key: "parking",
    name: "주차 수요 예측",
    beneficiaries: "주거 밀집 지역 주민, 교통약자",
    value: "주차난과 이웃 갈등 완화, 주차장 건설비 절감",
    safeguards: "유휴공간 공유 우선 검토, 입지 선정 근거 공개",
    highlights: ["주거지 주차난과 이웃 갈등 완화", "신규 건설 전에 유휴공간 공유로 세금 절감", "소방차 진입로와 교통약자 주차 여건 개선"],
  },
  missing: {
    key: "missing",
    name: "실종자 탐색",
    beneficiaries: "치매노인·아동과 그 가족",
    value: "생명 보호, 가족의 고통과 수색 인력 부담 경감",
    safeguards: "생체정보 미사용, 사람이 확정, 기록과 파기",
    highlights: ["치매노인·아동 등 사회적 약자의 생명 보호", "가족의 고통과 수색 인력 부담 경감", "얼굴인식 없이 인권을 지키는 설계"],
  },
  citizen: {
    key: "citizen",
    name: "구민 생활 안내",
    beneficiaries: "구민 전체, 운전자, 공영주차장 이용자",
    value: "출발 시각과 주차장을 스스로 고르는 정보, 주차장을 찾아 헤매는 운행 감소",
    safeguards: "구간·주차장 단위 집계만 공개, 영상·개인 위치 미공개, 예측은 참고용으로 표기",
    highlights: ["관제센터가 가진 정보를 구민에게 개방", "영상·개인 위치 없이 집계 정보만 공개", "새 장비 없이 기존 분석 결과를 재사용"],
  },
  platform: {
    key: "platform",
    name: "통합 플랫폼",
    beneficiaries: "관제요원, 구 행정 전체",
    value: "책임 행정, 공공 자산 축적, 누구나 쓰는 화면",
    safeguards: "접근 기록 검증, 산출물의 도봉구 귀속, 웹 접근성 준수",
    highlights: ["모든 열람·조치 기록으로 행정 책임성 확보", "산출물·데이터는 도봉구 공공 자산으로 귀속", "웹 접근성 준수, 누구나 쓰는 화면"],
  },
};

/** none = 추가 설치 없이 가능, partial = 일부 지점 보강, required = 전용 장비 필요 */
export type DeviceNeed = "none" | "partial" | "required";

export interface DataSourcing {
  system: Exclude<SystemKey, "platform">;
  feature: string;
  source: string;
  need: DeviceNeed;
  note: string;
}

export const DEVICE_NEED_LABEL: Record<DeviceNeed, string> = {
  none: "추가 설치 없음",
  partial: "선별 보강",
  required: "전용 장비 필요",
};

/**
 * 기능별 데이터 수집 방식. 일반적인 기술 판단이며, 도봉구 카메라의 실제 화각·고정 여부는
 * 1차년도 적합성 조사로 확정한다 (docs/ROADMAP.md 3단계).
 */
export const DATA_SOURCING: DataSourcing[] = [
  { system: "traffic", feature: "도로 속도·정체", source: "서울시 공개 구간 속도 데이터", need: "none", note: "영상이 필요 없음" },
  { system: "traffic", feature: "교통량·차종 계수", source: "적합한 기존 카메라 + 핵심 교차로 전용 검지 장비", need: "partial", note: "방범용 카메라는 화각·회전·야간 화질 때문에 계수에 맞지 않는 경우가 많음" },
  { system: "parking", feature: "공영주차장 점유", source: "차단기 입출차 기록", need: "none", note: "카메라가 필요 없음" },
  { system: "parking", feature: "동별 수급·입지 분석", source: "배정 현황, 단속·민원 통계", need: "none", note: "실시간일 필요가 없어 통계로 추정" },
  { system: "parking", feature: "노상·거주자우선 실시간 점유", source: "주차면 감지 센서", need: "required", note: "차단기가 없어 기록이 남지 않음. 주차난이 심한 동부터 시범 설치" },
  { system: "citizen", feature: "도로 혼잡·공영주차장 잔여 공개", source: "교통·주차 시스템의 분석 결과 재사용", need: "none", note: "새로 수집하는 데이터 없음. 영상·개인 위치는 공개하지 않음" },
  { system: "missing", feature: "유사 인물 후보 탐색", source: "기존 통합관제센터 연계 CCTV", need: "none", note: "기존 영상을 그대로 활용. 분석 취약 지점만 보강 검토" },
];
