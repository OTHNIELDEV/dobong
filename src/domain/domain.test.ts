import { describe, expect, it } from "vitest";

import { DONGS, PARKING_LOTS, SHARE_CANDIDATES } from "@/data/mock/parking";
import { SIGHTINGS } from "@/data/mock/missing";
import { ROAD_SEGMENTS } from "@/data/mock/traffic";

import { appendEntry, verifyChain } from "./audit/chain";
import { bestDeparture, buildCitizenBrief, departureOutlook, lotOutlook, roadOutlook, seoulClock } from "./citizen/brief";
import type { AuditEntry, AuditInput } from "./audit/types";
import { buildRoute, rankCandidates, scoreSighting } from "./missing/matching";
import type { SearchAttributes } from "./missing/types";
import {
  computeDongGap,
  computeLotState,
  firstFullHour,
  guidanceMessage,
  lotSeries,
  occupancyRate,
  rankNeeds,
  totalShortage,
} from "./parking/model";
import { buildRecommendations, computeNetwork, computeSegmentState, hourlySeries, levelOf, vehicleMix } from "./traffic/model";

const seg = (id: string) => ROAD_SEGMENTS.find((s) => s.id === id)!;

describe("교통 모델", () => {
  it("혼잡도 경계값: 자유속도의 70%·45%", () => {
    expect(levelOf(35, 50)).toBe(0);
    expect(levelOf(34.9, 50)).toBe(1);
    expect(levelOf(22.5, 50)).toBe(1);
    expect(levelOf(22.4, 50)).toBe(2);
  });

  it("퇴근 첨두가 심야보다 느리고, 속도는 자유속도를 넘지 않는다", () => {
    const peak = computeSegmentState(seg("d2"), 18, "normal");
    const night = computeSegmentState(seg("d2"), 3, "normal");
    expect(peak.speedKph).toBeLessThan(night.speedKph);
    for (const s of ROAD_SEGMENTS) {
      for (const st of hourlySeries(s, "normal")) {
        expect(st.speedKph).toBeGreaterThanOrEqual(6);
        expect(st.speedKph).toBeLessThanOrEqual(s.freeFlowKph);
        expect(st.delayMin).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("사고 시나리오는 해당 시간대·구간에만 영향을 준다", () => {
    const normal = computeSegmentState(seg("d2"), 15, "normal");
    const accident = computeSegmentState(seg("d2"), 15, "accident");
    expect(accident.speedKph).toBeCloseTo(normal.speedKph * 0.5, 5);
    expect(computeSegmentState(seg("d2"), 9, "accident").speedKph).toBe(computeSegmentState(seg("d2"), 9, "normal").speedKph);
    expect(computeSegmentState(seg("e1"), 15, "accident").speedKph).toBe(computeSegmentState(seg("e1"), 15, "normal").speedKph);
  });

  it("네트워크 집계와 개선안", () => {
    const net = computeNetwork(ROAD_SEGMENTS, 18, "event");
    expect(net.states).toHaveLength(ROAD_SEGMENTS.length);
    expect(net.jamCount + net.slowCount).toBeGreaterThan(0);
    expect(net.worst.delayMin).toBe(Math.max(...net.states.map((s) => s.delayMin)));
    const recs = buildRecommendations(net);
    expect(recs.map((r) => r.kind)).toEqual(["신호", "우회", "인력"]);
    expect(buildRecommendations(computeNetwork(ROAD_SEGMENTS, 3, "normal"))).toEqual([]);
    expect(() => computeNetwork([], 3, "normal")).toThrow();
  });

  it("차종 구성비의 합은 1", () => {
    const mix = vehicleMix(computeSegmentState(seg("e1"), 8, "normal"));
    expect(mix.reduce((a, m) => a + m.share, 0)).toBeCloseTo(1, 5);
  });
});

describe("주차 모델", () => {
  it("점유율은 항상 3%~100% 범위", () => {
    for (const type of ["commute", "office", "resident", "leisure", "evening"] as const) {
      for (const day of ["weekday", "sat", "sun"] as const) {
        for (let h = 0; h < 24; h++) {
          const o = occupancyRate(type, h, day);
          expect(o).toBeGreaterThanOrEqual(0.03);
          expect(o).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("잔여 면수와 안내 문안", () => {
    const states = PARKING_LOTS.map((l) => computeLotState(l, 14, "weekday"));
    for (const s of states) {
      expect(s.free).toBeGreaterThanOrEqual(0);
      expect(s.free).toBeLessThanOrEqual(s.lot.capacity);
    }
    const busy = states.find((s) => s.lot.id === "p1")!;
    expect(busy.status).not.toBe("여유");
    expect(guidanceMessage(busy, states)).toContain("이용해 주세요");
  });

  it("만차 예상 시각 탐색", () => {
    const series = lotSeries(PARKING_LOTS[0], "weekday");
    const h = firstFullHour(series, 6);
    expect(h).not.toBeNull();
    expect(series[h!]).toBeGreaterThanOrEqual(0.95);
    expect(firstFullHour(new Array(24).fill(0.5), 0)).toBeNull();
  });

  it("유휴공간 개방은 조건이 맞을 때만 부족 면수를 줄인다", () => {
    const dong = DONGS.find((d) => d.name === "방학3동")!;
    const none = new Set<string>();
    const on = new Set(["s1"]);
    const nightBase = computeDongGap(dong, 22, "weekday", SHARE_CANDIDATES, none);
    const nightShared = computeDongGap(dong, 22, "weekday", SHARE_CANDIDATES, on);
    expect(nightBase.gap - nightShared.gap).toBe(80);
    // 야간 전용 후보는 낮에는 적용되지 않는다
    expect(computeDongGap(dong, 13, "weekday", SHARE_CANDIDATES, on).sharedSpaces).toBe(0);
    // 평일 전용 후보는 주말에는 적용되지 않는다
    const ssangmun = DONGS.find((d) => d.name === "쌍문1동")!;
    expect(computeDongGap(ssangmun, 22, "sat", SHARE_CANDIDATES, new Set(["s3"])).sharedSpaces).toBe(0);
  });

  it("필요지역 순위는 부족이 큰 순이고 개방 시 총 부족이 줄어든다", () => {
    const none = new Set<string>();
    const all = new Set(SHARE_CANDIDATES.map((s) => s.id));
    const ranks = rankNeeds(DONGS, "weekday", SHARE_CANDIDATES, none);
    expect(ranks.map((r) => r.rank)).toEqual([1, 2, 3, 4]);
    expect(ranks[0].shortage).toBeGreaterThanOrEqual(ranks[1].shortage);
    const gap = (active: Set<string>) => totalShortage(DONGS.map((d) => computeDongGap(d, 2, "weekday", SHARE_CANDIDATES, active)));
    expect(gap(all)).toBeLessThan(gap(none));
  });
});

describe("실종자 속성 매칭", () => {
  const attrs: SearchAttributes = { subject: "elder", top: "navy", bottom: "gray", item: "cane", lastSeenTime: "13:20", lastSeenPlace: "창2동" };

  it("속성이 모두 일치하면 최고점, 유사도는 3~97 범위", () => {
    const ranked = rankCandidates(SIGHTINGS, attrs);
    expect(ranked[0].id).toBe("c1");
    for (const s of SIGHTINGS) {
      const score = scoreSighting(s, attrs);
      expect(score).toBeGreaterThanOrEqual(3);
      expect(score).toBeLessThanOrEqual(97);
    }
  });

  it("대상 유형이 다르면 후보에서 제외된다", () => {
    expect(rankCandidates(SIGHTINGS, attrs).some((c) => c.build === "child")).toBe(false);
    const child = rankCandidates(SIGHTINGS, { ...attrs, subject: "child", top: "red", bottom: "navy", item: "backpack" });
    expect(child.map((c) => c.id)).toEqual(["c7"]);
  });

  it("이동경로는 시간순", () => {
    const route = buildRoute([{ time: "14:03" }, { time: "13:34" }, { time: "13:47" }]);
    expect(route.map((r) => r.time)).toEqual(["13:34", "13:47", "14:03"]);
  });
});

describe("접근 기록 해시 체인", () => {
  const input = (detail: string): AuditInput => ({
    actorId: "u1",
    actorName: "관제요원",
    role: "operator",
    action: "missing.search",
    target: "CASE-1",
    detail,
  });
  const build = () => {
    const chain: AuditEntry[] = [];
    for (const d of ["a", "b", "c"]) chain.push(appendEntry(chain, input(d), new Date("2026-12-01T10:00:00Z")));
    return chain;
  };

  it("정상 체인은 검증을 통과한다", () => {
    const chain = build();
    expect(chain.map((e) => e.seq)).toEqual([1, 2, 3]);
    expect(verifyChain(chain)).toEqual({ valid: true, brokenAtSeq: null });
    expect(verifyChain([])).toEqual({ valid: true, brokenAtSeq: null });
  });

  it("기록을 고치거나 지우면 탐지한다", () => {
    const edited = build();
    edited[1] = { ...edited[1], detail: "변조" };
    expect(verifyChain(edited)).toEqual({ valid: false, brokenAtSeq: 2 });
    const removed = build();
    removed.splice(1, 1);
    expect(verifyChain(removed)).toEqual({ valid: false, brokenAtSeq: 3 });
  });
});

describe("구민 공개 요약", () => {
  it("도로 요약은 공개 항목만 담고 혼잡한 구간이 먼저 온다", () => {
    const list = roadOutlook(ROAD_SEGMENTS, 18, 3);
    expect(list).toHaveLength(ROAD_SEGMENTS.length);
    for (const r of list) {
      expect(Object.keys(r).sort()).toEqual(["forecast", "level", "road", "section", "segmentId", "speedKph"]);
      expect(Number.isInteger(r.speedKph)).toBe(true);
      expect(r.forecast.map((f) => f.hour)).toEqual([19, 20, 21]);
    }
    for (let i = 1; i < list.length; i++) expect(list[i - 1].level).toBeGreaterThanOrEqual(list[i].level);
  });

  it("평시 기준이라 사고 시나리오의 영향이 들어가지 않는다", () => {
    const d2 = roadOutlook(ROAD_SEGMENTS, 15).find((r) => r.segmentId === "d2")!;
    expect(d2.speedKph).toBe(Math.round(computeSegmentState(seg("d2"), 15, "normal").speedKph));
  });

  it("예보 시각은 자정을 넘기면 0시부터 다시 센다", () => {
    expect(roadOutlook(ROAD_SEGMENTS, 22, 3)[0].forecast.map((f) => f.hour)).toEqual([23, 0, 1]);
    expect(departureOutlook(ROAD_SEGMENTS, 23, 3).map((s) => s.hour)).toEqual([23, 0, 1]);
  });

  it("출발 시각 추천은 평균 속도가 가장 빠른 시각, 같으면 이른 시각", () => {
    const slots = departureOutlook(ROAD_SEGMENTS, 17, 4);
    const best = bestDeparture(slots);
    expect(Math.max(...slots.map((s) => s.avgSpeedKph))).toBe(best.avgSpeedKph);
    // 퇴근 첨두(18~19시)보다 그 뒤가 빠르다
    expect(best.hour).not.toBe(18);
    const tie = [
      { hour: 9, avgSpeedKph: 30, jamCount: 0, slowCount: 0 },
      { hour: 10, avgSpeedKph: 30, jamCount: 0, slowCount: 0 },
    ];
    expect(bestDeparture(tie).hour).toBe(9);
    expect(() => bestDeparture([])).toThrow();
  });

  it("주차장 요약: 잔여 면수 범위와 혼잡할 때만 여유 있는 대체 주차장 안내", () => {
    for (const h of [3, 9, 14, 20]) {
      const list = lotOutlook(PARKING_LOTS, h, "weekday");
      expect(list.map((l) => l.lotId)).toEqual(PARKING_LOTS.map((l) => l.id));
      for (const l of list) {
        expect(l.free).toBeGreaterThanOrEqual(0);
        expect(l.free).toBeLessThanOrEqual(l.capacity);
        expect(l.nextFree).toBeGreaterThanOrEqual(0);
        if (l.status === "여유") expect(l.alternative).toBeNull();
        if (l.alternative) {
          const alt = list.find((o) => o.name === l.alternative!.name)!;
          expect(alt.status).toBe("여유");
          expect(alt.lotId).not.toBe(l.lotId);
        }
      }
    }
  });

  it("서울 시각: 서버 시간대와 무관하게 한국 시각·요일", () => {
    // 2026-12-01(화) 15:30 UTC = 12-02(수) 00:30 KST
    expect(seoulClock(new Date("2026-12-01T15:30:00Z"))).toEqual({ hour: 0, day: "weekday" });
    // 2026-12-04(금) 16:00 UTC = 12-05(토) 01:00 KST
    expect(seoulClock(new Date("2026-12-04T16:00:00Z"))).toEqual({ hour: 1, day: "sat" });
    // 2026-12-06(일) 05:00 UTC = 14:00 KST
    expect(seoulClock(new Date("2026-12-06T05:00:00Z"))).toEqual({ hour: 14, day: "sun" });
  });

  it("공개 요약에는 원본 모델 값·관제 정보가 들어가지 않는다", () => {
    const brief = buildCitizenBrief(ROAD_SEGMENTS, PARKING_LOTS, 18, "weekday");
    expect(brief.departures.map((d) => d.hour)).toContain(brief.bestHour);
    const json = JSON.stringify(brief);
    for (const forbidden of ["freeFlowKph", "amDrop", "pmDrop", "peakVolume", "volume", "detour", "\"type\"", "cctv", "sighting", "case"]) {
      expect(json).not.toContain(forbidden);
    }
  });
});
