# 도봉구 AI 스마트시티 통합 플랫폼

교통 흐름 예측 · 주차 수요 예측 · 실종 아동/치매노인 탐색을 하나로 묶은 통합관제 플랫폼입니다.

> **현재 1단계**: 시연용 가상 데이터로 동작하는 골격입니다. 실제 CCTV·교통·주차 데이터와 학습된 AI 모델은
> 아직 연결되어 있지 않습니다. 화면의 수치는 모두 가정값입니다.

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev      # http://localhost:3000
```

운영 형태로 실행:

```bash
npm run build
npm run start
```

내부망 서버 배포용 독립 실행 번들이 필요하면 `BUILD_STANDALONE=1 npm run build` 로 빌드한 뒤
`node .next/standalone/server.js` 로 실행합니다 (`.next/static` 과 `public` 폴더를 함께 복사해야 합니다).

## 화면

| 경로 | 화면 | 내용 |
| --- | --- | --- |
| `/` | 통합 상황판 | 요약 배너, 핵심 지표, 상황 지도(교통·주차·CCTV 레이어), 실시간 이벤트 |
| `/traffic` | 교통 분석·예측 | 시각·시나리오별 구간 혼잡도, 24시간 그래프, 개선안 |
| `/parking` | 주차 수요 예측 | 공영주차장 점유 예측, 동별 수급, 유휴공간 개방 시뮬레이션 |
| `/missing` | 실종자 탐색 | 인상착의 등록 → 후보 검토 → 이동경로 → 통보 |
| `/public-value` | 공공성·데이터 | 다섯 가지 공공 가치, 시스템별 공공성, 데이터 수집 방식(추가 장비 필요 여부) |
| `/audit` | 접근 기록 | 열람·조치 이력과 해시 체인 무결성 검사 |

라이트/다크 테마(우측 상단 버튼, 기본값은 OS 설정)와 모바일 화면(하단 탭)을 지원합니다.

## API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/health` | 상태 점검 |
| GET | `/api/traffic?hour=18&scenario=normal` | 구간별 속도·혼잡도·개선안 |
| GET | `/api/parking?hour=20&day=weekday&shares=s1,s2` | 주차장 점유·동별 수급 |
| POST | `/api/missing/search` | 인상착의 기반 후보 탐색 (접근 기록 자동 저장) |
| GET / POST | `/api/audit` | 접근 기록 조회 / 조치 기록 |

## 점검

```bash
npm run check    # lint + typecheck + test + build
```

## 문서

- [CLAUDE.md](CLAUDE.md) — Claude Code 로 이어서 개발할 때의 작업 안내
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 구조와 실제 연계 지점
- [docs/ROADMAP.md](docs/ROADMAP.md) — 단계별 작업 목록
- [docs/SECURITY-PRIVACY.md](docs/SECURITY-PRIVACY.md) — 보안·개인정보 원칙과 운영 전 필수 항목
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) — 디자인 규칙
