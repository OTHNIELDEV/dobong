# 도봉구 AI 스마트시티 통합 플랫폼 — Claude Code 작업 안내

@AGENTS.md

관공서(도봉구 통합관제센터)에서 쓰는 관제 플랫폼이다. 교통 흐름 예측, 주차 수요 예측, 실종 아동·치매노인 탐색
세 모듈을 하나의 화면 체계로 묶는다. **현재 단계: 1단계(시연용 가상 데이터로 동작하는 골격)**. 다음 할 일은
`docs/ROADMAP.md` 에 있다.

## 먼저 읽을 것

- `docs/ARCHITECTURE.md` — 계층 구조와 "실제 연계를 어디에 붙이는가"
- `docs/ROADMAP.md` — 단계별 작업 목록 (다음 작업은 여기서 고른다)
- `docs/SECURITY-PRIVACY.md` — 개인정보·영상정보 원칙. **실종자 모듈을 고치기 전 반드시 읽는다**
- `docs/DESIGN-SYSTEM.md` — 색·간격·컴포넌트 규칙

## 명령어

```bash
npm install        # 최초 1회
npm run dev        # 개발 서버 http://localhost:3000
npm run check      # lint + typecheck + test + build 를 한 번에 (작업 완료 전 반드시 통과)
npm run test       # 도메인 단위 테스트만
```

## 기술 기준

- Next.js 16 (App Router, `cacheComponents` 사용) · React 19 · TypeScript strict · Tailwind CSS 4
- 이 Next.js 는 이전 버전과 다르다. 프레임워크 API 를 쓰기 전 `node_modules/next/dist/docs/` 의 해당 문서를 확인한다.
  이미 확인된 차이: 오류 경계 props 는 `retry`, 라우트 `params` 는 Promise, 서버에서 현재 시각·난수를 쓰려면 먼저 `await connection()`.
- 글꼴(Pretendard)·아이콘(lucide-react)은 npm 패키지에 포함된 것만 쓴다. **외부 CDN·외부 API 호출을 추가하지 않는다** (폐쇄망 배포 전제).

## 폴더 구조와 의존 방향

```
src/domain/     순수 계산 로직 (프레임워크·React 의존 없음, 단위 테스트 대상)
src/data/mock/  시연용 가상 데이터
src/server/     서버 전용: 데이터 소스 포트, 인증·권한, 접근 기록 저장소, API 공통 처리
src/app/        라우트. page.tsx 는 서버에서 데이터를 받아 features 의 화면 컴포넌트에 넘긴다
                (console)/ = 관제 화면(AppShell), (citizen)/ = 구민 공개 화면(CitizenShell)
src/app/api/    REST API (모두 server/http.ts 의 handle 로 감싼다)
src/features/   화면별 클라이언트 컴포넌트
src/components/ 공용 UI (shell, ui, map)
src/lib/        공용 유틸
```

의존은 한 방향이다: `app → features → components/lib → domain`. `domain` 은 다른 계층을 import 하지 않는다.
`src/server/*` 는 `server-only` 이므로 클라이언트 컴포넌트에서 import 하면 빌드가 실패한다 (의도된 것).

## 반드시 지킬 규칙

1. **가상 데이터를 실제처럼 보이게 하지 않는다.** 가정값·미구현 기능은 화면에 그렇게 표기한다 (머리글의 "시연용 가상 데이터" 표시, "2단계에서 구현" 안내 등). 지어낸 정확도·실적 수치를 넣지 않는다.
2. **실종자 모듈**: 얼굴 등 생체정보 속성을 추가하지 않는다. AI 는 후보만 제시하고 확정은 관제요원이 한다. 모든 열람·조치는 접근 기록에 남기고, 기록 저장이 실패하면 조치를 적용하지 않는다.
3. **접근 기록은 추가 전용**이다. 수정·삭제 API 나 메서드를 만들지 않는다.
4. **API**: 입력은 zod 로 검증하고, 권한은 `assertPermission` 으로 확인하고, 행위자는 요청 본문이 아닌 세션에서 가져온다.
   예외는 `src/app/api/public/*` (인증 없음) 하나이며, 여기서는 `domain/citizen` 의 공개용 타입만 돌려준다.
5. **색은 토큰만** 쓴다 (`globals.css` 의 CSS 변수 / `bg-surface`, `text-muted` 같은 유틸리티). 컴포넌트에 HEX 를 직접 쓰지 않는다. 라이트·다크 두 테마에서 모두 확인한다.
6. **반응형·접근성**: 390px 폭에서 가로 스크롤이 생기지 않아야 한다. 누를 수 있는 요소는 높이 40px 이상의 실제 `<button>`/`<a>`. 상태를 색만으로 구분하지 않는다 (글자·굵기 병행).
7. 도메인 로직을 바꾸면 `src/domain/domain.test.ts` 에 테스트를 추가·수정한다.
8. **공공성**: 새 시스템 화면에는 `PublicValueBand` 를 넣고, `src/data/public-value.ts` 에 그 시스템의 수혜 대상·공공 가치·보호 장치를 함께 적는다. 데이터 수집은 기존 자산 활용이 원칙이며, 새 장비가 필요한 기능은 `DATA_SOURCING` 에 그렇게 표시한다.
9. **커밋·배포**: 작업 브랜치(`claude/*`)에는 `npm run check` 통과 후 커밋·push 해도 된다 (작업 공간이 사라지기 전에 보존).
   `main` 반영은 사용자가 요청할 때만 한다 — `main` 에 push 하면 Vercel 운영 배포(`dobong-smartcity.vercel.app`)가 바로 일어난다.

## 현재 상태 요약 (정직한 한계)

- 데이터는 전부 `src/data/mock/` 의 가상 데이터다. 도로명·동명만 실제이고 수치는 가정값이다.
- 예측 "모델"은 `src/domain/*/model.ts` 의 수식이다. 학습된 AI 모델이 아니다.
- 인증은 `src/server/auth.ts` 의 고정 시연 세션이다. 로그인 화면이 없다.
- 접근 기록은 서버 메모리에만 저장된다 (재시작 시 소실).
- 통보 발송, 전광판·앱 송출, 협의 자료 내보내기는 "표시만" 되고 실제 연동은 없다.
- 지도는 노선 관계만 그린 개략도(SVG)이며 GIS 좌표가 아니다.
- 구민 공개 화면(`/citizen`)은 관제 화면과 같은 앱이다. 외부 공개 전 분리 배포가 필요하다.
