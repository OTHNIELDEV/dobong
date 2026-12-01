import "server-only";

import { buildCitizenBrief, seoulClock, type CitizenBrief } from "@/domain/citizen/brief";
import type { DayType } from "@/domain/parking/types";

import { getDataSources } from "./datasources";

/**
 * 구민 공개 화면의 데이터. 구민 화면(서버 렌더링)과 공개 API 가 함께 쓴다.
 * 시각을 주지 않으면 서울 현재 시각을 쓴다. 호출 전에 `connection()` 으로 요청 시점임을 밝혀야 한다.
 */
export async function getCitizenBrief(at?: { hour: number; day: DayType }): Promise<CitizenBrief> {
  const { hour, day } = at ?? seoulClock(new Date());
  const sources = getDataSources();
  const [segments, lots] = await Promise.all([sources.traffic.listSegments(), sources.parking.listLots()]);
  return buildCitizenBrief(segments, lots, hour, day);
}
