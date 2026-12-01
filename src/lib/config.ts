/**
 * 실행 환경 설정. 환경변수는 반드시 여기에서만 읽는다.
 * NEXT_PUBLIC_ 접두사가 붙은 값만 브라우저로 전달된다.
 */
export const appConfig = {
  name: "도봉구 AI 스마트시티 통합 플랫폼",
  shortName: "도봉 스마트시티",
  version: process.env.NEXT_PUBLIC_APP_VERSION ?? "0.1.0",
  /** "mock" = 시연용 가상 데이터, "live" = 실제 연계 (미구현) */
  dataMode: (process.env.NEXT_PUBLIC_DATA_MODE ?? "mock") as "mock" | "live",
} as const;

export const isMockData = appConfig.dataMode === "mock";
