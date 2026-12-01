import type { Candidate, SearchAttributes, Sighting } from "./types";

/**
 * 시연용 속성 매칭.
 * 실제 서비스에서는 보행자 속성인식 + 재식별(Re-ID) 모델의 유사도로 `scoreSighting` 을 대체한다.
 * AI 는 후보만 제시하고 확정은 반드시 관제요원이 한다 (자동 확정 금지).
 */

export const MIN_SCORE = 40;

export function scoreSighting(sighting: Sighting, attrs: SearchAttributes): number {
  let score =
    14 +
    (sighting.top === attrs.top ? 38 : 0) +
    (sighting.bottom === attrs.bottom ? 24 : 0) +
    (sighting.item === attrs.item ? 14 : 0) +
    sighting.plausibility;
  if (sighting.build !== attrs.subject) score -= 30;
  return Math.max(3, Math.min(97, score));
}

export function rankCandidates(sightings: Sighting[], attrs: SearchAttributes, minScore = MIN_SCORE): Candidate[] {
  return sightings
    .map((s) => ({ ...s, score: scoreSighting(s, attrs) }))
    .filter((c) => c.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/** 일치 확인된 후보를 시간순으로 정렬한 이동경로 */
export function buildRoute<T extends Pick<Sighting, "time">>(confirmed: T[]): T[] {
  return [...confirmed].sort((a, b) => a.time.localeCompare(b.time));
}
