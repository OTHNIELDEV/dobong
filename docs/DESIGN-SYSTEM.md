# 디자인 시스템

방향: **밝고 시원한 하늘·청록 계열**, 유리 질감의 흰 카드, 깊은 남색 글자. 다크 테마는 깊은 남색 바탕에 밝은 하늘색 강조.

## 색 토큰

정의는 `src/app/globals.css` 한 곳이다 (`:root` = 라이트, `.dark` = 다크). 컴포넌트에서는 Tailwind 유틸리티로 쓴다.

| 용도 | 유틸리티 | 비고 |
| --- | --- | --- |
| 바탕 / 카드 / 보조 면 | `bg-bg` `bg-surface` `bg-surface-2` | 카드는 `.card` 클래스 사용 |
| 테두리 | `border-line` `border-line-strong` | |
| 글자 | `text-fg` `text-muted` | 두 테마 모두 4.5:1 이상 |
| 강조 | `text-primary` `bg-primary-soft` | 버튼은 `.btn-primary` `.btn-ghost` |
| 상태 | `text-ok/warn/danger` + `bg-*-soft` | 원활·주의·위험 |
| 모듈 | `traffic`(하늘) `parking`(호박) `missing`(보라) | 각각 `-soft` 배경 짝 |
| 그래픽 전용 | `--viz-ok/warn/danger/primary/missing` | 지도·차트 채움색. **글자에 쓰지 않는다** |

규칙:

- 컴포넌트에 HEX 를 직접 쓰지 않는다. 새 색이 필요하면 토큰을 두 테마에 함께 추가한다.
- 예외: 실종자 화면의 복장 색 견본(`COLORS[].hex`)은 데이터이므로 그대로 쓴다.
- 상태는 색 + 글자(배지)로 함께 표현한다. 지도는 혼잡할수록 선이 굵다.

## 형태

- 카드 모서리 20px(`.card`), 내부 요소 12~16px, 알약형 배지
- 간격: 카드 사이 `gap-4 sm:gap-5`, 카드 안 `gap-4`
- 숫자는 `tabular-nums`, 주요 수치는 `font-extrabold`
- 글꼴: Pretendard Variable (패키지 포함, 외부 CDN 미사용)

## 반응형

- 1024px 이상: 좌측 사이드바 + 상단 머리글
- 그 미만: 상단 로고 바 + **하단 탭 5개**, 본문 하단 여백 확보(`pb-28`)
- 2열 배치는 `xl:grid-cols-5` (3:2), 그 미만은 1열
- 넓은 표·지도는 자체 가로 스크롤 상자 안에 둔다. 페이지 자체에 가로 스크롤이 생기면 안 된다 (390px 기준)

## 테마

- `<html class="dark">` 로 전환. 첫 페인트 전 인라인 스크립트가 저장값 또는 OS 설정을 적용한다 (`components/shell/theme.tsx`)
- 새 화면은 두 테마에서 모두 확인한다

## 접근성

- 누르는 요소는 실제 `<button>`·`<a>`, 높이 40px 이상(주요 동작 44px)
- 선택 상태는 `aria-pressed`, 스위치는 `role="switch"`, 진행 표시는 `role="status"`·`role="meter"`
- 아이콘만 있는 버튼은 `aria-label`, 장식 아이콘은 `aria-hidden`
- `prefers-reduced-motion` 에서 애니메이션을 끈다 (전역 처리됨)

## 공용 컴포넌트

- `components/ui/primitives.tsx` — `Card` `Badge` `KpiCard` `Stat` `EmptyState`
- `components/ui/controls.tsx` — `Segmented` `HourSlider` `HourBars` `Meter`
- `components/map/DistrictMap.tsx` — 개략도 (구간 선택, 주차 핀, CCTV, 목격 지점, 예상 구역)
- `components/shell/` — `AppShell`, 메뉴 정의(`nav.ts`), 테마
- `components/shell/CitizenShell.tsx` — 구민 공개 화면 틀. 사이드바·하단 탭 없이 머리글·본문·바닥글만 (본문 최대 폭 `max-w-5xl`)
