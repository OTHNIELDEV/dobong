# 아키텍처

## 설계 원칙

1. **화면과 계산을 분리한다.** 예측·매칭 계산은 `src/domain` 의 순수 함수이고, 화면과 API 가 같은 함수를 쓴다.
2. **외부 시스템은 포트 뒤에 둔다.** CCTV 분석 서버, 교통 API, 주차 로그는 `src/server/datasources.ts` 의 인터페이스로만 접근한다.
3. **폐쇄망에서 동작한다.** 런타임에 외부 인터넷 호출이 없다 (글꼴·아이콘 포함).
4. **기록이 먼저다.** 개인정보에 닿는 조치는 접근 기록이 저장된 뒤에만 적용한다.

## 계층

```
브라우저
  └─ features/*View (클라이언트)  ── 조작에 즉시 반응하는 계산은 domain 함수를 직접 호출
        │                            서버 상태가 필요한 것(탐색·기록)은 /api 호출
        ▼
app/page.tsx (서버)  ── 기준 데이터(구간·주차장·동)를 포트에서 읽어 View 에 props 로 전달
app/api/*/route.ts   ── handle() 로 감싼 REST API: 검증(zod) → 권한 → 포트 → domain → 응답
        ▼
server/datasources.ts (포트)   server/auth.ts (인증·권한)   server/audit-store.ts (접근 기록)
        ▼
[현재] data/mock/*             [현재] 고정 시연 세션          [현재] 서버 메모리
[목표] 실제 연계 구현체         [목표] 기관 표준 인증          [목표] 추가 전용 DB 테이블
```

## 실제 연계를 붙이는 지점

| 바꿀 것 | 위치 | 방법 |
| --- | --- | --- |
| 도로 구간·교통량 원천 | `TrafficDataSource` | 교통정보 공개 API·CCTV 분석 결과를 읽는 구현체 추가 |
| 교통 예측 | `domain/traffic/model.ts` 의 `computeSegmentState` | 학습 모델 추론 결과로 대체. 반환 타입 `SegmentState` 유지 |
| 주차장·동 원천 | `ParkingDataSource` | 시설관리공단 입출차 로그, 거주자우선주차 현황 |
| 주차 예측 | `domain/parking/model.ts` 의 `occupancyRate` | 시계열 모델 추론 결과로 대체 |
| 유사 인물 탐색 | `SightingDataSource.findSightings` | 관제센터 내부망 영상 분석 서버 호출. 속성 메타데이터만 받는다 |
| 유사도 | `domain/missing/matching.ts` 의 `scoreSighting` | 속성인식·재식별 모델 점수로 대체 |
| 인증 | `server/auth.ts` 의 `getSession` | 기관 표준 인증으로 교체. 권한 표(`ROLE_PERMISSIONS`)는 유지 |
| 접근 기록 저장 | `AuditRepository` 구현체 | 추가 전용 권한의 DB 테이블. 해시 체인 로직(`domain/audit/chain.ts`)은 그대로 사용 |
| 지도 | `components/map/*` | GIS 지도 라이브러리(내부 타일 서버)로 교체. `DistrictMap` props 형태 유지 |

`getDataSources()` 는 `NEXT_PUBLIC_DATA_MODE` 가 `live` 이면 아직 오류를 던진다. 구현체를 추가한 뒤 그 분기에서 반환하면 된다.

## 화면 틀: 관제용과 구민용

`src/app` 은 라우트 그룹으로 나뉜다. 최상위 `layout.tsx` 는 html·body·글꼴·테마만 둔다.

| 그룹 | 주소 | 화면 틀 | 대상 |
| --- | --- | --- | --- |
| `(console)` | `/`, `/traffic`, `/parking`, `/missing`, `/public-value`, `/audit` | `AppShell` (사이드바·하단 탭·관제요원 표시) | 관제요원 |
| `(citizen)` | `/citizen` | `CitizenShell` (관제 메뉴 없음) | 구민 |

구민 화면은 `domain/citizen/brief.ts` 의 공개용 요약 `CitizenBrief` 만 받는다. 이 타입에는 CCTV·교통량·
속도 모델 파라미터·실종자·관제 이벤트가 들어갈 자리가 없으므로, 공개 범위를 넓히려면 타입부터 바꿔야 한다.
구민 화면은 항상 평시 예측만 보여 준다 (돌발 상황 공개는 관제요원 확인 후 — 로드맵 2단계).

```
/citizen (서버)  ── connection() 후 server/citizen.ts 의 getCitizenBrief() → CitizenView 에 initial 로 전달
CitizenView     ── 시연용 시각 변경·5분 주기 갱신 때 GET /api/public/citizen 호출
/api/public/citizen ── 같은 getCitizenBrief(). 인증 없음, 응답은 CitizenBrief 만
```

- 시각은 서버가 정한다: `seoulClock()` 으로 서버 시간대와 무관하게 서울 시각을 쓴다.
- 관제 화면과 달리 원본 기준 데이터(구간 파라미터 등)는 브라우저로 넘어가지 않는다.
- `/api/public/*` 는 인증 없이 부를 수 있는 유일한 경로다. 여기에는 공개용 타입만 돌려주는 API 만 둔다.
- 남은 일: 구민 화면을 관제 화면과 분리 배포 (로드맵 2단계).

## 왜 계산을 브라우저에서도 하는가

시각 슬라이더·시나리오 전환은 즉시 반응해야 하므로, 기준 데이터를 한 번 받아 브라우저에서 `domain` 함수를 실행한다.
학습 모델로 바뀌면 이 방식은 쓸 수 없으므로, 그때는 화면이 `/api/traffic`·`/api/parking` 을 호출하도록 바꾼다
(API 는 이미 같은 결과를 돌려준다). 이 전환은 로드맵 2단계 항목이다.

## 접근 기록 해시 체인

각 기록은 `seq, at, 행위자, 조치, 대상, 내용, 직전 해시` 를 SHA-256 으로 묶은 해시를 갖는다. 중간 기록을
고치거나 지우면 이후 해시가 맞지 않아 `verifyChain` 이 실패하고, `/audit` 화면과 `/api/health` 에 드러난다.
해시 체인은 위·변조 **탐지** 수단이다. 방지는 DB 권한(추가 전용)과 별도 보관으로 한다.

## 테스트

`src/domain/domain.test.ts` — 교통·주차·매칭·해시 체인의 경계값과 불변 조건을 검사한다. 화면(E2E) 테스트는 아직 없다 (로드맵 참고).
