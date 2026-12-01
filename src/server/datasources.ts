import "server-only";

import { PARKING_LOTS, DONGS, SHARE_CANDIDATES } from "@/data/mock/parking";
import { SIGHTINGS } from "@/data/mock/missing";
import { ROAD_SEGMENTS } from "@/data/mock/traffic";
import type { Dong, ParkingLot, ShareCandidate } from "@/domain/parking/types";
import type { SearchAttributes, Sighting } from "@/domain/missing/types";
import type { RoadSegment } from "@/domain/traffic/types";
import { appConfig } from "@/lib/config";

/**
 * 외부 시스템 연계 지점(포트). 화면과 API 는 이 인터페이스만 의존한다.
 * 실제 연계를 붙일 때는 아래 인터페이스의 구현체만 추가하고 `getDataSources` 에서 교체한다.
 */
export interface TrafficDataSource {
  listSegments(): Promise<RoadSegment[]>;
}

export interface ParkingDataSource {
  listLots(): Promise<ParkingLot[]>;
  listDongs(): Promise<Dong[]>;
  listShareCandidates(): Promise<ShareCandidate[]>;
}

export interface SightingDataSource {
  /** 영상 분석 서버에 속성 검색을 요청한다. 영상 원본은 이 경계를 넘지 않는다. */
  findSightings(attrs: SearchAttributes): Promise<Sighting[]>;
}

export interface DataSources {
  traffic: TrafficDataSource;
  parking: ParkingDataSource;
  sightings: SightingDataSource;
}

const mockSources: DataSources = {
  traffic: { listSegments: async () => ROAD_SEGMENTS },
  parking: {
    listLots: async () => PARKING_LOTS,
    listDongs: async () => DONGS,
    listShareCandidates: async () => SHARE_CANDIDATES,
  },
  sightings: { findSightings: async () => SIGHTINGS },
};

export function getDataSources(): DataSources {
  if (appConfig.dataMode === "live") {
    throw new Error("실제 데이터 연계(live)는 아직 구현되지 않았습니다. docs/ROADMAP.md 2단계를 참고하세요.");
  }
  return mockSources;
}
