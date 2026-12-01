import type { Metadata } from "next";

import { CitizenView } from "@/features/citizen/CitizenView";
import { getDataSources } from "@/server/datasources";

export const metadata: Metadata = {
  title: "생활교통 안내",
  description: "도봉구 주요 도로 혼잡 예보와 공영주차장 잔여 면수 안내 (시연)",
};

/**
 * 구민 공개 화면. 교통·주차의 기준 데이터만 넘긴다.
 * 실종자·CCTV·접근 기록 데이터는 이 화면에 넘기지 않는다 (공개 대상이 아님).
 */
export default async function CitizenPage() {
  const sources = getDataSources();
  const [segments, lots] = await Promise.all([sources.traffic.listSegments(), sources.parking.listLots()]);
  return <CitizenView segments={segments} lots={lots} />;
}
