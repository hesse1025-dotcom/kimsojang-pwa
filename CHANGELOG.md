# 김소장 AI PWA — 변경 이력 (CHANGELOG)

> v0.1.106(2026-12-30)부터 `app.js` 안에 쌓여 있던 버전별 이력 주석 블록을 이 파일로 옮겼습니다(동작 코드 변경 없음).
> 아래는 원래 `app.js` 주석에 있던 이력 블록을 파일 순서대로 그대로 옮긴 것이며, 금액은 `○○○` 로 가렸습니다.

## v0.1.122 (2027-01-02)

- 💰 **10~12월 전쟁지원금 포함 합계로 통일** — 지시 `"그래"` · `"통일해야지"` 에 따라, 전쟁지원금(확정 `warSupport` 우선 · 없으면 예상 `warSupportEst`)이 0보다 큰 **모든 달**의 `📊 2026년 월별 손익` 히어로(큰 숫자)·월별 막대 그래프·상세 표를 대표님·어머님 보기에서 **`전쟁지원금 포함 합계`** 한 가지 규칙으로 통일합니다(`pnlHistWar(m)` 단일 함수 · 최소 규칙).
  - **돌고래 10월** — 지출 전 순이익 `22,917,213` + 전쟁지원금 `54,419,670` = **`+77,336,883원`** · 라벨 `지출 전 합계 (전쟁지원금 포함)` · 구분 줄 `지출 전 순이익 +2,292만 원` / `전쟁지원금 +5,442만 원`.
  - **돌고래 11월** — 최종 순이익 `−135,490` + 전쟁지원금 `26,064,840` = **`+25,929,350원`** · 라벨 `11월 최종 합계 (전쟁지원금 포함)` · 구분 줄 `순이익 −14만 원` / `전쟁지원금 +2,606만 원`.
  - **돌고래 12월** — 잠정 순이익 `+1,542,502` + 전쟁지원금 예상 `28,815,180` = **`+30,357,682원`** (v0.1.121 그대로) · 구분 줄 `순이익 +154만 원` / `전쟁지원금 예상 (12/30 출하 기준) +2,882만 원`.
  - **곤지암 10월** — 지출 전 순이익 `9,478,308` + 지원장려금 `19,968,540` = **`+29,446,848원`** · 라벨 `지출 전 합계 (지원장려금 포함)` · 구분 줄 `지출 전 순이익 +948만 원` / `지원장려금 +1,997만 원`.
  - **곤지암 11월** — 지출 전 순이익 `12,468,635` + 지원장려금 `7,522,440` = **`+19,991,075원`** · 구분 줄 `지출 전 순이익 +1,247만 원` / `지원장려금 +752만 원`.
- 🧾 **상세 표** — `전쟁지원금`/`지원장려금` 행 뒤에 **`전쟁지원금 포함 합계`** (`지원장려금 포함 합계`) total 행 추가(확정 월은 `전쟁지원금 (별도)` 행 뒤, 최종 순이익 월은 `월 최종 순이익` 아래, 예상 월은 `전쟁지원금 예상 (…)` 행 뒤).
- 📊 **월별 막대** — `pnlHistBarValue(m)` = 기준 순이익 + `pnlHistWar(m)` — war > 0 인 달은 포함 합계 기준 높이·숫자(aria-label 포함).
- 🕘 **1~9월(war 0) 기존 그대로** — 히어로 `지출 전 순이익`, 막대·행 변동 없음.
- 🙈 **`?mode=s`(안소현님 등 전용 보기)·`?mode=ops`는 그대로 숨김** — 전용 보기에서는 war = 0 으로 합산하지 않고 `전쟁지원금|지원금|장려금|숨김|제외` 0건(돌고래 12개월 · 곤지암 11개월 전체) · `?mode=ops` 는 손익 카드 미노출.
- 🔒 **무변경·경계**: `data/live.json` · `manifest.json` · 아이콘 · `styles.css` · POS 탭(v0.1.120) · 더블탭 확대 방지 · 긴 설명문 제거(v0.1.121) · Worker(v25) 무변경.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.122'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.122'` · `app.js?v=135` · `styles.css?v=105` · `index.html`·`gonjiam.html` `appVersion v0.1.122`.

---

## v0.1.121 (2027-01-02)

- 💰 **돌고래 `2026-12` 손익 — 대표님 보기에서 `전쟁지원금 포함 합계`를 크게** — 지시 `"구분 하는데 그래도 내가 보는 앱은 포함 시켜서 보이게 해"` 에 따라, 비공개 Worker KV `pnl:history` 돌고래 `2026-12` 에 별도 필드 **`warSupportEst`**(`28,815,180원` = `12/1~12/30` e-Biz 실출하 `960,506 L` × `30원`, 고급휘발유 `32,000 L` 제외)를 추가하고, 대표님 화면(`?mode=s` 아님)의 `📊 2026년 월별 손익` 히어로를 **`12월 잠정 합계 (전쟁지원금 포함)` `+30,357,682원`**(약 `+3,036만 원`)으로 표시합니다. 기존 잠정 순이익 `+1,542,502원`(`finalNetProfit`)은 마진 기준 그대로 두고, 히어로 바로 아래 구분 내역 줄(`#pnlHistWarSplit`)에 **`순이익 (별도) +154만 원`** · **`전쟁지원금 예상 (12/30 출하 기준) +2,882만 원`**을 나눠 적습니다.
- 🧾 **상세 내역 줄** — `월 최종 순이익 +1,542,502원` 아래에 `전쟁지원금 예상 (12/30 출하 기준) +28,815,180원` · `전쟁지원금 포함 합계 +30,357,682원`, 12월 막대도 전쟁지원금 포함 합계 기준.
- 🧹 **"복잡한 말들은 빼" — 잠정 설명문 3곳 제거** — ① 상단 노란 잠정 안내 배너(`#pnlHistProv`) 제거(오른쪽 위 작은 기준 태그 `POS 잠정`만 남김) ② 표 중간 회색 `잠정 — 미반영: S-OIL e-Biz 최종 공급가…` 줄 제거 ③ 카드 하단 긴 각주(`#pnlHistNote`, `2026년 12월 POS 실측(중복 2,503행 제거…)`) 비움. 큰 숫자 히어로 · 구분 내역 줄 · 숫자 행은 그대로.
- 🙈 **`?mode=s`(안소현님)·`?mode=ops`는 그대로 숨김** — 전용 보기에서는 `warSupportEst` 를 더하지 않고 `12월 잠정 순이익 +1,542,502원`만 표시하며 `전쟁지원금|지원금|장려금|숨김|제외` 0건(12개월 전체 확인). 11월(`−135,490원`)·10월 등 확정월은 기존 그대로(전쟁지원금은 `별도` 줄).
- 👵 **곤지암 어머님(`gonjiam.html`) `?mode=s` 강제 고정 해제** — 지시 `"엄마는 곤지암 전쟁 지원금 보이게 해 줘. 그러면 엄마는 알아야 되니까"` 에 따라, `gonjiam.html` 기본 진입은 전체 보기로 열려 손익 PIN 해제 뒤 곤지암 월별 손익에서 **`지원장려금 (별도)`**(11월 `+7,522,440원` · 10월 `+19,968,540원`) · **`판매장려금 (별도)`**가 보입니다. URL 에 `?mode=s` 를 명시한 경우와 `?mode=ops`(아버님·주시현님)는 기존처럼 숨김(손익 탭 미노출 · 장려금 0건 · 하단 4탭 유지).
- 🔒 **무변경·경계**: `data/live.json`·`manifest.json`·아이콘·`manual.html`·Worker(v25) 무변경 · 곤지암 확정 수치·과거 11개월·곤지암 `pnl:history` 무변경 · 더블탭 확대 방지(`viewport`, `touch-action`)·유류 탱크 그림·POS 탭(v0.1.120) 그대로.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.121'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.121'` · `styles.css?v=105` · `app.js?v=134` · `index.html`·`gonjiam.html` `appVersion v0.1.121`.

---

## v0.1.120 (2027-01-02)

- 🧾 **POS 탭 `일별` 보기 — 그날 하루치 세부 4카드(`일별 실측`) 연동** — `ksj-pos-sync` v0.4 업로드분의 `by_day[i]` 에 일별 세부 4필드(`by_oil` · `by_payment` · `payment_partners` · `credit_customers`)가 있으면, 선택한 날짜의 **`결제 수단 비중` · `유종별 판매량` · `카드사 · 제휴 결제` · `외상 거래처 (N곳)`** 카드가 날짜에 맞춰 실시간으로 바뀝니다(날짜 화살표 · 미니 막대 클릭 즉시 갱신).
- 🏷️ **구분 헤더 `{M}월 {D}일 세부 내역` + 오른쪽 작은 배지 `일별 실측`** — 일별 실측일 때만 제목이 그 날 날짜로 바뀌고, `#posDetailBasis` 가 초록 배지(`.is-day`)로 표시됩니다.
- 🧾 **카드별 일별 값** — `by_payment`(method·label·amount → 그 날 실매출 대비 비중) · `by_oil`(code·name·qty·amount → 유종별 L·금액·비중) · `payment_partners`(code·name·amount → 카드사·제휴, 미매핑 8xxx 는 기존처럼 `기타`) · `credit_customers`(code·name·amount·is_internal → 외상 거래처, 자체 `0006` 은 별도 안내 · 0곳이면 `이 날 외상 거래가 없어요`, 카드사 0건이면 `이 날 카드사·제휴 내역이 없어요`).
- 💾 **CSV 버튼** — 일별 보기에서는 `{M}월 세금계산서 CSV 받기` 문구로 달을 명확히 하고, 누르면 그 달 세금계산서 CSV(월간 `credit_customers`)를 받습니다. 월별 보기는 기존 `세금계산서 CSV 받기` 그대로.
- ↩️ **v0.3 구버전 폴백** — `by_day[i]` 에 일별 세부 필드가 없는 자료는 v0.1.119 처럼 `{M}월 월간 세부 내역` + `월 합계 기준`으로 안전하게 월 합계를 보여 줍니다.
- 🗓️ **`월별` 보기** — 기존 그대로(월 네비 + 월 실매출 히어로 + 세부 카드 4개 + 월간 5카드).
- **불변 경계**: `gonjiam.html`(1줄도 수정 없음) · `data/live.json` · 기존 4탭 · 유류 탱크 그림 · 더블탭 확대 방지(`viewport` · `touch-action: manipulation`) · `?mode=s` 금지어 0건 · `?mode=ops`/곤지암 POS 탭 숨김(nav-4, 요청 0건) · Worker 무수정.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.120'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.120'` · `styles.css?v=104` · `app.js?v=133` · `index.html` `appVersion v0.1.120`.

---

## v0.1.119 (2027-01-02)

- 🧾 **POS 탭 `일별` 보기에서도 세부 카드 4개 표시** — 대표님 지시 `"포스탭에 아까처럼 카드별매출이라던가 거래처라던가 세부내용도 추가해"` 에 따라, 기본 진입인 `일별` 보기에서 일매출 히어로 카드 + `일 매출 추이`(최근 7영업일 미니 막대) 아래에 **`결제 수단 비중` · `유종별 판매량` · `카드사 · 제휴 결제` · `외상 거래처 · 세금계산서 (6곳) + 세금계산서 CSV 받기`** 카드 4개가 이어서 보입니다.
- 🏷️ **구분 헤더 `{M}월 월간 세부 내역` + `월 합계 기준`** — 일별 카드 아래 세부 카드 4개는 일별이 아닌 **그 달 전체 합계**(월 합계 기준)이므로, 헷갈리지 않도록 작은 구분 헤더(`#posDetailHead`)를 두고 오른쪽에 작은 회색 글씨 `월 합계 기준`을 표시합니다. 없는 "일별 카드사/거래처" 데이터는 지어내지 않습니다.
- 🗓️ **`월별` 보기** — 기존 그대로(월 네비 + 월 실매출 히어로 + 세부 카드 4개). 월별 보기에서는 중복 구분 헤더를 숨깁니다. 월 실매출 히어로 카드는 월별 보기 전용입니다.
- **불변 경계**: `gonjiam.html`(1줄도 수정 없음) · `data/live.json` · 기존 4탭(`현황`·`주문·입금`·`손익·지출`·`설정`) · 유류 탱크 그림 · 더블탭 확대 방지(`viewport` · `touch-action: manipulation`) · `?mode=s` 금지어 0건 · `?mode=ops`/곤지암 POS 탭 숨김(nav-4, 요청 0건).
- **캐시 버스팅**: `APP_VERSION = 'v0.1.119'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.119'` · `styles.css?v=103` · `app.js?v=132` · `index.html` `appVersion v0.1.119`.

---

## v0.1.118 (2027-01-02)

- 🔍 **iOS Safari 더블탭 확대 방지** — 대표님 지시(사진: POS 탭 `◀ / ▶` 날짜 화살표를 연타하니 화면이 확대된 상태)에 따라, `index.html` viewport meta 에 `maximum-scale=1.0, user-scalable=no` 를 추가(기존 `viewport-fit=cover` 유지). `styles.css` 는 `html, body` 와 모든 `button, a, [role="button"]` 에 `touch-action: manipulation` 을 넣어 두 번 탭 확대를 막고, 세로 스크롤·핀치줌은 그대로 동작합니다.
- ✏️ **POS 안내 줄 중복 문구 정리** — `실시간이 아니에요 · 매일 영업 마감 뒤 후방포스에서 받은 후방포스 마감 데이터예요` → **`실시간이 아니에요 · 매일 영업 마감 뒤 받은 후방포스 데이터예요`** (`#posDataNote` · `후방포스 데이터` 만 굵게 유지).
- **불변 경계**: `gonjiam.html`(1줄도 수정 없음) · `data/live.json` · 기존 4탭 레이아웃·색감·유류 탱크 그림 · Worker 무변경. 입력칸(`.inp` 15px·`.inp-wide` 14px)이 16px 미만이라 iOS 포커스 자동 확대 가능성은 확인만 하고 레이아웃은 건드리지 않음.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.118'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.118'` · `styles.css?v=102` · `app.js?v=131` · `index.html` `appVersion v0.1.118`.

---

## v0.1.117 (2027-01-02)

- 📊 **POS 탭 [일별 | 월별] 세그먼트 토글 (기본 일별)** — 대표님 지시 `"그래 2026년 건 다 올리고 그리고 포스 들어가면 일 매출이 메인 카드로 나오게 해야지 업데이트 된 가장 최신 일 매출로"` · `"일 매출을 기본적으로 날짜 넘겨 가면서 볼 수 있게 하고 또 월은 월 대로 따로 돼 있게끔 해야지"` 에 따라, POS 탭을 **`일별`(기본) / `월별`** 두 보기로 나눴습니다. 상단 얇은 세그먼트(`#posViewSeg` · `일별` 활성 딥 그린 `#006B3F`)로 전환합니다.
- 📅 **일별 보기(기본 진입)** — 날짜 네비게이터 **`◀ 2026년 12월 31일 (목) ▶`**(`#posDayBar` · 요일 표기)로 **가장 최신 마감일**에서 시작해 하루씩 이동합니다. 월 첫날/마지막 날에서 화살표를 누르면 이전·다음 달을 `GET /api/pos-summary?station=dolgorae&month=YYYYMM` 으로 불러와 이어서 이동하고, 404(아직 업로드 안 된 달)면 보던 달·날을 그대로 둔 채 `YYYY년 MM월 자료가 아직 없어요` 토스트만 보여 줍니다. 2026년 1월 이전으로는 가지 않습니다.
- 💰 **일별 메인(히어로) 카드** (`#posDayCard`) — 라벨 **`12월 31일 일매출`** + 배지 **`최신 마감`**(가장 최신 마감일이 아니면 **`마감`**) · 큰 숫자 **`7,064만 원`** · 부제 **`40,145 L · 965건 · 셀프 100%`**(`by_day` 의 `qty`·`count`·`self_qty` 만 사용, 없는 유종·결제 내역은 지어내지 않음) · 1줄 요약 **`12월 누적 18.86억 원 · 1,056,606 L`**(누르면 `월별` 보기로 전환) · `공회전·자가사용을 뺀 실판매 기준`.
- 📈 **일 매출 추이(최근 7영업일 미니 막대)** (`#posDayBarsCard`) — 선택일까지 최근 7영업일을 금액 비례로 표시(선택일 딥 그린·나머지 연그린), 막대를 누르면 그 날로 이동(`#posDayBars` · `data-day`).
- 🗓️ **월별 보기** — **`◀ 2026년 12월 ▶`** 화살표가 이제 살아 있습니다(이전/다음 달 조회 · 2026년 1월 이전은 비활성 · 404면 `YYYY년 MM월 자료가 아직 없어요` 빈 상태 `#posEmptyCard`, 화살표는 계속 눌러 이동 가능). 기존 5카드(**① 월 실매출 18.86억 원 · 1,056,606 L · 셀프 100% · 최근 마감 12/31 → 7,064만 원 · 40,145 L** / **② 결제 수단 비중** / **③ 유종별 판매량** / **④ 카드사 · 제휴 결제** / **⑤ 외상 거래처 · 세금계산서 6곳 + 세금계산서 CSV 받기**)는 그대로 유지입니다.
- 🗃️ **캐시는 메모리 `Map`(`posCache`)만** — 월별 응답(성공·404)을 메모리에만 보관(`localStorage` 저장 안 함)하고, 다른 탭으로 나가거나 401이면 `posClearPrivate()`가 캐시까지 비우고 기본 `일별` 보기로 돌아갑니다. 화면 복귀(`visibilitychange`) 갱신은 보던 달을 다시 불러옵니다(`posRefreshCurrent`).
- **불변 경계**: `gonjiam.html`(1줄도 수정 없음) · `data/live.json` · 기존 4탭(`현황`·`주문·입금`·`손익·지출`·`설정`) · 탱크 그림 · S-OIL 색감(라이트 기본) · `?mode=ops`/곤지암 POS 탭 숨김(nav-4, 요청 0건) · PIN 잠금 해제 시에만 조회/표시 · `?mode=s` 금지어 0건.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.117'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.117'` · `styles.css?v=101` · `app.js?v=130` · `index.html` `appVersion v0.1.117`.

---

## v0.1.116 (2027-01-02)

- 🧾 **돌고래 POS 전용 탭 신설 (`#tab-pos` · 하단 5탭)** — 대표님 지시 `"포스자료는 따로 탭을 만들자"` · `"아니 전방이 아니고 후방포스지"` · 시안(`dolgorae_pos_tab_mockup.png`) `"이 시안대로 돌고래 POS 탭 만들어 주세요."` 에 따라, v0.1.115에서 `현황`·`손익·지출` 탭에 얹었던 POS 카드 2장을 별도 **`POS` 탭**으로 옮겼습니다. 하단 탭 순서는 **`현황` · `주문·입금` · `POS` · `손익·지출` · `설정`** (5칸 균등 폭 · 375px 한 줄).
- ↩️ **`현황` · `손익·지출` 탭 원복** — `현황` 탭 맨 위의 `#posSalesCard`(실매출) 제거 → 원래대로 **탱크별 재고가 맨 위**. `손익·지출` 탭의 `#pnlHistPosTag`(`POS 실측` 뱃지)와 `#posCreditCard`(외상 거래처·세금계산서) 제거 → 월별 손익 카드만 있던 원래 모습으로 돌아갔습니다.
- 🔒 **잠금 — 손익 PIN 세션(7일 `pn_` 토큰) 그대로 공유** — 새 PIN 체계 없음. 잠금 상태에서는 `#posLockCard` 안내(🔒 `POS 자료는 잠겨 있어요` · `손익 PIN으로 열기` 버튼 → `손익·지출` 탭의 기존 PIN 게이트로 이동). `?mode=s`(안소현님)는 본인 PIN 해제 시 조회 가능하고 금지어(전쟁지원금·지원금·장려금·숨김·제외) 0건. 다른 탭으로 나가면 즉시 다시 잠그고(토큰 유효 시 자동 재개), `?mode=ops`·곤지암(스위처 포함)에서는 **POS 탭 버튼과 패널을 숨기고 요청 0건**(4탭 유지).
- 📅 **상단 바** — `< 2026년 12월 >` 월 선택 + 배지 **`마감 31/31일 · 후방포스 마감 데이터`**(`closing.closed_days`/`closing.rows`·`meta.month_label` 동적) + 안내 한 줄 `실시간이 아니에요 · 매일 영업 마감 뒤 후방포스에서 받은 후방포스 마감 데이터예요`.
- 💰 **카드 ① 월 실매출** — `12월 실매출` · **`18.86억 원`**(실판매 1,886,332,261) · `1,056,606 L · 셀프 100%` · 컴팩트 박스 `최근 마감 12/31` → `7,064만 원 · 40,145 L` · 작은 문구 `공회전·자가사용을 뺀 실판매 기준`.
- 💳 **카드 ② 결제 수단 비중** — 얇은 누적 막대(`#006B3F` 카드 / `#F5B800` 외상 / 회색 현금) + 3줄 범례 `카드 96.2% (18.15억)` · `외상 2.7% (5,077만)` · `현금 1.1% (2,098만)`.
- ⛽ **카드 ③ 유종별 판매량** — API `by_oil` 4행(경유 579,780 L 54.1% · 무연 418,911 L 39.6% · 고급 44,571 L 5.3% · 등유 13,344 L 1.1%) 가로 바 + 판매량(L) + 금액/비중.
- 🏦 **카드 ④ 카드사 · 제휴 결제** — API `payment_partners` 그대로: 신한카드 15.7% 2.96억 원 · 현대카드 8.0% 1.51억 원 · 우리카드 6.4% 1.21억 원 · 모바일쿠폰 0.31% 587만 원 · 정유포인트 0.03% 64만 원 · `기타 (미매핑 코드 6개)` 65.7% 12.40억 원(미매핑 8xxx 제휴결제 코드 묶음).
- 🧾 **카드 ⑤ 외상 거래처 · 세금계산서 (6곳)** — 합계 **`3,326만 원`** · 작은 안내 `자체 0006 돌고래주유소 1,750만 원 · 발행 대상에서 빼고 6곳만 집계`(단순 보기에는 `발행 대상 아님`) · 실제 API 거래처 6곳(주신환경·수도개발5254·수도개발6287·(유한)보천상사·(주)목인산업·야무진기획) · 꽉 찬 딥 그린 버튼 `세금계산서 CSV 받기`(기존 UTF-8 BOM CSV 로직 재사용).
- **무변경**: `gonjiam.html`(1줄도 수정 없음) · 곤지암 화면/캐릭터/`pnl:gonjiam:*` · 기존 4탭 내용·탱크 그림·`#006B3F`/`#F5B800`/라이트 테마 · `data/live.json` · Worker v24 · `manifest.json` · 아이콘.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.116'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.116'` · `styles.css?v=100` · `app.js?v=129` · `index.html` `appVersion v0.1.116`.

---

## v0.1.115 (2027-01-02)

- 🧾 **돌고래 POS 실측 연동 (Worker v24)** — 돌고래주유소 우주포스 2026년 12월 실측 요약(`pos_summary_202612.json`, ksj-pos-sync v0.2)을 비공개 Worker KV(`pos:dolgorae:202612` · `pos:dolgorae:latest`)에 적재하고, 기존 손익 PIN 잠금 해제(7일 `pn_` 토큰) 상태에서만 `GET /api/pos-summary?station=dolgorae` 로 읽어 카드 2장만 추가했습니다. 공개 `data/live.json` 에는 매출·거래처·외상 금액을 넣지 않았습니다(무변경).
- 💳 **현황 탭 — `12월 31일 실매출` 카드 추가(`#posSalesCard`, 맨 위)** — 작은 `POS 실측` 뱃지 · 큰 숫자 `7,064만 원` · `40,145 L · 셀프 100%` · 얇은 결제 비중 바(`카드 96% · 외상 3% · 현금 1%`). 기존 탱크별 재고 카드·탱크 그림·일일 판매량 추이 등은 그대로 두었고, 손익 PIN 토큰이 없거나 곤지암·`?mode=ops` 이면 숨깁니다.
- 💳 **손익·지출 탭 — `POS 실측` 뱃지 + `외상 거래처 · 세금계산서 (6곳)` 카드 추가(`#pnlHistPosTag` · `#posCreditCard`)** — 월 손익 카드 상단에 `POS 실측` 뱃지(해당 월 POS 요약이 있을 때만), 그 아래 카드에 외상 합계 `3,326만 원`(외부 6곳) · 자체 `0006 돌고래주유소 1,750만 원`(세금계산서 발행 대상 아님) 표기 · 거래처 6곳 목록 · `세금계산서 CSV 받기` 버튼(UTF-8 BOM CSV 즉시 다운로드 · 사업자번호는 서버에 저장하지 않아 빈칸이며 안내 문구 표시).
- 🔒 **보안** — POS 요약은 Worker 비공개 KV + 기존 pnl PIN 세션과 동일 규칙(무인증 401 · `?mode=ops` 403 · 곤지암 어머님 토큰 403). 금액·거래처는 메모리에만 보관하고 `localStorage` 에 저장하지 않습니다. 업로드는 `POST /api/admin/set-pos-summary`(ADMIN_SECRET)에서 카드번호·계좌번호·사업자번호(`ent_code`·`business_no` 등) 키를 제거한 뒤 검증·저장합니다.
- **무변경**: `gonjiam.html`(한 줄도 수정하지 않음) · 곤지암 UI/캐릭터/`pnl:gonjiam:*` · 기존 4탭·탱크 그림·색감 · `data/live.json` · `manifest.json` · 아이콘.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.115'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.115'` · `styles.css?v=99` · `app.js?v=128` · `index.html` `appVersion v0.1.115`.

---

## v0.1.114 (2027-01-01)

- 📊 **돌고래 2026년 12월 손익 잠정 반영** — 대표님 지적(`"손익 계산 12월이 안 돼 있는데 아직 12월이"`)에 따라, 비공개 Worker KV `pnl:history` 의 `dolgorae` 에 **`2026-12` 잠정 항목**(`provisional:true` · `basisTag:'POS 잠정'` · `shortLabel:'2026년 12월 (잠정)'`)을 추가했습니다. 손익·지출 탭 **`📊 2026년 월별 손익` 카드가 열면 바로 12월(잠정)을 보여 줍니다**(기본 선택이 마지막 달).
- 🔢 **2026-12 잠정 수치**(원) — 매출 1,886,332,261(판매량 1,056,606.352L · 27,946건) · e-Biz 매입 1,769,702,107 · 재고보정 +63,514,637 · 재고보정 원가 1,833,216,744 · **유류 차익 53,115,517**(50.27원/L — 경유 15,591,115 · 무연 17,752,818 · 고급 17,356,437 · 등유 2,415,147) · 카드수수료 27,218,765 · 지출 전 순이익(VAT 포함) 25,896,752 · 지출 전 순이익(공급가 ÷1.1) 23,542,502 · 월 고정지출 22,000,000 · **잠정 최종 순이익 +1,542,502**.
- ⚠️ **잠정 표시(11월 확정과 혼동 금지)** — ① 기준 태그 `POS 잠정` 을 경고색(`tag-warn`)으로 ② 부제 `POS 실측 잠정 · 부가세 반영 공식` ③ 카드 상단 안내 배너 `#pnlHistProv`(신설) `잠정치 — S-OIL e-Biz 최종 공급가(월평가격) 미반영 · 판매장려금·전쟁지원금·일부 수선비 미반영 (1/7 정산 후 확정 예정)` ④ 히어로 라벨 `12월 잠정 순이익 (고정지출 반영)` · 부제 앞 `잠정 · ` ⑤ 손익 행 사이 한 줄 `잠정 — 미반영: S-OIL e-Biz 최종 공급가(월평가격) · 판매장려금 · 전쟁지원금 · 일부 수선비 (1/7 정산 후 확정)` ⑥ 월 선택 옵션 `2026년 12월 (잠정)` ⑦ 하단 주석. `?mode=s`(안소현님 전용 보기)는 금지어 없는 별도 문장(`잠정치 — S-OIL e-Biz 최종 공급가(월평가격) 미반영 (1/7 정산 후 확정 예정)`)만 보입니다.
- 🧹 **2026-11 하드코딩 정리** — `pnlHistBarValue` · 히어로 라벨 · `pnlHistSub` 의 `m.key === '2026-11'` 조건을 `m.finalNetProfit != null` · `m.basisTag === 'POS 정밀'` · `pnlHistIsProvisional(m)` 로 일반화. 11월 확정(히어로 `11월 최종 순이익` −135,490원 · 판매장려금·전쟁지원금 행)과 1~10월(수급 정밀), 곤지암 11월 표시는 종전과 동일(QuickJS 렌더 테스트로 확인). `pnlApplyPrivateLive` 의 `novEntry(2026-11)` 로직은 그대로.
- 🔒 **보안** — 손익 숫자는 공개 `data/live.json` 이 아니라 비공개 KV `pnl:history` 에만 저장(무인증 401 유지). `pnl:live` 돌고래 2026-12 의 `statusNote`·`footnote` 에도 'S-OIL e-Biz 최종 공급가(월평가격) 미반영' 문구 추가(숫자·11월·곤지암·liveMargin 무변경).
- **무변경**: `gonjiam.html`(이번 버전에서 손대지 않음) · 곤지암 `pnl:history`(2026-01~2026-11) · `data/live.json` · `manifest.json` · 아이콘.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.114'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.114'` · `styles.css?v=98` · `app.js?v=127` · `index.html` `appVersion v0.1.114`.

---

## v0.1.113 (2027-01-01)

- 🔒 **곤지암 어머님 전용 손익 PIN 분리 (Worker v23)** — 곤지암 어머님의 손익 4자리 비밀번호를 대표님 비번(`voucher:owner:pin`)과 완전히 분리한 **전용 PIN(`who:'gonjiam'` → KV `pnl:gonjiam:pin`)** 으로 바꿨습니다. `gonjiam.html`(`?mode=ops` 제외)만 `who:'gonjiam'` 을 쓰고, `index.html`(돌고래)·`?mode=s`(안소현님)는 기존 `who` 그대로입니다.
- 🆕 **어머님 비밀번호 직접 만들기(최초 1회)** — 곤지암에서 `손익·지출` 탭을 열면 `GET /api/pnl/status?who=gonjiam` 으로 설정 여부를 확인해, **아직 없으면 어르신용 큰 글씨 화면**으로 ① `어머님 전용 비밀번호 4자리를 만들어 주세요` → ② `같은 숫자 4자리를 한 번 더 눌러 주세요` (4자리 입력 시 자동으로 다음 단계 · 불일치 시 `다시 확인해 주세요` 후 처음 단계로) → `POST /api/pnl/setup-gonjiam-pin` → **즉시 잠금 해제**.
- 🔑 **이미 설정돼 있으면** `어머님 비밀번호 4자리를 입력해 주세요` 로 4자리 자동 제출(`POST /api/pnl/unlock {pin, who:'gonjiam'}`) · 5회 실패 시 15분 잠금 · 미설정 서버 응답(409 `pin_not_set`)이면 최초 설정 화면으로 자동 전환.
- 🗂️ **토큰 저장 키 분리** — 곤지암은 `ksj_pnl_token_gonjiam_v1`, 돌고래·안소현은 기존 `ksj_pnl_token_v1` 유지(서로 섞이지 않게 `who` 검증 추가). Worker v23 은 `who:'gonjiam'` 토큰의 `/api/pnl/history`·`/api/pnl/live` 에서 **곤지암 데이터만 반환**(돌고래 데이터 제거 · history `dolgorae: []`).
- ⚙️ **설정 탭** — 곤지암 사장님 화면 `🔒 손익 잠금` 카드에 안내 한 줄(`손익 비밀번호는 어머님만 아는 4자리로, 손익·지출 탭에서 처음 한 번 만들어요.`)만 추가 · 상태 문구 `어머님 비밀번호로 열어요`. `?mode=ops`(동생분) 손익 탭·요청 0건 유지. 기존 캐릭터 분기(v0.1.112) 그대로.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.113'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.113'` · `styles.css?v=97` · `app.js?v=126` · `index.html`·`gonjiam.html` `appVersion v0.1.113`. `data/live.json` 무수정.

---

## v0.1.112 (2026-12-31)

- ↩️ **곤지암(공용) 캐릭터 복원** — 대표님 지시(`"곤지암은 바꾸지 말고 그대로 둬"`)에 따라 v0.1.111(`543d98a`)에서 함께 바뀐 공용 아이콘 7종을 직전 커밋(`b0a52cf`)의 이전 캐릭터로 되돌림: `icons/icon-512.png` · `icon-192.png` · `icon-maskable-512.png` · `icon-maskable-192.png` · `apple-touch-icon.png` · `favicon-32.png` · `header-avatar.png`.
- 🐬 **돌고래 새 캐릭터 유지** — `icons/dolgorae-*` 7종과 어워드 팝업 캐릭터 `icons/ksj-char-green-wink`·`yellow-gauge`·`mint-thumb` 3종은 v0.1.111 새 3D 캐릭터 그대로. 돌고래 어워드 팝업(`AWARD_CHAR_BY_ID`·`AWARD_CHAR_DEFAULT`)은 새 캐릭터(`?v=2`), 곤지암 어워드 팝업(`AWARD_CHAR_GONJIAM`)은 복원된 공용 `header-avatar.png?v=4` 사용.
- 🛡️ `scripts/generate_icons.py` 는 돌고래 전용(`dolgorae-*`)과 어워드 캐릭터(`ksj-char-*`)만 새 캐릭터로 생성하도록 바꿔 공용(곤지암) 아이콘을 덮어쓰지 않게 함.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.112'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.112'` · `styles.css?v=96` · `app.js?v=125` · `gonjiam-manifest.json?v=6` · 공용 아이콘 `?v=8` · `header-avatar.png?v=4` · 돌고래 아이콘·`ksj-char-*` `?v=2` 유지 · `manifest.json?v=7` 유지. `index.html` 어워드 아바타 초기 `src`를 돌고래 새 캐릭터(`icons/dolgorae-header-avatar.png?v=2`)로. `data/live.json` 무수정.

---

## v0.1.111 (2026-12-31)

- 🎨 **김소장 새 3D 캐릭터 전면 교체** — 사용자가 보내준 새 캐릭터(S-OIL 초록·골드 제복 · 동그란 금테 안경 · 오른손 엄지척 · 왼손 주유 노즐 · 연한 노란 배경, 2048×2048)로 앱의 **모든 캐릭터 이미지**를 재생성: 공용(곤지암) `icon-512·192` · `icon-maskable-512·192` · `apple-touch-icon` · `favicon-32` · `header-avatar` + 돌고래 전용 `dolgorae-*` 7종 + 어워드 축하 팝업 캐릭터 `ksj-char-green-wink`·`yellow-gauge`·`mint-thumb`(256px).
- 🧽 **워터마크 제거** — 원본 오른쪽 아래(1888~1983 px) 4각 별(Gemini 다이아몬드)을 주변 배경 그라데이션으로 inpaint 복원해 제거한 마스터(`downloads/kimsojang_v01111_master_yellow_pump.png`) 사용.
- 🖼️ **헤더 아바타 크롭** — 모자 꼭대기·안경·얼굴이 원형 골드링 안에 모두 들어오는 정사각 크롭(413,205)–(1613,1405) → 192px. 어워드 캐릭터 3종도 같은 크롭 256px.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.111'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.111'` · `styles.css?v=95` · `app.js?v=124` · `manifest.json?v=7` · `gonjiam-manifest.json?v=5` · 공용 아이콘 `?v=7` · `header-avatar.png?v=3` · 돌고래 아이콘 `?v=2` · `ksj-char-*`·`dolgorae-header-avatar` `?v=2`. `data/live.json` 무수정.

---

## v0.1.110 (2026-12-30)

- 🧹 **금일 판매량 카드 정리** (돌고래+곤지암 공통) — 제목 아래 기간/기준 시각 줄(`12/29 14:03 마감 이후 · 12/30 12:20 기준`, `#intradayPeriod`)과 우측 상단 `이송 제외`·`진행 중` 칩(`#intradayChip`)을 화면에서 제거. 제목 우측에는 `▲ 어제 돌파 +X.X드럼` 조용한 배지 칩만 표시.
- ▲ **어제 돌파 배지 — 이송 차감된 숫자 기준** — `prevDayBeatEvaluate()` 의 이송 감지 보류(`if (data.transferDetected) return null;`)를 제거. Worker v22 가 이송을 이미 차감한 `data.total` 로 어제 마감을 넘으면 이송 중에도 배지 표시(예: 168.8 > 167.0 → `▲ 어제 돌파 +1.8드럼`).
- **뒷단 로직 그대로** — Worker v22 탱크 이송 자동 차감(`transferDetected`·`transferLiters`·`transferNote` 정규화 3곳) · 낮 축하 팝업(`intraday-early-beat`) 이송 보류 안전장치는 100% 유지 · `data/live.json`·Worker 무수정.
- **캐시**: `APP_VERSION = 'v0.1.110'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.110'` · `styles.css?v=94` · `app.js?v=123`.

---

## v0.1.109 (2026-12-30)

- 🧾 **오늘 주문 확인 모달 개편** — 경유·무연은 1대(28,000L) 기준 차량 칸 분리(번호 라벨 없음 · 상단 `4대 · 112,000L` · `−`/`+차`), 고급 `8/12/16/20k` · 등유 `4/8/12/16k` 원터치 칩, 상단 `총 주문 대수 — 총 N대 (XX,000L)` · 하단 `신규 주문 합계 (N대 · XX,000L)`, 주문 번호 행 제거.
- **호환** — 합계 리터 자동 분해(112,000 → 28,000×4 · 76,000 → 28,000×2 + 20,000×1), 제출 payload 는 기존 Worker `/api/order-decision` 스키마 그대로(유종별 합산 `fuel`·`qty`·`unitPrice`) · `data/live.json`·Worker 무수정.
- **캐시**: `APP_VERSION = 'v0.1.109'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.109'` · `styles.css?v=93` · `app.js?v=122`.

---

## v0.1.108 (2026-12-30)

- 🔄 **탱크 간 이송 자동 상계 (Worker v22)** — 같은 유종 탱크끼리 한쪽이 줄고 다른 쪽이 늘면 이송으로 보고 판매량에서 차감. `intradaySales` 에 `transferDetected`·`transferLiters`·`transferNote` 추가.
- 🔕 **낮 축하 오탐 방지** — 이송 감지 중에는 낮 시간 `마감 전 조기 돌파` 축하 팝업 보류 · 진행 중 칩 자리에 `이송 제외` 표시.
- ▲ **어제 돌파 조용한 배지 칩** (돌고래+곤지암) — 마감 전 현재 판매량이 어제 마감을 넘고 이송 감지 중이 아닐 때만 `금일 판매량` 제목 우측에 `▲ 어제 돌파 +X.X드럼` (폭죽·팝업 없음).
- **캐시**: `APP_VERSION = 'v0.1.108'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.108'` · `styles.css?v=92` · `app.js?v=121`.

---

## v0.1.107 (2026-12-30)

- 🔒 **손익 잠금 게이트 4자리 PIN UI 정리** — 동그라미 8개 → 4개, 안내 문구 `보관증 비밀번호 4자리를 입력해 주세요`, 4번째 숫자 입력 시 자동 제출(`unlock`), `확인` 버튼 제거(대표·곤지암·`?mode=s` 동일). 서버 Worker v21 검증(4~8자리)·토큰/401/429·`?mode=ops` 0요청·`data/live.json` 무수정.
- **캐시**: `APP_VERSION = 'v0.1.107'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.107'` · `styles.css?v=91` · `app.js?v=120`.

---

## v0.1.106 (2026-12-30)

- 🔒 **손익 서버 잠금** — 월별 손익(`pnl_history_2026.json`)과 실시간 마진·월별 손익·사입가를 공개 저장소·`live.json` 에서 제거하고 Cloudflare Worker KV(`pnl:history`·`pnl:live`) 뒤로 옮깁니다 (Worker **v21**).
  - `POST /api/pnl/unlock` — 보관증 비밀번호를 서버가 검증(PBKDF2 20,000회 · 실패 5회/15분 잠금)하고 성공 시 `pn_` 토큰(7일) 발급
  - `GET /api/pnl/history` · `GET /api/pnl/live` — 유효한 토큰(또는 ADMIN_SECRET)이 있어야 200, 무인증 401 · `Cache-Control: no-store`
  - `POST /api/pnl/lock` — 설정 탭 `🔒 손익 잠금 → 지금 잠그기` 가 토큰을 즉시 폐기
  - 앱 시작 시·`?mode=ops` 에서는 손익 API 요청 0건. 잠금 해제 뒤에만 메모리로 조회(로컬 저장 안 함). 옛 로컬 PIN 해시·손익 캐시는 기기에서 삭제
- ⚡ **최적화** — `/api/state` 10초 → 30초(+ETag `If-None-Match` → 304), 업무지시 탭 5초 → 15초(+`?since=` 증분), 안 읽은 답글 배지 30초 → 60초, 오피넷 유가는 30분에 1회. `app.js`·`sw.js` 버전 이력 주석은 이 파일로 분리
- 🧹 공개 파일 정리 — `data/pnl_history_2026.json` 삭제 · `data/live.json` 의 `monthlyPnL`·`liveMargin`·`priceAdvice.purchaseCost` 제거 · `app.js` 기본값의 11월 손익 하드코딩 제거 · README 손익 금액 일반화 · `manual.html` 보안 설명 현실화
- 기존 기능·UI·어워드·v0.1.105 캐릭터(돌고래만 새 캐릭터) 그대로

---

## app.js 이력 주석 (v0.1.106 분리 · 파일 순서)

/* v0.1.105: 🎨 김소장 새 3D 캐릭터 적용 — 돌고래주유소 전용 앱 아이콘 + 헤더 아바타 + 어워드 축하 팝업 캐릭터 3종 (2026-12-30 · 사용자 확정 — 연노랑+주유건·엄지척 1번 = 앱 아이콘 전체 + 헤더 원형 골드링 아바타 · 연민트+엄지척 2번 = `N일 연속 돌파` · 진한 초록+윙크·황금 게이지 3번 = `역대 최고 신기록`/`이달 최고 신기록`/`오늘 대박!` · 연노랑+황금 게이지·엄지척 4번 = `지난달 기록 돌파!`/`마감 전 조기 돌파!` · 사용자 지시로 돌고래만 변경 · 곤지암은 기존 아이콘·아바타·팝업 그대로)
     - 4종 원본의 오른쪽 아래 4각 별 워터마크를 배경 그라데이션으로 복원해 제거 → 돌고래 전용 `icons/dolgorae-icon-512·192·apple-touch-icon·favicon-32·maskable-512·192` · `icons/dolgorae-header-avatar.png`(얼굴 중심 크롭) · `icons/ksj-char-*.png`(256px) 생성. 곤지암이 쓰는 기존 `icons/icon-*.png` · `header-avatar.png` 무수정.
     - `index.html` · `manifest.json` 만 `dolgorae-*` 를 가리킨다. `gonjiam.html` · `gonjiam-manifest.json` 은 기존 아이콘·헤더 아바타(`header-avatar.png?v=2`) 그대로.
     - `showAwardCelebration()`: 돌고래(`!isGonjiamStation()`)일 때만 어워드 id 에 따라 `#awardAvatar` 를 `ksj-char-green-wink.png` / `ksj-char-yellow-gauge.png` / `ksj-char-mint-thumb.png` 로 자동 전환하고 오버레이에 `is-dolgorae-char` 클래스(아바타 60px)를 붙인다. 곤지암은 기존 `header-avatar.png` · 46px 그대로. label·hero·sub·`확인` 버튼·Esc 닫힘·자동 종료 없음·dedupe 로직은 그대로.
     - 캐시: APP_VERSION = 'v0.1.105', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.105', styles.css?v=89 · app.js?v=118 · 돌고래 아이콘/아바타 ?v=1 · 어워드 캐릭터 ?v=1. data/live.json · Worker 무수정. */

/* v0.1.104: 👑🏆 판매 어워드 — 역대 최고·이달 최고 신기록 중복 표시 제거 (2026-12-30 · 사용자 지시 `"두 개가 중복 되니까 좀 조금 어색하긴 해"` · IMG_6632 곤지암 `판매 어워드` 카드에서 `이달 최고 신기록 66.5 드럼` + `역대 최고 신기록 66.5 드럼` 동시 표시 지적)
     - salesAwardsEvaluate(): 같은 마감일에 `alltime-high`(👑 역대 최고 신기록)가 달성된 날에는 `monthly-high`(🏆 이달 최고 신기록)를 추가하지 않음 — 상위 기록인 👑 역대 최고 1개만 표시(현황 카드·폭죽 팝업 둘 다).
     - `alltime-high` 가 아닌 보통의 `monthly-high` 달성(8일째 이후 · 직전 당월 최고 대비 +5% 이상 · 역대 최고 미달)은 그대로 정상 표시.
     - 다른 어워드(prev-month-100 · streak · daily-big-20 · daily-good-10 · weekday-beat · day-up · 조기 돌파 · 마진 배지) 판정·문구 무수정.
     - 같은 v0.1.104 — 과거 입고 내역 주문량·탱크 번호 보강 (사용자 지시 `"내가 표시한 것처럼 저렇게 정보가 들어가야 되는데 밑에는 하나도 정보가 왜 안 들어간 거야?"` · IMG_6633): notes.md · e-Biz · 하이레벨 검증 기록으로 100% 확인된 data/live.json 보강 — 돌고래 12/27(21434896) `(주문 28,000L)` + `T1` · 12/25(21434899·21434900) 경유·휘발유 각 28,000L 주문 · 경유 T1·T6 / 휘발유 T2·T5 · 12/24(21431954·21431955) 경유·휘발유 각 28,000L 주문 · 경유 T1·T4 / 휘발유 T2·T5 · 곤지암 12/26(21434507·21434509) 경유 24,000L · 등유 4,000L 주문 · 경유 T2·T3 / 등유 T7 (`tanks` + `tanksByFuel`).
     - cleanInboundDesc 복합 표기 지원: `inboundOrderQtyText`(단일 `28,000L 주문` · 같은 값 2개 `각 28,000L 주문` · 다른 값 2개 `경유 24,000·등유 4,000L 주문`) · `inboundTankGroups`/`inboundTankText`(`tanksByFuel` 묶음 → `T1·T6 · T2·T5 분할` / `T2·T3 · T7` · 모든 묶음이 2탱크 이상일 때만 끝에 ` 분할`). 멱등(정리된 문구를 다시 넣어도 동일) · 단순 1유종 형식 무변경 · order 정규화에 `tanksByFuel` 보존.
     - 캐시: APP_VERSION = 'v0.1.104', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.104', styles.css?v=88(내용 무수정) · app.js?v=117 (index.html · gonjiam.html · sw.js APP_SHELL). Worker 무수정. */

/* v0.1.103: 🧹 주문·입금 탭 입고완료 내역 부제 정리 + 탱크 배분 표시 (2026-12-30 · 사용자 지시 `"이것도 필요 없는 정보야"` → `"심지어 위 위에 실출혈량이 있잖아 성남 이만 8000 주문 이렇게만 있으면 됐겠다 밑에 작은 글씨는"` → `"분할 입고 된 거만 아니면은 몇 번 탱크에 들어간 거를 얼마 들어 갔다는 거를 조금만 글씨로 알려 주는 것도 좋을 거 같은 데"` → 정정 `"그거는 정확히 알 수는 없지 정확한 수치는 몇 번째 그 얼마 들어갔다"`)
     - 입고완료 항목 부제에서 실출하량 중복(`실출하량 28,280L`) · 탱크 반영 로그(`06:03~07:03 T2 반영 완료 (21434897)` · `14:03 탱크 반영 완료` · `탱크 반영 완료`) · 주문번호 꼬리 제거.
     - 최종 표시: `성남 · 28,000L 주문 · T2`(단일 탱크) · `성남 · 28,000L 주문 · T1·T6 분할`(분할 입고 — 탱크별 리터는 입고 중 주유로 정확히 알 수 없어 숫자 없이 탱크 번호+`분할`만) · 탱크 정보 없으면 `성남 · 28,000L 주문` / 주문량도 없으면 `성남`. 온산·인천 등 다른 출하지도 동일.
     - 탱크 정보 출처: order.tanks(배열/문자열) · order.note · desc 의 반영 로그 T번호 (`inboundTankIds` · `inboundTankText`).
     - 표시 함수 `cleanInboundDesc(desc, status, order)`(cleanOrderDesc · renderRecentOrders 에서 호출) 전용 — data/live.json 원본 · 다른 상태(보류·입금대기·취소됨·배차대기·출하완료) 문구 무수정.
     - 목록 필터(사용자 지시 `"취소 된 건 보여주지 말고 입고 된 것만 으로 하자 그리고 더 보기로 하면 7일 이상 쌓인 데이터 더 볼 수 있게 하면 좋을 거 같애"`): `취소됨`(취소·cancel) 건 숨김 · 오늘(KST) 포함 최근 7일(오늘~6일 전) + 예정(미래) 건만 기본 노출(`recentOrderDayDiffKst`) · 7일 초과 비취소 건은 목록 아래 `더 보기 (N건)` 버튼(`#recentOrdersMoreBtn`) → 펼치면 `접기` 토글(`recentOrdersShowAll`). data/live.json 원본 보존.
     - 곤지암 동일 적용(사용자 지시 `"아까 삭제하라고 지시한 짜잘한 이런 글들 곤지암 셀프는 삭제 안했어?"`): v0.1.97/98 미니멀 UI 를 돌고래 전용 가드(`!isGonjiamMode() && store.id === 'dolgorae'` · `cleanMarket = !gon`) 제거 → 양 지점 공통 — ① 국제유가 카드: 부제·#msScoreRow 총점·#msAxes 5축·#msTarget 목표재고·#msFoot 안내문 hidden(헤더+4칸+핵심 3줄만) ② 금일 판매량: #intradayAvg 목표 % 박스 숨김 + 초록 바 #intradayBar·4유종만 ③ 일일 판매량 추이: 라벨 `12/29 (화)` 만(유종 필터 `경유 · 12/29 (화)`) + 기간 줄(.sales-hero-period) 제거. gonjiam.html `.ms-score-row` 에 id="msScoreRow" 추가. 곤지암 5탭·큰 글씨·?mode=ops 마진 비노출·어워드는 그대로.
     - 캐시: APP_VERSION = 'v0.1.103', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.103', styles.css?v=87 · app.js?v=116 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.102: 🧹 축하 효과 미리보기 버튼 제거 (2026-12-29 · 사용자 지시 `"이제 돌고래 도 미리 보기 축하했지 미리 보기는 버튼 없애도 되잖아"`)
     - 어워드 정식 오픈(v0.1.101) 이후 — index.html · gonjiam.html 설정 탭 `#awardsSettingCard` 에서 `🎉 축하 효과 미리보기` 버튼(#awardsPreviewBtn) 제거. `🏆 판매 축하 알림·효과` ON/OFF 토글과 설명 한 줄은 그대로.
     - app.js: 미리보기 전용 코드(AWARD_PREVIEW_ITEMS · awardPreview · awardPreviewStop/Show/Next · awardsPreview · 버튼 바인딩) 제거 · showAwardCelebration 에서 미리보기 태그 처리 제거 → 실제 발동 판정 · 폭죽 팝업 · hero/sub 렌더링 · 지점별 dedupe key · `?mode=ops` 보안 가드는 그대로.
     - index.html · gonjiam.html: `#awardsPreviewBtn` · `#awardPreviewTag` 제거. styles.css: `.award-preview-tag` 규칙 제거.
     - 캐시: APP_VERSION = 'v0.1.102', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.102', styles.css?v=86 · app.js?v=115 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.101: 🏆 판매 어워드 · 🎉 폭죽 축하 팝업 · 낮 시간 배지 — 돌고래주유소 + 곤지암셀프 양 지점 정식 오픈 (2026-12-29 · 사용자 지시 `"그래 이제 테스트는 된 거 같애 인제 돌고래 랑 곤지암에 둘 다 정식으로 붙여서 돌려봐"`)
     - 곤지암(gonjiam.html)에도 어워드 DOM 추가: 현황 탭 `#awardCard`(일일 판매량 추이 아래) · 설정 탭 `#awardsSettingCard`(판매 축하 알림·효과 토글 + 미리보기 버튼) · `#awardCelebrate`(사장님, 축하해요! · 확인 · Canvas 컨페티). 곤지암 기존 5탭·큰 글씨 모드·금일 판매량·일일 판매량 추이·국제유가 그대로.
     - 양 지점 독립 판정: `intradayEarlyBeatEvaluate()` · `marginGoodEvaluate()` · `liveAwardsEvaluate()` · `renderAwards()` · `awardsPreview()` 의 돌고래 전용 가드 제거 → `store.id` 가 `dolgorae` / `gonjiam` 이면 각자의 `salesHistory`·`monthlyPnL`·`intradaySales` 로 판정(자료가 없으면 조용히 생략 · 가짜/더미 숫자 없음).
     - 중복 방지 key 지점 분리: `ksj_awards_seen_v1` key 에 지점 ID prefix — `dolgorae:2026-12-29:daily-big-20` · `gonjiam:2026-12-29:daily-big-20`(awardScopedKey). 돌고래는 예전 prefix 없는 key 도 fallback 으로 확인해 중복 폭죽 0건.
     - 권한 가드 유지: 💰 오늘 마진 좋아요! 배지는 `liveMarginAllowed()` 가 true 일 때만(돌고래 · PIN 해제 · 대표 화면). `?mode=ops`(아버님·주시현님) · `?mode=s` · `gonjiam.html` · 지점 전환 곤지암 · PIN 잠금에서는 절대 노출하지 않는다.
     - index.html: 돌고래 ↔ 곤지암 지점 전환에서도 `#awardCard`·`#awardsSettingCard` 가 그 지점 기준으로 보이도록 `.dolgorae-only` 제거(마진 카드는 그대로 돌고래 전용).
     - 캐시: APP_VERSION = 'v0.1.101', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.101', styles.css?v=85(큰 글씨 어워드 보정) · app.js?v=114 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.100: 🎉 돌고래 판매 어워드 축하 팝업 — `오늘 대박!` hero 를 오늘 판매 드럼 수로 · `지난달 기록 돌파!` sub 에 누적 드럼 수 병기 (2026-12-29 · 사용자 지시 `"이건 퍼센트만 나오자나"` · 첨부 IMG_6625)
     - 🎉 오늘 대박!: hero `210.0 드럼`(실제 `curDrums + ' 드럼'` · 에메랄드 `tone: 'emerald'` 유지) / sub `평소 170.0드럼 대비 +23.5%`(실제 `'평소 ' + fmt1(toDrums(usual.avg)) + '드럼 대비 +' + usualPct.toFixed(1) + '%'`) — 미리보기 5/6 와 실제 판정 동일(170.0 × 1.235 = 209.95 ≈ 210.0 드럼).
     - 🏆 지난달 기록 돌파!: hero `101.6%` 유지 / sub `12월 누적 4,750드럼 (○○○ L)`(실제 `N월 누적 ` + `awardDrumCountText(monthSum)` + `드럼 (` + fmt(monthSum) + ` L)` · 당월 누적 L ÷ 200 · 반올림 소수 0~1자리).
     - 다른 4종(역대 최고 · 이달 최고 · 3일 연속 · 마감 전 조기 돌파!)과 v0.1.99까지 확정한 모든 UI·동작 유지. 현황 카드 detail 무변경.
     - 캐시: APP_VERSION = 'v0.1.100', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.100', styles.css?v=84(내용 무수정) · app.js?v=113 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.99: 🎉 어워드 축하 팝업 — 주인공 숫자 `hero` 대왕 강조 + 중복 문구 제거 (2026-12-29 · 사용자 지시 `"역대 최고 신기록 이거는 255 드럼이 중요한 건데 그게 좀 강조가 되야지"` · `"강조가 되는 숫자가 있다면 그걸 강조 해야지"`)
     - 각 어워드 항목을 label(위쪽 작은 제목) · hero(중앙 큰 주인공 숫자 32px · 골드/에메랄드) · sub(아래 보조 한 줄) 3단 구조로 개편.
     - 6종: 👑 역대 최고(`255.4 드럼` / 리터 환산 `L` · `역대 최고!` 중복 삭제) · 🏆 이달 최고(`215.0 드럼` / `이전 최고 대비 +6.4%`) · 🏆 지난달 기록 돌파!(`101.6%` / `12월 누적 ○○○ L`) · 🔥 N일 연속 돌파(`N일 연속` / `지난주 같은 요일 대비 상승`) · 🎉 오늘 대박!(`+23.5%` / `평소 170.0드럼 대비` · 에메랄드) · 🔥 마감 전 조기 돌파!(`185.2 드럼` / `12:40 기준 · 지난주 화요일(181.6드럼) 추월`).
     - AWARD_PREVIEW_ITEMS(미리보기 6종 큐)와 실제 salesAwardsEvaluate() / intradayEarlyBeatEvaluate() 판정 객체 모두 같은 hero · sub 를 채운다(현황 카드용 detail 은 그대로 유지).
     - awardCheerItemsHtml: label → hero → sub 순서로 렌더 · hero 없으면 기존 detail 로 폴백 · `tone: 'emerald'` 는 `.is-emerald`.
     - v0.1.98까지 확정한 동작 유지(확인·Esc 닫힘 · 컨페티 자연 소멸 · 헤드라인 `사장님, 축하해요!` · 낮/밤 게이트 · gonjiam.html 무수정 · 금일 판매량 초록 바 · 국제유가 총점 숨김).
     - 캐시: APP_VERSION = 'v0.1.99', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.99', styles.css?v=83 · app.js?v=112 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.98: 🧹 돌고래주유소(index.html) `🌍 국제유가 · 가격 신호` 카드 — `총점 0점` 뱃지가 포함된 점수 행(`.ms-score-row`) 전체를 hidden 처리 (2026-12-29 · 사용자 지시 `"국제 유가에서 총점 영 점도 삭제해버려"`).
     - 남는 구성: 헤더(`🌍 국제유가 · 가격 신호` + `─ 보합 · 유지`) + 4칸 시세(WTI · 브렌트 · 두바이 · 원/달러) + 핵심 요약 3줄.
     - `#msScoreRow`(index.html 신규 id) hidden + `#msScore` hidden·빈 문자열 · 과거 캐시 HTML(id 없는 경우)는 `#msScore` 부모 행 폴백 · `!isGonjiamStation()` 전용 · 곤지암 무수정 · 뒷단 점수 계산(live.json)은 그대로.
     - 같은 v0.1.98: 돌고래 `⛽ 금일 판매량` 카드 — `목표 XXX.X 드럼 / XX.X%` 우측 박스(`#intradayAvg`)는 계속 숨김, 그 아래 초록 진행 바(`#intradayBar`)만 다시 표시(라벨 없는 게이지 바 · `intradaySameWeekdayTarget()` 기준 너비 그대로). 사용자: `"금일 판매량에서 밑에 그래프 에너지 채워 주는 거는 없으니까 좀 심심하네"`.
     - 캐시: APP_VERSION = 'v0.1.98', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.98', styles.css?v=82 · app.js?v=111 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.97: 🧹 돌고래주유소(index.html) `금일 판매량` 카드 — 우측 상단 목표 % 비교 박스(`목표 XXX.X 드럼 / XX.X% / 전주 ○ 기준`)와
     그 아래 목표 % 진행 바 제거 (2026-12-29 · 사용자 지시 `"금일 판매량에 전주 기준% 카드는 빼 버리자"` + 빨간 동그라미 캡처로 진행 바까지 제거 확정).
     - 판매량 큰 숫자(`XX.X 드럼 (XX,XXX L)`) 바로 아래 유종별 4칸(경유 · 무연 · 고급 · 등유)이 깔끔하게 이어짐 · `#intradaySalesCard.is-clean`.
     - `!isGonjiamMode() && store.id === 'dolgorae'` 에서만 숨김 — gonjiam.html · 곤지암 업장 표시는 기존 그대로(목표 % 박스·진행 바 유지).
     - DOM 요소(#intradayAvg · #intradayBar)는 남겨 두고 hidden 처리 · 어워드 판정(dailySalesHistory 직접 참조) 무영향 · intradaySameWeekdayTarget 등 계산 함수 유지.
     - 같은 v0.1.97: 돌고래 `일일 판매량 추이` 히어로 문구 정리 — 라벨 `최근 일일 판매량 · 전체 · 12/29 (화)` → `12/29 (화)` (유종 필터는 `경유 · 12/29 (화)` 유지) · 리터 아래 기간 줄(`12/28 14:03 → 12/29 14:03`) 제거(store.id === 'dolgorae' 전용 · 곤지암 무수정).
     - 같은 v0.1.97: 돌고래 `🌍 국제유가 · 가격 신호` 카드 다이어트 — 부제(`시범 표시 · 1/9 주평 전환 대비`) · 세부 점수 줄(`유가 −1 · 환율 +1 · 지정학 +2 · 수급 −1 · 국내 −1`) · 초록 뱃지(`목표 재고 2.5~3.0일분`) · 맨 아래 안내문(`업데이트 … · 참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동`) 제거. 헤더 + 우측 신호 뱃지 + 4칸(WTI · 브렌트 · 두바이 · 원/달러) + `총점 X점` 뱃지 + 요약 불릿 3줄만 남김(!isGonjiamStation() 전용 · 곤지암 무수정 · `#marketSignalCard.is-clean`).
     - 캐시: APP_VERSION = 'v0.1.97', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.97', styles.css?v=81 · app.js?v=110 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.96: 🔥 마감 전 조기 돌파! · 💰 오늘 마진 좋아요! — 돌고래 낮 시간(08:00~20:59 KST) 실시간 배지·축하 2종 + 축하 팝업 헤드라인 교체 + 미리보기 6종 순차 큐 (2026-12-29)
     - 낮 시간대(08:00 <= KST hour < 21:00)만 활성 · 밤(21:00~07:59 KST)은 자동 발동·칩 표시 모두 조용히 생략.
     - 🔥 마감 전 조기 돌파!(big · 폭죽 ON · 확인 눌러야 닫힘): 오늘 마감(돌고래 14시) 전 진행 중 누적 판매량(dolgorae.intradaySales.total)이 지난주 같은 요일 마감(date-7, 없으면 어제 마감 date-1)을 넘은 순간.
       · detail 예: `12:40 기준 185.2드럼 · 지난주 화요일(181.6드럼) 추월!` · dedupe key YYYY-MM-DD:intraday-early-beat (하루 1회 자동 발동).
     - 💰 오늘 마진 좋아요!(chip · 폭죽 OFF): 실시간 추정 순마진(dolgorae.liveMargin.weightedMarginPerL) >= 18.0원/L (마진 히스토리가 live.json 에 없어 절대 기준 — README v0.1.96 근거 참조).
       · detail 예: `추정 평균 19.2원/L · 일 약 ○○○원` · 손익 PIN 잠금·간편 보기에서는 표시하지 않음(liveMarginAllowed).
     - v0.1.95 확정 기준(어워드 5종 + 배지 3종 · 확인 버튼·Esc 로만 닫힘 · 설정 토글) 전부 그대로 유지 · gonjiam.html 은 버전·캐시버스터 3줄만.
     - 축하 팝업 헤드라인 `사장님, 대박!` → `사장님, 축하해요!` (사용자 피드백: `오늘 대박!` 과 '대박' 중복).
     - 설정 탭 `🎉 축하 효과 미리보기` → 빅 어워드 6종(역대 최고 · 이달 최고 · 지난달 돌파 · 3일 연속 · 오늘 대박 · 마감 전 조기 돌파)을 `미리보기 1/6` ~ `6/6` 태그로 하나씩 순차 표시 · `확인` 마다 다음 항목 + 새 컨페티 · `6/6` 확인·`Esc` 로 종료 · ksj_awards_seen_v1 미변경(preview:true).
     - 캐시: APP_VERSION = 'v0.1.96', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.96', styles.css?v=80 · app.js?v=109 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.95: 🏆 판매 어워드 최종 확정 기준 적용 (2026-12-29)
     - 사용자 확정 기준: 폭죽 ON(빅 어워드) = 👑 역대 최고 신기록 · 🏆 이달 최고 신기록(초반 유예+쿨다운) · 🏆 지난달 기록 돌파! · 🔥 3일/5일 연속 돌파 · 🎉 오늘 대박!(신규)
       폭죽 OFF(현황 탭 배지 칩) = 📈 어제보다 상승 · 🔥 지난주 같은 요일 돌파 · 💪 기세 좋은 날(신규).
     - 🏆 이달 최고 신기록: 매달 1~7일(day<=7)은 아예 판정하지 않고(초반 유예), 8일째부터 직전 당월 최고치 대비 +5% 이상일 때만 발동(쿨다운 · 살짝 넘은 날은 조용히 기록만 넘김).
     - 🎉 오늘 대박!(big · 폭죽 ON): 오늘 제외 직전 일일 기록(최대 30일 · 최소 7일 표본)의 평소 일평균 대비 +20% 이상. dedupe key YYYY-MM-DD:daily-big-20 · 보조 텍스트 `평소 170.0드럼 대비 +23.5%`.
     - 💪 기세 좋은 날(chip · 폭죽 OFF): 같은 평소 일평균 대비 +10% 이상 ~ +20% 미만 (+20% 이상은 🎉 오늘 대박!으로 승격해 중복 표시 안 함).
     - 기존 확정 동작 유지: prev-month-50 없음 · #awardCelebrate 는 확인 버튼(·Esc)으로만 닫힘 · 설정 탭 토글/미리보기 유지 · gonjiam.html 5탭·동작 무변경.
     - 캐시: APP_VERSION = 'v0.1.95', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.95', styles.css?v=79 · app.js?v=108 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.94: 🎉 축하 팝업 확인 버튼 고정 — 자동 종료 제거, 확인 버튼(·Esc)으로만 닫힘 (2026-12-29)
     - 사용자 지시: "폭죽 터지는 거 좋은데 그냥 사라지니까 어리둥절 하고 사라진 거 같애 확인을 눌러야지 사라지는 걸로 바꿨으면 좋겠어"
     - #awardCelebrate 자동 종료 타이머(3.8초 setTimeout → awardClose) 제거 · 오버레이 배경 탭 닫기도 제거 → 닫힘은 #awardCloseBtn(확인) 클릭 · Esc 키만.
     - Canvas 컨페티 파티클은 각자 ttl(2.2~3.6초)이 끝나면 자연스럽게 사라지고, 파티클·예약 버스트가 모두 끝나면 requestAnimationFrame 루프를 스스로 멈춰 캔버스를 비운다(CPU 절약). 말풍선 카드는 확인 버튼을 누를 때까지 그대로 유지.
     - 미리보기(preview:true)와 실제 자동 발동 모두 동일 동작. gonjiam.html · 곤지암 5탭·동작 무변경.
     - 판매 어워드 규정 정정(사용자 피드백): "전월 판매량 50% 돌파는 시기에 따라 다르잖아. 50%를 언제 돌파하느냐에 따라 기분이 좋고 안 좋을 수 있는데" → prev-month-50 어워드 완전 제거 · prev-month-100(전월 판매량 100% 돌파)만 빅 어워드로 유지 — 문구는 제목 `지난달 기록 돌파!` · 아이콘 🏆 (보조 텍스트 `N월 누적 XXX,XXX L · N%` 유지). 현 실데이터(전월 100% 미만)는 어워드 0건 → 현황 #awardCard 숨김(미리보기는 기본 축하 문구로 정상 동작).
     - 캐시: APP_VERSION = 'v0.1.94', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.94', styles.css?v=78 · app.js?v=107 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.93: 🏆 판매 어워드 · 🎉 축하(컨페티) 효과 — 돌고래주유소 전용 시범 (2026-12-29)
     - 사용자 의도: "오늘 어제 보다 더 많이 팔았다 하면 푸시알림으로 축하합니다 ... 이번 달 최고 매출 달성 빠빵 하고 뭔가가 터진다 ... 앱에 들어가면 축하해 준다" → "그래 돌고래 먼저 1번 해 보자"
     - 데이터: data/live.json dolgorae.dailySalesHistory(일일 판매량 L) + dolgorae.monthlyPnL(전월 판매량 volume)만으로 판정. 비교 자료가 없는 항목은 조용히 생략(가짜·더미 수치 없음).
     - 일상 달성(chip): 🔥 지난주 같은 요일 돌파 · 📈 어제보다 +N.N 드럼
     - 빅 어워드(big · 폭죽 발동): 🏆 이달 일일 최고 신기록 · 👑 역대 최고 신기록 · 🔥 3일/5일 연속 돌파 · 🎯 당월 누적 전월 판매량 50%/100% 돌파
     - 현황 탭 #awardCard(돌고래 전용 · .dolgorae-only) + Canvas 컨페티 오버레이(#awardCelebrate · 김소장 말풍선 icons/header-avatar.png · 3.8초 자동 종료 · 탭/버튼 닫기)
     - 중복 방지: localStorage ksj_awards_seen_v1 에 발동 award key(예: 2026-12-29:monthly-high · 2026-12:prev-month-50) 저장 → 동일 기록 딱 1회 자동 발동. 미리보기(preview)는 저장 안 함.
     - 설정 탭 #awardsSettingCard: 판매 축하 알림·효과 ON/OFF(#awardsToggle · ksj_awards_enabled_v1 · 기본 ON) + 🎉 축하 효과 미리보기(#awardsPreviewBtn)
     - gonjiam.html · 곤지암 5탭·동작 무변경(마크업 없음 → 앱은 곤지암에서 비노출).
     - 캐시: APP_VERSION = 'v0.1.93', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.93', styles.css?v=77 · app.js?v=106 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.92: 🧹 돌고래주유소 CCTV 탭·설정 카드·관련 로직 전부 제거 → 하단 4탭 (현황 | 주문·입금 | 손익·지출 | 설정)
     - 사용자 결정: "CCTV 별로인거 같애 그냥 KT텔레캅 토탈 앱으로 보면 마음대로 조절 할 수 있고 더 좋은 거 같애" → CCTV 기능 철수.
     - index.html: 하단 `CCTV` 탭 버튼 · `#tab-cctv` 패널 · 설정 탭 `#cctvSettingsCard`(📹 CCTV 주소 설정) 삭제. 업무지시 패널은 gonjiam.html 공용이라 종전처럼 숨김 유지.
     - app.js: CCTV_API_URL · cctv* 상태/함수/리스너 · initCctv · activateTab 의 cctv/설정 탭 fetch 훅 · cctvFitPanel 호출 제거 → /api/cctv/url 호출 0건.
     - styles.css: .cctv-* 전용 스타일 전부 삭제. gonjiam.html 은 5탭(업무지시 포함) 그대로.
     - 캐시: APP_VERSION = 'v0.1.92', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.92', styles.css?v=76 · app.js?v=105 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.91: 🔗 CCTV 주소 자동 연동 — Worker v20 GET /api/cctv/url?station=dolgorae
     - CCTV 탭 활성화 · 새로고침 버튼 · 설정 탭 진입 · 앱 시작 시 Worker 를 비동기 조회(fetch cache:'no-store')해 최신 주소를 가져온다.
     - 우선순위: ① 설정 탭에서 직접 입력 저장한 주소(localStorage ksj_cctv_url_dolgorae) > ② Worker 응답 streamUrl(없으면 url + /stream.html?src= + stream) > ③ 기본값 trycloudflare(Worker 실패·오프라인·url:null 폴백).
     - 설정 카드 `📹 CCTV 주소 설정`: 안내 `PC 재부팅 후에도 최신 주소를 자동으로 가져와요.` · 모드 뱃지(자동 연동 중 / 직접 입력) · 현재 적용 주소 · `자동 연동` 버튼(수동 저장 지우고 Worker 최신 주소로 즉시 복귀).
     - 캐시: APP_VERSION = 'v0.1.91', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.91', styles.css?v=75 · app.js?v=104 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.90: 📹 돌고래주유소 실시간 CCTV 전용 탭 (go2rtc PC 화면 중계 · trycloudflare 임시 터널)
     - index.html(대표님 화면): 하단 4번째 탭 `업무지시` → `CCTV` 로 교체(현황|주문·입금|손익·지출|CCTV|설정). 업무지시 패널·JS 로직은 gonjiam.html 과 공용이라 그대로 보존. gonjiam.html 은 기존 `업무지시` 탭 그대로(미노출).
     - `CCTV` 탭을 누를 때(activateTab('cctv'))만 iframe 생성 · 다른 탭으로 옮기면 src 를 about:blank 로 비우고 제거해 스트림을 즉시 끊는다. sessionStorage 탭 기억값에는 'cctv' 를 저장하지 않는다(앱을 다시 열 때 자동 로드 금지).
     - 스트림 URL = {base}/stream.html?src=screen · 기본값 https://fares-reliability-venice-acquire.trycloudflare.com · 기기별 localStorage 'ksj_cctv_url_dolgorae' 에 저장.
     - 설정 탭 `📹 CCTV 주소 설정` — 입력 주소는 끝의 `/` · `/stream.html?...` 경로를 떼고 base origin 으로 정규화(http/https 만 허용).
     - 캐시: APP_VERSION = 'v0.1.90', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.90', styles.css?v=74 · app.js?v=103 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.89: 🟢 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 색상 → A안 · S-OIL 에메랄드 그린 (사용자 확정 — 시안 downloads/pill_color_mockups_390.png)
     - styles.css: 라이트(초록 헤더 #006B3F 위) 배경 rgba(6, 78, 59, 0.55) · 테두리 1px solid rgba(110, 231, 183, 0.55) · 글씨 #ecfdf5 (종전 흰 반투명 rgba(255,255,255,.16) / rgba(255,255,255,.34) / #f0fdf4).
     - 다크(슬레이트 헤더 #0f172a 위): 배경 #0f4c36 · 테두리 1px solid #2dd494 · 글씨 #d1fae5 (종전 rgba(224,242,254,.12) / .30 / #e0f2fe).
     - 크기·패딩·레이아웃은 v0.1.88 그대로 (기본 14px · 곤지암 14.5px · 큰 글씨 15.5px · ≤420px 13px).
     - 캐시: APP_VERSION = 'v0.1.89', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.89', styles.css?v=73 · app.js?v=102 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.88: ✨ 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 한 단계 확대 (사용자 지시 "조금 더 키워 주면 좋을 거 같은 데 각자의 주유소 명의 너무 작은 거 보다는")
     - styles.css: .brand-station-pill 기본 14px · 700 · 4px 12px (종전 12px · 3px 10px) · 곤지암(gonjiam.html — 상단 지점 토글 없음) 14.5px · 4.5px 12px · html.font-large 15.5px · 4.5px 12px.
     - ≤420px 모바일(.has-station-switch 포함): 캡슐 13px · 3.5px 10px (종전 11px · 2px 8px) · html.font-large + 지점 토글 13px · 제목 22px — 375px·390px 한 줄 유지.
     - 캐시: APP_VERSION = 'v0.1.88', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.88', styles.css?v=72 · app.js?v=101 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.87: ✨ 상단 헤더 `● 온라인` 뱃지 제거 · 지점명 부제 → 타이틀 오른쪽 같은 줄 라운드 캡슐 뱃지(B안) (사용자 확정 "너무 주유소 이름이 너무 작아서 우측에 온라인이라는 거 없애도 되잖아" + "B안")
     - index.html · gonjiam.html: 헤더 .net-pill(#netPill/#netText — ● 온라인) 삭제 · .brand-text 안 <h1>김소장 AI</h1> 오른쪽에 <span class="brand-station-pill" id="brandStoreName"> (돌고래주유소 / 곤지암셀프) 같은 가로 줄 배치.
     - app.js: updateNet() 과 online/offline 리스너 · 시작 시 updateNet() 호출 삭제(온라인 상태 뱃지 미사용 — 남은 실시간 동기화 online 리스너는 유지). stationSubtitle()/renderStationSubtitle() 는 그대로 #brandStoreName 텍스트 갱신.
     - styles.css: .net-pill 계열 삭제 · .brand-text flex row · .brand-station-pill 캡슐(12px·700·3px 10px·999px·반투명 배경+테두리+밝은 글씨, 다크 #e0f2fe) · ≤420px 11px/2px 8px · html.font-large 13px · 375px+큰 글씨+지점 토글 22px/12px.
     - 캐시: APP_VERSION = 'v0.1.87', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.87', styles.css?v=71 · app.js?v=100 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.86: 🏷️ 본문 업장 배너(#storeBanner) 제거 · 상단 헤더 타이틀 아래 작은 지점명 부제 표시 (사용자 지시 "배너 아예 없애고 위에 김 소장 AI 밑에 쪼꼬맣게 돌고래 주유소 라고 쓸래 차라리 곤지암은 곤지암 셀프 라고 쓰고")
     - index.html · gonjiam.html: <div class="store-banner" id="storeBanner"> ⛽ + 업장명 삭제 · 헤더 .brand-text 의 <h1>김소장 AI</h1> 바로 아래 <p class="brand-sub" id="brandStoreName"> 추가 (돌고래주유소 / 곤지암셀프).
     - app.js: renderStoreBanner() → renderStationSubtitle(store) 로 정리 — store.id 'gonjiam' → '곤지암셀프', 'dolgorae' → '돌고래주유소', 새 업장은 store.name. #storeName/#storeBanner 참조 제거. 지점 전환 토글(#stationSwitch)은 그대로.
     - styles.css: .store-banner/.store-badge/.store-name 삭제 · .brand-sub (11.5px · 민트-그레이 · 한 줄 ellipsis · 헤더 배경 대비).
     - 캐시: APP_VERSION = 'v0.1.86', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.86', styles.css?v=70 · app.js?v=99 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.85: 🧹 상단 업장 배너 정리 — `현재 업장` 라벨 · `실측 데이터` 배지 · 오른쪽 `업장 전환 ›` 제거 (사용자 지시 IMG_6556 "전환 버튼도 빼버려 위에 오른쪽 상단에 버튼으로 있잖아 어차피 업장 전환 하는 거")
     - index.html · gonjiam.html: 업장 배너를 <button> → 정적 <div class="store-banner" id="storeBanner"> 로 바꾸고 안을 `⛽ + 업장명(#storeName)` 한 줄만 둔다. .store-eyebrow · #storeTag(실측 데이터/샘플 템플릿) · .store-switch 삭제.
     - app.js: renderStoreBanner() 는 업장명만 반영(#storeTag · #storeMeta 갱신 코드 삭제) · 배너 클릭 리스너(#storeSheet 열기) 삭제 — 전환은 상단 헤더 [돌고래 | 곤지암] 토글이 담당 · applyGonjiamUi() 의 .store-switch 숨김 코드 삭제.
     - styles.css: .store-banner 를 justify-content: center 한 줄 정적 배너로 정리(커서·눌림 효과 제거) · .store-info/.store-eyebrow/.store-switch/.store-meta 및 곤지암 전용 숨김 규칙 삭제. 상단 헤더 전환 스위처(#stationSwitch) · 업장 데이터/전환 로직(setActiveStation · switchStore) · 업장 선택 시트(#storeSheet) 마크업은 그대로 유지.
     - 캐시: APP_VERSION = 'v0.1.85', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.85', styles.css?v=69 · app.js?v=98 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.84: 🧹 설정 탭 `테스트 데이터 초기화` 버튼(#resetDataBtn) 제거 — 사용자 지시 "초기화 버튼 없애는 게 나을 거 같은 데 초기화 시킬 일이 없잖아"
     - index.html · gonjiam.html: 설정 탭 `화면 · 앱 정보` 카드의 #resetDataBtn 버튼 삭제.
     - app.js: #resetDataBtn 클릭 리스너(테스트 데이터 초기화 핸들러 · 이제 안 쓰는 pnlPinRemove) 삭제 · applyGonjiamUi() 의 `이 기기 데이터 초기화` 텍스트 덮어쓰기 삭제 · 손익 비밀번호 잠금 화면 안내문에서 없어진 초기화 경로 문구 정리.
     - manual.html: 데이터 초기화 버튼을 안내하던 FAQ 2곳 정리. 다른 설정(손익 비밀번호 · Face ID · 푸시 · 화면 테마 · 글자 크기 · 튜토리얼)은 그대로.
     - 캐시: APP_VERSION = 'v0.1.84', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.84', app.js?v=97 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=68 · data/live.json · Worker 무수정. */

/* v0.1.83: 🌙 설정 탭 화면 테마 3단 — [라이트 | 밤낮 자동 | 다크]
     - 기기별 localStorage `ksj_theme_mode`(기본 'light' — 기존 어머님·가족 화면 그대로).
       · 'light' → <html data-theme="light"> · 'dark' → <html data-theme="dark">
       · 'auto' → 한국 시각(Asia/Seoul, UTC+9 고정) 기준 06:00 <= 시 < 18:00 라이트 · 18:00~06:00 다크.
         1분마다 재점검(setInterval 60초) + 화면 복귀 시 재적용 → 06:00 / 18:00 경계에서 실시간 전환.
     - index.html · gonjiam.html <head> 인라인 스크립트가 같은 규칙으로 첫 페인트 전에 적용(FOUC 없음).
     - 기존 상태 저장본(state.theme === 'dark')만 ksj_theme_mode 가 없을 때 다크로 이어 받는다.
     - 검증용 헬퍼: ksjThemeModeNormalize · ksjSeoulHour · ksjResolveTheme · ksjThemeModeRead · ksjThemeModeWrite · applyTheme · initTheme.
     - 캐시: APP_VERSION = 'v0.1.83', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.83', app.js?v=96, styles.css?v=68 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.82: ✏️ 입고확인 문구 단순화 — `탱크 약 +N L 반영 (실출하 확인 전)` → `탱크 입고 확인 (실출하 확인 전)`
     - 주문 제목에 이미 주문량(`28,000L`)이 있어 탱크 실측 차이 숫자(`+27,674 L`)가 "왜 덜 들어왔지?" 혼란을 준다는 피드백.
     - `autoReceiveDesc()` 반환 문구만 변경(함수 시그니처 유지). 배지 `입고확인` · 매칭 로직 · Worker · data/live.json 무수정.
     - 캐시: APP_VERSION = 'v0.1.82', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.82', app.js?v=95 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=67 무수정. */

/* v0.1.81: ⚡ 10분 자동 입고확인 배지 — Worker v18 `hilevel:latest.autoDeliveries` 연동
     - Worker `syncHilevel` 이 10분마다 하이레벨 탱크에서 직전 정상값 대비 +5,000 L 이상 급증을 감지해
       `autoDeliveries: [{station, fuel, date, detectedAt, deltaLiters, tanks}]` 를 hilevel:latest 안에 기록한다(AI 사용량 0 · 별도 KV 쓰기 0).
     - `applyHilevelLatest()` → `applyHilevelAutoDeliveries()` 가 GET /api/hilevel/latest 의 autoDeliveries 를 지점별로 store.autoDeliveries 에 반영.
     - `renderRecentOrders()`: `주문·입금` 탭 `최근 주문 · 입고 대조` 카드에서 상태가 **배차대기/출하대기**인 주문이
       같은 날짜(M/D)·같은 유종의 autoDeliveries 와 매칭되면 배지를 **`입고확인`(초록 `tag-ok`)** 으로,
       설명 줄을 **`탱크 약 +27,700 L 반영 (실출하 확인 전)`** 으로 바꿔 표시한다.
       → live.json 이 그 주문을 `입고완료` + 정확한 실출하량으로 갱신하면 기존 표시가 그대로 우선한다(대기 상태에서만 전환).
     - `autoOrderFuels()` · `autoOrderMonthDay()` · `autoReceiveMatch()` · `autoReceiveDesc()` · `normalizeAutoDeliveries()` 신설.
     - defaultDolgorae/gonjiam·loadState 에 `autoDeliveries: []` 기본값.
     - 캐시: APP_VERSION = 'v0.1.81', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.81', app.js?v=94 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=67 · data/live.json 무수정. */

/* v0.1.80: 🧹 설정 탭 → 푸시 알림 카드에서 `테스트 알림 보내기` 버튼(#pushTestBtn) · onPushTestClick 핸들러 · 관련 안내 문구 제거 — 일반 사용자에게는 `알림 켜기 / 알림 끄기` 토글과 상태 표시만 남긴다.
     - index.html · gonjiam.html: #pushTestBtn 버튼 삭제 · manual.html 의 테스트 알림 안내 삭제 · 알림을 켠 직후 toast `알림을 켰어요!` 로 변경.
     - 알림 구독/해제(POST /api/push/subscribe · /api/push/unsubscribe) 로직은 그대로 유지. Worker `/api/admin/push` · `/api/push/test` 엔드포인트는 무수정.
     - 캐시: APP_VERSION = 'v0.1.80', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.80', app.js?v=93 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=67 · data/live.json · Worker 무수정. */

/* v0.1.79: ⛽ 현황 카드 2개(금일 판매량 · 일일 판매량 추이)의 `7일 평균` 기준 → `전주 같은 요일` → `최근 4주 같은 요일 평균` 자동 전환으로 통일 (2026-12-28 사용자 확정 “그런 게 맞는 거 같애”)
     - v0.1.77 헬퍼 salesPrevSameWeekday() · salesWeekdayCompare() 그대로 재사용.
     - ⛽ 금일 판매량 카드 오른쪽 박스 & 진행률 바(intradaySameWeekdayTarget): 진행 중 영업일의 마감 예정일(baseAt + 1일) 요일과 같은 과거 마감 일자 최신순 최대 4개.
       · 0개(곤지암 초기) → 기존 intradayAvgInfo() `7일 일평균` 폴백 · 1~3개 → `목표 170.0 드럼` + 작은 보조 라벨 `전주 월 기준` · 4개 이상 → `4주 월 평균 기준`. %·막대 게이지도 같은 목표 기준.
     - 일일 판매량 추이 히어로 오른쪽 박스: `전주 일 대비` / `−31.7 드럼 · −17.9%` (그 날짜의 요일 자동) · 4개 이상이면 `4주 일 평균` · 0개면 `—`.
     - index.html·gonjiam.html: #salesHeroDeltaLabel id · #intradayAvgSub 작은 보조 라벨 추가. styles.css: .intraday-avg-sub.
     - 캐시: APP_VERSION = 'v0.1.79', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.79', app.js?v=92 · styles.css?v=67 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.78: 📊 주간 수급보고 완료 팝업·이력 모달에 `판매량 분석 요약` 박스(#rnInsights) 추가 — Worker reportNotice.insights(문자열 배열) 전용
     - 위치: 기초·총 입하·기말 3칸(rnKpis) 아래 · `제출 … KST`(rnSubmitted) 위. `index.html` · `gonjiam.html` 모두 `<div id="rnInsights" class="rn-insights" hidden></div>`.
     - `openReportNoticeModal()`: `n.insights`가 배열이고 빈 줄을 뺀 항목이 1개 이상일 때만 표시(없거나 빈 배열 → hidden·innerHTML 비움) — 최대 4줄.
       헤더 `📊 판매량 분석 요약` + 불릿 리스트. 기존 표시 규칙 유지: 전용 보기(?mode=s) 금지 단어는 reportSimpleTxt로 거르고, 유종 이름은 shortFuelLabel로 2글자(경유·무연·고급·등유) 통일.
     - v0.1.75 원칙 유지: `※ … 요약으로 정리했어요.` note 계속 숨김 · 사업자번호 괄호 제거 · `제출 2026-12-28 11:02 KST` 유지.
     - Worker `normalizeReportNotice()`에 `insights` 배열 저장 추가(v15 · 최대 6개×220자) — `POST /api/admin/set-report-notice`로 52주차 reportNotice에 3줄 반영.
     - styles.css: 라이트 모드용 차분한 연한 카드 `.rn-insights`·`.rn-insights-head`·`.rn-insights-list` 추가.
     - 캐시: APP_VERSION = 'v0.1.78', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.78', app.js?v=91 · styles.css?v=66 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json 무수정. */

/* v0.1.77: 📊 일일 판매량 전체 내역 모달 비교 기준 — `7일 평균 대비` → 같은 요일 대비(전주 같은 요일, 4주 쌓이면 최근 4주 같은 요일 평균으로 자동 전환)
     - 2026-12-28 사용자 지시(IMG_6460): “7일 평균 대비는 그닥 도움이 안 되는 거 같애… 주말에 많이 팔리고 월요일엔 적게 팔리고… 지난주에 같은 날 대비 +-가 오히려 의미 있는 수치… 나중에 4주 쌓이면 앞으로 4주치 평균으로만”.
     - `salesPrevSameWeekday()`·`salesWeekdayCompare()`·`salesAllRowHtml()` 신설 — 해당 날짜(D) 이전 날짜 중 요일(getDay)이 같은 기록을 최신순 최대 4개 수집(전체·유종별 경유/무연/고급/등유 필터 모두 동일 적용).
       · 0개 → `—` · 1~3개 → `전주 같은 요일`(가장 최근 1개) · 4개 이상 → `최근 4개(4주) 평균`. 표시는 기존 `+N.N 드럼 / +X.X%`(빨강)·`−N.N 드럼 / −X.X%`(파랑) 그대로, 행마다 작은 `전주 대비` / `4주 평균` 서브 라벨 + 툴팁.
     - 컬럼 헤더(`#salesAllHeadDelta`, index.html · gonjiam.html) 자동 전환: 표시 행 중 하나라도 4주 평균을 쓰면 `4주 요일 평균`, 아니면 `전주 같은 요일`.
     - 캐시: APP_VERSION = 'v0.1.77', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.77', app.js?v=90 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=65 · data/live.json · Worker 무수정. */

/* v0.1.76: 🎩 사용자 호칭 `사장님` 통일 (2026-12-28 사용자 지시 — 김소장 AI를 쓰는 모든 유저는 예외 없이 무조건 `사장님`)
     - 업무지시 탭 카드의 발신자 표시를 모든 모드에서 `사장님`으로 통일 — `chatSenderLabel()` 신설, `ordersRender()`에서 `m.sender` 대신 표시.
     - 서버 전송·저장용 발신자 식별자(`chatSender()` 반환값: 대표님 · 안소현님 · 어머님(곤지암) · 아버님(곤지암) · 주시현님(곤지암))은 Worker `CHAT_SENDERS` 허용 목록·관리 구분용이므로 그대로 둔다(실제 로직 무수정).
     - manual.html 사용자 안내 문구의 `어머니` 호칭 정리(`사장님` 또는 중립 표현). 주석·권한·모드 키(`owner`/`ops`/`s`)·`data/live.json`·Worker 무수정.
     - 캐시: APP_VERSION = 'v0.1.76', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.76', app.js?v=89 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css?v=64 · data/live.json · Worker 무수정. */

/* v0.1.75: 주간 유류 수급보고 완료 팝업 상단 중복 문구 정리 + 안내 문구 다이어트
     - 배지: `📊 주간 유류 수급보고 완료` 반복 → 지점명 `돌고래`(곤지암은 `곤지암`)만 (아이콘 유지).
     - 제목: `{week}주차 유류 수급보고 완료` (예: `52주차 유류 수급보고 완료`).
     - 부제(rnPeriod): 앞 `52주차 · ` 중복 제거 → `{period}` (예: `2026-12-21 ~ 12-27`).
     - 요약 박스(rnSummary): `(사업자번호 610-85-02516 통일)` 같은 사업자번호 괄호 문구는 렌더링 단계에서 제거 → `oilreport.or.kr 제출·상세 검증 완료`.
     - 하단 `※ 52주차 실제 보고 내용 · 날짜별 입고 내역은 요약으로 정리했어요.`(note) 삭제 · `제출 2026-12-28 11:02 KST`(submittedAt) 유지.
     - 표·숫자·이력·`확인 (닫기)` 버튼 그대로. 캐시: APP_VERSION = 'v0.1.75', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.75', app.js?v=88 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css · data/live.json · Worker 무수정. */

/* v0.1.74: 보류주문 0건일 때 빨간 `입금 필요` 경고 제거 — 차분한 초록 톤 `입금할 금액 없음` (+ `보류주문 0건 · 기존 채권잔액 {ar}원`)
     - 돌고래·곤지암 공통: store.recentOrders(live.json orders)에서 상태가 `보류`·`입금대기`인 실제 보류주문만 집계(취소됨·입고완료 제외).
       돌고래는 Worker pendingOrder(status=held)·unpaidAlert(활성)도 보류/미입금 신호로 본다(곤지암에는 섞지 않음).
     - 보류주문 1건 이상 또는 unpaidAlert 활성 → 기존 그대로 빨간 배너 `⚠️ 입금 필요: {amount}원 · {due} 전`(금액은 계산기 값·서버 알림·보류주문 desc 의 입금액 중 큰 값).
     - 보류주문 0건 → 빨간 배경/글씨/⚠️ 제거, `.alert-banner.is-calm`(초록 톤) · `✓ 입금할 금액 없음` + 작은 부제 `보류주문 0건 · 기존 채권잔액 {ar}원`. 권한 숨김 규칙(손익 비밀번호·?mode=s/ops)은 그대로.
     - 캐시: APP_VERSION = 'v0.1.74', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.74', app.js?v=87 · styles.css?v=64 (index.html · gonjiam.html · sw.js APP_SHELL). data/live.json · Worker 무수정. */

/* v0.1.73: 카드 제목 워딩 `⛽ 금일 현재까지 판매량` → `⛽ 금일 판매량` (돌고래 index.html 117행 · 곤지암 gonjiam.html 112행, 2026-12-28 사용자 지시)
     - 캐시: APP_VERSION = 'v0.1.73', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.73', app.js?v=86 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css · data/live.json · Worker 무수정. */

/* v0.1.72: 🔔 푸시 알림 클릭 팝업 수정 — iOS 홈 화면 PWA(Safari) 에서 알림을 누르면 `?action=price-advice` 팝업 없이 앱만 열리던 버그
     - 원인: sw.js notificationclick 이 이미 열린 창에 client.focus() 후 focused.navigate(targetUrl) 만 호출 → iOS 는 WindowClient.navigate() 미지원·조용한 실패
     - sw.js: 열린 창에 postMessage({ type: 'kimsojang-open-url', url }) 를 먼저 보내고 focus. navigate(targetUrl) 는 index.html ↔ gonjiam.html 처럼 페이지 자체가 다를 때만 시도. 열린 창이 없으면 기존대로 openWindow(targetUrl)
     - app.js: navigator.serviceWorker message 리스너에 kimsojang-open-url 분기 추가 → handleServiceWorkerOpenUrl(url)
       · action=price-advice → priceAdviceDeepLinkPending = true · syncPriceAdviceModal() (오늘 이미 봤어도 seen 무시, live.json 로드 전이면 로드 후 열림)
       · action=order-confirm → !isGonjiamStation() 이면 주문 탭 전환 + 대기 주문 있으면 주문 확인 팝업 (openOrderConfirmFromPush)
       · chat=1 → 업무지시 탭 전환 (activateTab('orders'))
       · 다른 페이지(돌고래 ↔ 곤지암)면 그 주소로 이동 (sw.js navigate 가 실패해도 350ms 뒤 직접 location.assign)
     - 캐시: APP_VERSION = 'v0.1.72', sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.72', app.js?v=85 (index.html · gonjiam.html · sw.js APP_SHELL). styles.css · data/live.json · Worker 무수정. */

/* v0.1.71: 🔄 무인 자동 업데이트 — 앱을 껐다 켜지 않아도 새 배포가 자동 반영
     - sw.js: install skipWaiting · activate clients.claim + 옛 캐시 삭제 · HTML(navigation)·app.js·styles.css·data/live.json 은 network-first(no-store, 오프라인일 때만 캐시 폴백)
     - app.js: register('./sw.js', { updateViaCache: 'none' }) · 시작/visibilitychange(포그라운드 복귀)/30분 주기 reg.update() · reg.waiting → SKIP_WAITING
     - controllerchange: 첫 설치(이전 컨트롤러 없음)는 리로드 안 함 · 입력 중(input/textarea 값 있음)은 blur 후 · sessionStorage 10초 가드 뒤 자동 location.reload()
     - 팝업·배너 없음. UI·권한 가드·data/live.json 무수정. */

/* v0.1.70: 💰 실시간 추정 마진 카드 — 대표 모드(전체 보기 · PIN 해제) 전용
     - data/live.json dolgorae.liveMargin / gonjiam.liveMargin (tools/price_learn.py 가 유가 스냅샷·live.json 만으로 무인 갱신)
       계산식: 판매가(오피넷 실시간) − 최근 사입가(S-OIL 13·14차 공급단가 · e-Biz/매입원장 실측) − 판매가 × 0.014593
       (cardFee 1.4593% · 돌고래 무연 15.2 · 경유 16.4 · 가중 15.9원/L · 일 추정 수익 ○○○원 — 12/27 18:15 기준)
     - 현황 탭 '오피넷 주변 유가' 카드 아래에 컴팩트 카드 1장(#liveMarginCard): 큰 숫자(평균 원/L 추정 순마진 · 일 추정 수익),
       무연·경유 칩 2개, '카드수수료 1.46% 반영 · 사입가 기준' 한 줄. 버튼·수동 입력·자동 학습 문구 없음(무인 학습은 백엔드에서만 동작).
     - 권한 가드: ?mode=s(안소현님) · ?mode=ops(운영) · 곤지암(gonjiam.html · station-gonjiam) · PIN 잠금 상태에서는
       카드를 hidden 처리하고 innerHTML 도 비워 숫자가 DOM에 남지 않는다. PIN 해제(손익 탭 통과) 시에만 다시 그린다.
     - data/live.json 의 다른 필드 · Worker · KV · 가격 제안 팝업은 그대로. */

/* v0.1.68: 🌍 국제유가 · 가격 신호 카드 — 핵심 3줄만 남기고 요약 문단(summary) 없앰
     - data/live.json marketSignal: summary "" · drivers 3줄(한 줄 핵심 포인트)로 간결화(숫자·점수·가격·history 무수정).
     - renderMarketSignal(): summary 가 빈 문자열이면 #msSummary 를 hidden 처리(빈 <p> 여백 없음) — 기존 조건부 숨김 그대로.
     - styles.css: .ms-drivers 불릿 간격·글씨 크기·색을 올려 390px에서 3줄이 한 줄씩 읽히게 정리. */

/* v0.1.66: 🔔 가격 제안 푸시 딥링크 — 푸시 알림을 누르면 오늘 이미 닫았어도 💡 오늘의 가격 제안 팝업을 바로 연다
     - 딥링크: 돌고래 `./?action=price-advice` · 곤지암 `./gonjiam.html?action=price-advice` (유가 모니터링 09:12 푸시)
     - 앱 진입 후 live.json 로드 → syncPriceAdviceModal() 에서 `?action=price-advice` 가 있으면
       `ksj_price_advice_seen_date_*`(오늘 이미 봄)를 무시하고 현재 지점의 openPriceAdviceModal({ auto: false }) 를 연다(돌고래·곤지암 공통).
     - 팝업을 연 뒤 history.replaceState 로 URL 에서 action=price-advice 만 제거(mode·u·station·tab 등 다른 쿼리 보존) → 새로고침 시 다시 안 뜸.
     - data/live.json · Worker · KV 무수정. */

/* v0.1.65: 🧹 현황 탭 '일일 판매량 추이' 카드 안 '일자별 판매량 최근 7일 · 1드럼 = 200L' 표 제거
     - 제거: index.html·gonjiam.html 양쪽의 h3.sub-title '일자별 판매량' + .sales-list(#salesHeadQty · #salesRows)
     - 유지: 일일 판매량 추이 막대 그래프(#salesChart) · 히어로 · 3칸 요약 · 유종 필터 · '전체 보기 ›' 모달(#salesAllModal, 전체 기간 일자별 내역)
     - renderSales(): 제거된 표 대신 과거 캐시 HTML 에 남아 있는 마크업(일자별 판매량 h3 + .sales-list)을 만나면 지운다.
     - data/live.json · Worker · KV · priceAdvice · monthlyPnL 무수정. */

/* v0.1.64: 🧹 설정 탭 내부 항목 제거 — 사용자에게 필요 없는 백엔드/운영 카드를 index.html·gonjiam.html 양쪽에서 삭제
     - 제거: 계정 연결 상태(#connList·#syncTime) · 주문 규칙·시간 그룹 헤더 · 매일 자동 스케줄(#timelineDaily·#timelinePeriodic)
       · 업장 시간 설정(setCutoff·setArrival·setChecks·setPriceAm·setPricePm) · 자동주문 규칙(rule*) · 자동화 연동 안내
     - 남김: 푸시 알림 · 손익 비밀번호(PIN/생체인증) · 직원·PIN 관리 · 사용 설명서/글자 크기(곤지암) · 화면 테마·앱 정보·데이터 초기화
     - store.rules · store.settings 기본값과 계산 로직(localStorage 저장값)은 그대로 두고, 제거한 DOM을 참조하는 함수·바인딩은 null-safe 가드로 건너뛴다.
     - data/live.json · Worker · KV · scheduled-actions 무수정. */

/* v0.1.63: 💡 오늘의 가격 제안 팝업 — 한 줄 가격 + 2~3줄 핵심 팩트 · 돌고래/곤지암 분리 · 전체 공개
     - data/live.json dolgorae.priceAdvice / gonjiam.priceAdvice (매일 09:12 유가 모니터링이 갱신)를 읽어
       지금 보고 있는 지점의 제안을 날짜(priceAdvice.date)가 바뀌면 앱 진입 시 모달 팝업(#priceAdviceModal)으로 한 번 띄운다.
     - 표시 대상: 전체 공개 — 대표님 · ?mode=s(안소현님) · gonjiam.html(어머님) · ?mode=ops(아버님·주시현님).
       돌고래 업장이면 dolgorae.priceAdvice, 곤지암 업장이면 gonjiam.priceAdvice 를 보여 준다.
     - 닫으면 지점별 localStorage 'ksj_price_advice_seen_date_dolgorae' / 'ksj_price_advice_seen_date_gonjiam' 에 오늘 날짜 기록.
     - 팝업 내용: 한 줄 결론(headline) · 무연/경유 한 줄 가격 카드(현재가 → 제안가 · 유지/인상 +10원/인하 −5원 배지)
       · 2~3줄 핵심 팩트(facts) · 경쟁사/사입가 · 기준 시각 · 확인 버튼. 공식·수수료율·긴 문단은 표시하지 않는다.
     - 현황 탭 '오피넷 주변 유가' 카드 아래 '💡 오늘의 가격 제안 보기' 버튼으로 언제든 다시 열어 본다.
     - data/live.json 의 다른 필드 · Worker · KV 무수정. */

/* v0.1.61: 📊 월별 손익 카드 1장 통합 — v0.1.60 에서 새 카드(#pnlHistCard)를 넣으면서 기존 11월 단일 카드
     (#profitCard 돌고래 · #gonjiamMonthlyPnlCard 곤지암)가 함께 보여 두 장으로 중복되던 것을 정리했다.
     - 기존 두 카드는 hidden 유지, 손익·지출 탭의 월별 손익 요약은 📊 2026년 월별 손익 카드 한 장만 표시.
     - 기존 11월 카드에만 있던 항목을 통합 카드로 흡수: 판매량·일평균 드럼·리터당 차익, 유종별 차익(fuels),
       장려금 합계(곤지암), 돌고래 11월의 12월 예정지출(live.json monthlyPnL.pendingExpenses), 곤지암 지원장려금 표기.
     - data/pnl_history_2026.json · data/live.json · Worker · KV 무수정. */

/* v0.1.60: 📊 2026년 1~11월 월별 손익 추이 — data/pnl_history_2026.json (수급보고 주간 실적 일할·재고보정 + e-Biz 매입원장 + 오피넷 일별가)
     - 손익·지출 탭 최상단 카드: 2026년 1월~11월 월 선택(드롭다운·◀▶) + 월별 막대 추이 + 그 달 매출·매입원가·유류차익·카드수수료·지출 전 순이익(11월 돌고래는 최종 순이익)·판매장려금·전쟁지원금 표시
     - 산정 기준 배지: POS 정밀(돌고래 11월) / 수급 정밀(1~10월·곤지암 11월). ?mode=ops 운영자 화면에서는 숨김, 기존 data/live.json·monthlyPnL·Worker·KV는 건드리지 않는다. */

/* v0.1.59: ⚡ 하이레벨(탱크몬) 10분 자동 조회(Worker v9, 10분 간격 크론) 연동
     - data/live.json 로드 후 GET /api/hilevel/latest 를 함께 호출해, 응답의 dolgorae/gonjiam.syncedAt 이
       live.json 보다 더 최신일 때만 그 지점의 updated · tanks(vol만) · intradaySales · alerts 만 덮어쓴다.
     - orders · dailySalesHistory · dailyAvg · prices · marketSignal · netProfit · reportHistory 등 다른 필드는 건드리지 않는다.
     - 10분마다 화면이 보일 때 실시간 동기화를 한 번 더 돌려 서버(Worker)의 최신 조회값을 자동 반영한다. */

/* v0.1.56: 📉 곤지암 일일 판매량 추이 연결 — applyLiveGonjiam() 이 data/live.json gonjiam.dailySalesHistory 를 읽어
     store.salesHistory(날짜 오름차순 · 경유·휘발유·고급·등유·total)에 반영하고, gonjiam.dailyAvg 가 있으면 돌고래와 같은 방식으로 반영한다.
     defaultGonjiam() 에 salesHistory: [] 기본값 추가. data/live.json·Worker·KV·scheduled-actions 는 건드리지 않는다. */

/* v0.1.55: 🚀 카톡 인앱(안드로이드) → Chrome 자동 전환 · 삼성 인터넷 접속 안내
     - 2026-12-26 확인: 삼성 갤럭시에서 삼성 인터넷으로 열면 Web Push 알림 권한이 멈추고, Chrome 으로 열면 즉시 정상 등록됨
     - 카톡 인앱(안드로이드)은 index.html·gonjiam.html <head> 스크립트가 Chrome intent:// 로 1회 자동 전환(ext=1 · sessionStorage 가드),
       앱 안에서도 막혔을 때를 위해 튜토리얼 노란 박스에 「🚀 Chrome으로 바로 열기」 버튼을 둔다(아이폰 카톡은 kakaotalk://web/openExternal 원터치 버튼)
     - 삼성 인터넷(SamsungBrowser)이면 설정 탭 푸시 카드에 경고 한 줄 + 「🚀 Chrome으로 열기」 버튼, 튜토리얼 1단계에 안내 박스
     - GT_OWNER_STEPS · GT_OPS_STEPS 1단계와 manual.html 은 「크롬 또는 삼성 인터넷」 → Chrome 권장(삼성 인터넷은 푸시 알림 미작동 주의)으로 수정 */

/* v0.1.51: 🔔 푸시 알림 개방 — 설정 탭 제목을 `푸시 알림`으로 통일하고, 곤지암(gonjiam.html · ?mode=ops · ?mode=ops&u=dad)에서도
     알림 켜기·테스트 알림을 쓸 수 있게 열었다. 구독은 `POST /api/push/subscribe { station: 'gonjiam' | 'dolgorae', subscription }`로
     지점 태그를 붙여 저장(돌고래 화면·index.html 지점 스위처는 'dolgorae' 유지). 테스트 알림은 `POST /api/push/test { endpoint }`로
     이 기기(구독 endpoint) 한 대에만 발송. 권한 안내는 iOS(`아이폰 설정 → …`)와 안드로이드·기타(`브라우저 설정 → 사이트 알림`)로 분기. */

/* v0.1.50: 🎨 새 앱 아이콘 A안 교체 — S-OIL 그린 작업복 + 크림 옐로우 배경 아이콘(icon-512·192·apple-touch-icon·favicon-32·
     icon-maskable-512·192)과 헤더 원형 골드링 아바타(header-avatar)를 모두 새 캐릭터로 바꿨다.
     남은 옛 '피클' 문구 2곳(설정 탭 자동화 연동 안내 · 주문 확인 모달 #ocHint)을 '김소장 AI'로 통일. */

/* v0.1.49: 📋 업무지시 탭 (B안 카드형) — 우하단 💬 김소장 AI 플로팅 버튼·카톡형 모달을 거두고,
     하단 탭에 `업무지시`를 추가했다. 상단 카드 = 📋 김소장 AI에게 업무 지시(큼직한 멀티라인 입력창 + `지시 보내기`, 카테고리 버튼 없음),
     하단 카드 = 최근 업무 지시 · 처리 현황(최신순 · `확인 중`/`처리 완료` 배지 · 김소장 AI 답글 박스).
     탭 구성: 마스터(어머님·대표님·안소현님) 5탭 현황·주문·입금·손익·지출·업무지시·설정 / 운영(아버님·동생분) 4탭 현황·주문·입금·업무지시·설정.
     안 읽은 답글 배지는 업무지시 탭 아이콘 위 빨간 숫자, 탭 진입 시 읽음 처리(ksj_chat_seen_v1). ?chat=1 딥링크는 업무지시 탭으로 전환.
     Worker API · 5분 감지 · data/live.json 은 v0.1.48 그대로. */

/* v0.1.48: 💬 김소장 AI — 앱 이름·헤더를 전부 「김소장 AI」(곤지암은 「김소장 AI 곤지암」)로 통일하고,
     어느 화면에서나 누르는 단독 카톡형 채팅 창구(💬 김소장 AI 버튼 → 오른쪽 초록 말풍선 / 왼쪽 흰색 김소장 AI 답글)를 붙였다.
     카테고리 버튼 없음(앱·주유소 업무 요청·질문 한 창구). 발신자는 화면 모드로 자동 구분 —
     대표님(index.html) · 안소현님(?mode=s) · 어머님(곤지암, gonjiam.html) · 아버님(곤지암, gonjiam.html?mode=ops&u=dad) · 주시현님(곤지암, ?mode=ops).
     지점 전환 스위처로 곤지암을 보고 있을 때도 대표님·안소현님 이름은 그대로다. Worker: GET/POST /api/chat · /api/admin/chat-*. */

/* v0.1.47: 💰 곤지암 11월 손익 — 오피넷 일별가 기준 유류 차익(○○○원) − 카드수수료(○○○원)
     = 지출 전 순이익(공급가 기준 ○○○원 · VAT 포함 ○○○원)을 메인 숫자로 표시.
     고정지출(임대료·인건비)은 앱에 넣지 않고 안내 문구만, e-Biz 입금 장려금은 별도 참고로 유지한다.
     data/live.json gonjiam.monthlyPnL[0] 에 cardFee·cardFeeNote·rent(null)·labor(null)·salesIncentive·
     netProfit·netProfitVatIncluded·netProfitWithSalesIncentive·netProfitWithAllIncentives·fixedCostNote 반영. */

/* v0.1.46: ⛽ 금일 현재까지 판매량 카드를 곤지암셀프에도 지원 — data/live.json gonjiam.intradaySales
     (직전 14시 마감 baseAt 이후 현재 asOf 까지 누적 순출고 · 경유 T1+T2+T3 · 휘발유 T5+T6 · 고급 T4 · 등유 T7)를
     돌고래(dolgorae.intradaySales)와 완전히 분리해 각 지점 카드에 자기 지점 숫자만 그린다.
     gonjiam.intradaySales 가 없으면 곤지암 화면에서는 카드를 숨긴다(돌고래 숫자를 대신 보여 주지 않는다).
     곤지암 7일 일평균은 gonjiam.dailyAvg 가 없으면 gonjiam.reportHistory[0](주간 수급보고 일평균)을 참고하고, 없으면 %·진행 바를 생략한다. */

/* v0.1.45: ⛽ 금일 현재까지 판매량 카드 — 돌고래주유소 전용. data/live.json dolgorae.intradaySales
     (직전 14시 마감 baseAt 이후 현재 asOf 까지 누적 순출고 · 경유 T1+T4+T6 · 휘발유 T2+T5 · 고급 T3 · 등유 T7)를
     현황 탭 탱크 카드 바로 아래에 드럼 우선 히어로 + 4유종 그리드 + 7일 일평균 대비 진행 바로 표시한다.
     곤지암(gonjiam.html · ?mode=ops · 지점 전환 station-gonjiam)에서는 .dolgorae-only 로 숨겨 돌고래 수치가 섞이지 않는다. */

/* v0.1.44: 👆 손익·지출 생체인증 자동 호출 — Face ID · 지문을 한 번 등록해 두면 `손익·지출` 탭을 누르는
     사용자 제스처 안에서 곧바로 WebAuthn(credentials.get) 프롬프트를 자동으로 1회 띄워, 버튼을 따로 누르지
     않아도 잠금이 풀린다. 취소·실패·미지원이면 조용히 기존 「Face ID · 지문으로 열기」 버튼 + 4자리 PIN 패드
     폴백. 앱 복귀(visibilitychange) 직후에는 제스처가 없으므로 자동 호출하지 않는다. */

/* v0.1.43: 🔄 돌고래 ↔ 곤지암 전환 — 대표님 본 앱(index.html) · 안소현님 보기(?mode=s) 상단 헤더 오른쪽에
     `돌고래 | 곤지암` 세그먼트 스위처. 곤지암 선택 시 돌고래 상태와 분리된 곤지암 업장(gonjiam) 데이터를
     그대로 렌더링하고(POS 손익·전쟁지원금 숨김, 곤지암 유류 차익·간이 손익·51주차 수급보고), 튜토리얼은 띄우지 않는다.
     선택값은 localStorage 'ksj_owner_active_station_v1' 에 기억(기본 dolgorae). gonjiam.html·?mode=ops 는 스위처 없음. */

/* v0.1.41: 📱 삼성 갤럭시(안드로이드) 설치 안내 — 튜토리얼 1단계·매뉴얼을 크롬(⋮ → 홈 화면에 추가/앱 설치)·삼성 인터넷(≡ → 현재 페이지 추가 → 홈 화면) 기준으로 교체,
     beforeinstallprompt 가 잡히면 1단계에 「📲 홈 화면에 바로 설치하기」 원터치 버튼 노출, gonjiam-manifest 아이콘(maskable 192 추가)·쿼리 버전 갱신 */

/* v0.1.39: 🔒 손익·지출 4자리 PIN 잠금 — 돌고래·안소현(?mode=s)·곤지암 모두 적용. 각 기기에서 최초 직접 설정,
     SHA-256(salt + pin) 해시만 localStorage에 저장(평문 저장·서버 전송 없음), 다른 탭 이동·백그라운드 시 자동 재잠금,
     설정 탭 `🔒 손익 비밀번호` 카드에서 설정·변경. 저장 키: 돌고래 `ksj_pnl_pin_v1` / 곤지암 `ksj_gonjiam_pnl_pin_v1` */

/* v0.1.37: 🌍 국제유가 · 가격 신호 — data/live.json 최상위 marketSignal(WTI·브렌트·두바이·원/달러·5축 점수−10~+11·근거·▲/─/▼ 신호)를 현황 탭 카드로 표시.
     돌고래·?mode=s·곤지암 모두 공통 표시(곤지암은 '참고 지표'로만). 값이 없거나 비면 카드 숨김. */

/* v0.1.36: 곤지암셀프 전용 진입(gonjiam.html · index.html?station=gonjiam) — 별도 localStorage 키로 돌고래주유소와 완전 분리,
     항상 곤지암셀프 업장 + 전쟁지원금 제외(?mode=s) 보기 고정, 첫 실행 4단계 튜토리얼, 간이 손익 카드, 사용 매뉴얼(manual.html) */

/* v0.1.35: 주간 수급보고 팝업 — 일평균 드럼 히어로 + 유종별 1주일 요약 표, 현황 탭 맨 아래 '주간 수급보고' 카드 → 주차별 이력 모달 */

/* v0.1.36: 곤지암셀프 전용 진입 판별 — gonjiam.html 은 window.__KSJ_STATION__='gonjiam',
     index.html?station=gonjiam 으로도 열린다. 이때는 돌고래주유소 상태·Worker 데이터를 전혀 섞지 않는다. */

/* v0.1.106: 폴링 간격 상수 — /api/state 30초(+ETag 304) · 업무지시 15초(+?since=) · 배지 60초 · 오피넷 30분 */

/* v0.1.55: 브라우저 감지 — 카톡 인앱 · 안드로이드 · 삼성 인터넷          */

/* v0.1.28: 안소현님 전용 보기 (?mode=s)                                */

/* v0.1.106: 11월 손익·12월 예정지출 하드코딩 제거 — 손익은 잠금 해제 뒤 /api/pnl/history·/api/pnl/live 에서만 */

/* v0.1.36: 곤지암셀프 실제 하이레벨(탱크몬) 구성 — 경유 3탱크(각 50,000L) · 고급 1탱크(50,000L) · 휘발유 2탱크(각 50,000L) · 등유 1탱크(10,000L).
       수치는 2026-12-25 09:19~09:23 KST 실측 스냅샷(이후 data/live.json gonjiam 으로 동기화). */

/* v0.1.42: 화면 기본 세팅은 라이트 모드 고정 — 예전 저장본의 'system'도 라이트로 옮긴다 */

/* v0.1.43: 지점 전환 기억값(대표님 앱 · ?mode=s 전용) — 기본 돌고래주유소, 곤지암을 고르면 새로고침해도 유지 */

/* v0.1.106: 손익·마진·사입가는 메모리에만 — 기기 저장본(localStorage)에서 뺀다 */

/* v0.1.43: 현재 보고 있는 지점 — gonjiam.html(STATION_LOCK) 이거나 곤지암 업장이 활성일 때 곤지암 */

/* v0.1.22: Worker가 매시간 오피넷 API로 갱신한 유가 (updatedAt KST ISO → "MM/DD HH:MM") */

/* v0.1.59: ⚡ 하이레벨(탱크몬) 10분 자동 조회 — GET /api/hilevel/latest   */

/* v0.1.81: ⚡ 10분 자동 입고확인 — Worker v18 hilevel:latest.autoDeliveries   */

/* v0.1.82: 주문 제목의 주문량과 탱크 실측 차이 숫자가 부딪혀 헷갈린다는 피드백 → 숫자 없이 문구만 */

/* v0.1.81: autoDeliveries 는 재고·시각과 별개 목록이라 syncedAt 비교 없이 항상 반영(평일 10분 크론 값) */

/* v0.1.106: 월별 손익(monthlyPnL)은 공개 live.json 에서 읽지 않는다 — 잠금 해제 뒤 /api/pnl/live 로만 */

/* v0.1.106: liveMargin(실시간 추정 마진)은 공개 live.json 에서 읽지 않는다 — 잠금 해제 뒤 /api/pnl/live 로만 */

/* v0.1.106: 곤지암 monthlyPnL 정규화 — 잠금 해제 뒤 /api/pnl/live 응답에만 사용 */

/* v0.1.36: data/live.json 의 gonjiam 섹션을 곤지암 업장에 반영한다.
     - 재고(tanks)는 사용자가 「재고 입력」으로 직접 수정한 적(store.manualAt)이 있으면 덮어쓰지 않는다.
     - 유가·연결상태·알림은 항상 최신으로 반영한다. */

/* v0.1.106: liveMargin(실시간 추정 마진)은 공개 live.json 에서 읽지 않는다 — 잠금 해제 뒤 /api/pnl/live 로만 */

/* v0.1.106: 곤지암 월별 손익(monthlyPnL)은 공개 live.json 에서 읽지 않는다 — 잠금 해제 뒤 /api/pnl/live 로만 */

/* v0.1.106: 오피넷 API 는 마지막 조회 30분 경과 시에만(Worker 가 매시 갱신) */

/* v0.1.42: 기본 라이트 모드 고정 — 운영체제 다크 설정을 따라가지 않고, 다크는 사용자가 직접 고를 때만 */

/* v0.1.83: 화면 테마 3단 — 라이트 / 밤낮 자동(한국 시각 06:00~18:00 라이트, 18:00~06:00 다크) / 다크
     - 기기별 localStorage 'ksj_theme_mode' (기본 'light') · 1분마다 재점검해 경계에서 실시간 전환 */

/* v0.1.42~82 저장본에서 다크를 골라 둔 기기는 그 선택을 이어 받는다 (기본은 라이트) */

/* v0.1.23: 예전 ?tab=rules 링크는 설정 탭으로 보낸다 */

/* v0.1.49: ?tab=chat 링크는 업무지시 탭으로 보낸다 */

/* v0.1.44: `손익·지출` 탭 클릭 → 잠금 게이트를 띄우는 같은 사용자 제스처 안에서 생체인증 자동 호출(등록 기기만) */

/*   v0.1.86: 본문 업장 배너(#storeBanner) 제거 후 헤더 부제로 이동        */

/* v0.1.36: 긴 라벨(예: 곤지암셀프 T4 '고급휘발유')은 7열 모바일에서 두 줄로 깔끔하게 자동 줄바꿈 */

/* v0.1.45~46: 금일 현재까지 판매량 (돌고래주유소 · 곤지암셀프)          */

/* v0.1.51: 마감 기준 시각 — 곤지암(gonjiam)은 13시, 돌고래(dolgorae)는 14시 마감으로 안내한다. */

/* v0.1.46: 카드에 쓸 일평균(리터) — store.dailyAvg 우선, 곤지암은 없으면 주간 수급보고 일평균을 참고, 없으면 생략 */

/* v0.1.79: 금일 판매량 카드의 목표 기준 — 진행 중인 영업일의 '마감 예정일'(baseAt + 1일)과 같은 요일의 과거 마감 일자를
     최신순 최대 4개 모은다(v0.1.77 salesPrevSameWeekday · salesWeekdayCompare 재사용).
     · 0개 → null (호출부에서 7일 일평균 폴백) · 1~3개 → 가장 최근 1개 `전주 월 기준` · 4개 이상 → 최근 4개 평균 `4주 월 평균 기준`
     ※ 마감 일자(dailySalesHistory.date)는 영업일이 끝나는 날(14시/13시 마감일)이라 baseAt(직전 마감 시각) 다음 날이 그 영업일의 마감 일자다.
       (예: 12/27 14:03 마감 이후 → 12/28 월 영업일 → 전주 같은 요일 12/21 월. 14시 마감 직후엔 baseAt 12/28 14:0x → 12/29 화 영업일.) */

/* v0.1.55 수정: 돌고래 14:05 마감 직후 total=0 이 되자 카드가 통째로 사라지던 버그.
       이제 baseAt(마감 시각)만 있으면 total 0 이어도 카드를 숨기지 않고 0.0 드럼 (0 L) + 「마감 직후 · 새 하루 집계 중」으로 표시한다.
       (data 자체가 없거나 baseAt 이 비었을 때만 숨김) */

/* v0.1.79: 목표 기준 — 같은 요일(전주 같은 요일 → 4주 평균) 우선, 같은 요일 기록이 없을 때만 7일 일평균 폴백 */

/* v0.1.97: 돌고래주유소(index.html)는 우측 목표 % 비교 박스를 숨긴다.
       v0.1.98: 우측 목표 % 박스(#intradayAvg)는 계속 숨기되, 아래 초록 진행 바(#intradayBar)는 다시 표시 — 라벨 없이 에너지가 채워지는 바 자체만.
       v0.1.103: 곤지암(gonjiam.html · 지점 전환 곤지암)에도 동일 적용 — 양 지점 공통 미니멀 UI(사용자 지시 `"아까 삭제하라고 지시한 짜잘한 이런 글들 곤지암 셀프는 삭제 안했어?"`). */

/* v0.1.58: 금일 현재까지 판매량 카드 맨 아래 각주 줄 제거 (돌고래 · 곤지암 공통).
       과거 캐시 HTML 에 남아 있는 intradayNote 요소가 있어도 보이지 않게 정리한다. */

/* v0.1.58: 제목 밑 `13시/14시 기준 · 드럼`(salesBasisNote) · 오른쪽 위 `12/26 13:09 기준`(salesUpdated) 삭제
       — 바로 아래 히어로 박스에 이미 구간 시각이 있다. 과거 캐시 HTML 에 남아 있으면 제거한다. */

/* v0.1.65: 현황 카드의 '일자별 판매량 · 최근 7일' 표 삭제 — 전체 내역은 '전체 보기 ›' 모달에서 본다.
       과거 캐시 HTML 에 남아 있는 표(h3.sub-title + .sales-list + #salesRows)가 있으면 제거한다. */

/* v0.1.97: 돌고래주유소(index.html) `일일 판매량 추이` 히어로 문구 정리 —
       ① 라벨 `최근 일일 판매량 · 전체 · 12/29 (화)` → `12/29 (화)` (유종 필터 선택 시 `경유 · 12/29 (화)` 처럼 유종명은 유지 · 전체는 맨 앞 문구 생략)
       ② 리터 아래 기간 줄(`12/28 14:03 → 12/29 14:03` · .sales-hero-period) 제거.
       v0.1.103: 곤지암(gonjiam.html · 곤지암 업장)에도 동일 적용 — 양 지점 공통. */

/* v0.1.79: 히어로 오른쪽 박스 — 7일 평균 대비 → 같은 요일 대비(전주 같은 요일 → 4주 쌓이면 4주 평균 자동 전환).
       salesWeekdayCompare() 재사용 · 요일은 오늘이 아니라 이 날짜(최근 마감일)의 요일 · 비교 대상 0개면 — */

/* v0.1.28: '전체 보기 ›' 모달 — 전체 기간 일일 판매량(최신순 · 유종 필터 · 드럼/리터 유지) */

/* v0.1.77: 같은 요일 비교 — 해당 날짜 이전 같은 요일 과거 기록 최신순 최대 4개.
     1~3개: 가장 최근 1개(전주 같은 요일) · 4개 이상: 최근 4개 평균으로 자동 전환. 없으면 null(`—`). */

/* v0.1.93~101: 🏆 판매 어워드 · 🎉 축하(컨페티) 효과 — 돌고래 + 곤지암 */

/* v0.1.101: 어워드 판정 대상 지점 — 돌고래주유소 / 곤지암셀프 (그 외 업장은 제외) */

/* v0.1.101: ksj_awards_seen_v1 지점 분리 key — 예: dolgorae:2026-12-29:daily-big-20 · gonjiam:2026-12:prev-month-100 */

/* v0.1.100: 누적 리터 → 드럼 수 표시(1드럼 = 200L) — 정수면 소수 없이 · 아니면 소수 1자리 */

/* v0.1.96: 낮 시간 실시간 배지·축하 2종 — 돌고래주유소 전용            */

/* v0.1.96: 낮 시간대(08:00~20:59 KST) 활성 · 밤(21:00~07:59 KST) 무음 */

/* v0.1.101: 돌고래·곤지암 양 지점 공통 — 현재 보고 있는 업장의 자료로 판정한다 */

/* v0.1.94: 폭죽 파티클이 모두 사라지면 루프를 멈춘다 — 말풍선·확인 버튼은 그대로 유지 */

/* v0.1.105: 돌고래 전용 축하 팝업 캐릭터 —
       2번 연민트(ksj-char-mint-thumb) = N일 연속 돌파 · 3번 초록 윙크(ksj-char-green-wink) = 역대/이달 최고 신기록·오늘 대박!
       4번 노랑 게이지(ksj-char-yellow-gauge) = 지난달 기록 돌파!·마감 전 조기 돌파! · 그 외 = 돌고래 헤더 아바타
       곤지암(isGonjiamStation)은 기존 header-avatar.png · 46px 팝업 그대로 유지한다. */

/* v0.1.94: 배경(오버레이 빈 공간) 클릭으로는 닫지 않는다 — 확인 버튼·Esc 로만 닫힘
       v0.1.102: 미리보기 제거 → 확인 버튼은 언제나 닫기. Esc 도 즉시 종료. */

/* v0.1.58: 오피넷 주변 유가 카드의 주유소·주소 부제 제거 (돌고래 · 곤지암 공통).
       과거 캐시 HTML 에 남아 있는 priceStation 요소가 있어도 보이지 않게 정리한다. */

/* v0.1.103: 입고완료 내역 부제(작은 글씨)를 한 줄로 단순화 — 제목에 이미 실출하량이 있으므로
     부제는 `출하지 · 주문량 주문 · 탱크` 만 남긴다 (표시 계층 전용 · data/live.json 원본은 그대로).
     예) '성남 · 실출하량 28,280L (주문 28,000L) · 06:03~07:03 T2 반영 완료 (21434897)' → '성남 · 28,000L 주문 · T2'
         '성남 · 실출하량 28,154L · 14:03 탱크 반영 완료 (21434896)' → '성남'
         '성남 · 실출하량 28,288L (주문 28,000L) · 08:09~09:09 T5·T6 반영 완료' → '성남 · 28,000L 주문 · T5·T6 분할'
         '인천 06:30 적재 · 실출하량 · 08:09~09:09 탱크 반영 완료' → '인천'
     탱크별 리터 수는 입고 중 주유로 정확히 알 수 없어 표시하지 않는다(탱크 번호만 · 2개 이상은 `분할`).
     입고완료가 아닌 다른 상태(보류·입금대기·취소됨·배차대기·출하완료 등)는 손대지 않는다.
     v0.1.104: 유종이 2개 이상 섞인 입고의 복합 표기 지원 —
       `성남 · 실출하량 28,190L (경유 주문 28,000L) + 28,227L (휘발유 주문 28,000L) · …` + tanksByFuel →
       `성남 · 각 28,000L 주문 · T1·T6 · T2·T5 분할`
       `인천 06:30 적재 · 실출하량 24,185L (경유 주문 24,000L) + 4,000L (등유 주문 4,000L) · …` + tanksByFuel →
       `인천 · 경유 24,000·등유 4,000L 주문 · T2·T3 · T7` */

/* v0.1.104: 유종별 탱크 배분 묶음 — order.tanksByFuel([{fuel, tanks:[...]}]) 또는
     order.tanks 안의 {fuel, tanks:[...]} 객체 배열. 없으면 탱크/note 정보를 단일 묶음으로,
     그것도 없으면 desc 의 ` · ` 구간 중 T번호가 있는 구간을 묶음으로 본다
     (이미 정리된 `T1·T6 · T2·T5 분할` 도 두 번째 적용에서 같은 묶음을 유지). */

/* v0.1.104: 주문량 문구 — desc 의 `주문 N L` 을 모두 찾아 한 줄로 만든다.
     - 1개: `28,000L 주문`
     - 2개 이상 같은 값: `각 28,000L 주문`
     - 2개 이상 다른 값(유종 표기 있음): `경유 24,000·등유 4,000L 주문`
     이미 정리된 문구(`각 28,000L 주문` · `경유 24,000·등유 4,000L 주문`)는 그대로 유지(멱등). */

/* v0.1.103: 주문·입금 탭 `최근 주문 · 입고 대조` —
     · 취소 상태(취소됨·cancelled 등)는 화면에 표시하지 않음 (data/live.json 원본은 그대로)
     · 오늘(KST) 포함 최근 7일 이내(오늘 ~ 6일 전)와 예정(미래) 건만 기본 표시
     · 7일 넘은 비취소 건이 있으면 목록 아래 `더 보기 (N건)` 버튼 → 펼치면 `접기` 로 토글 */

/* v0.1.81: 배차대기/출하대기 주문 + 같은 날짜·유종 10분 자동 입고 감지 → `입고확인`(초록) 전환.
       live.json 이 `입고완료`(실출하량)로 갱신된 주문은 autoReceiveMatch 가 null → 기존 표시 그대로. */

/* v0.1.103: 입고완료 내역 부제 정리 — 실출하량 중복 · 탱크 반영 로그 · 주문번호 제거 + 탱크 배분 표시 */

/* v0.1.36: 곤지암 전용 간이 손익 — 이번 달 유류 차익·카드수수료·기타 수익을 넣으면 예상 순이익을 계산한다.
     돌고래주유소의 월별 POS 손익·전쟁지원금 계산과 완전히 별개이며, 저장은 곤지암 전용 키(kimsojang.gonjiam.v1)에만 한다. */

/* v0.1.39: 곤지암 월별 유류 차익 카드 — data/live.json gonjiam.monthlyPnL 의 최신 월.
     v0.1.40: 수급보고 재고보정 정밀 수치(매출 오피넷 일별가 · 재고보정 원가 · 판매량 · 원/L) 표시.
     v0.1.47: 오피넷 일별가 기준 유류 차익 − 카드수수료 = 지출 전 순이익(카드수수료 차감 후 · 공급가 ÷1.1)을 메인 숫자로.
     고정지출(임대료·인건비)은 앱에 넣지 않고 안내 문구만, e-Biz 입금 장려금은 별도 참고로 유지한다. */

/* v0.1.47: 장려금은 위 지출 전 순이익에 넣지 않은 별도 참고 — 판매장려금까지 더했을 때 참고값만 작게 보여 준다 */

/* v0.1.43: 돌고래 ↔ 곤지암 지점 전환 (index.html · ?mode=s 전용)        */

/* v0.1.106: 🔒 월별 손익 추이 — 서버 잠금(/api/pnl/history) · 잠금 해제 뒤에만 조회 */

/* v0.1.61: 안소현님 전용 보기(?mode=s 돌고래)에서는 예전 달별 손익 카드처럼 장려금·지원금 줄과 문구를 숨긴다.
       곤지암 화면(gonjiam.html 도 viewMode='s')은 기존 곤지암 카드 관례대로 장려금을 그대로 보여 준다. */

/* v0.1.61: 돌고래 11월 최종 순이익은 판매장려금을 포함해 계산된 값(지출 전 순이익 − 고정지출)이라 라벨을 정확히 표시 */

/* v0.1.61: 유종별 차익 — 기존 곤지암 11월 카드·돌고래 1~10월 수급보고 정밀의 유종별 내역을 통합 카드 안에 표시 */

/* v0.1.61: 돌고래 11월을 볼 때 다음 달(12월)에 이미 잡힌 예정지출을 통합 카드 안에 함께 보여 준다 (기존 12월 월별 손익 카드 내용) */

/* v0.1.74: 실제 진행 중인 보류주문(입금대기)만 추린다 — 상태가 `보류`·`입금대기`이고 취소됨·입고완료·출하완료는 제외 */

/* v0.1.34: 주간 유류 수급보고 완료 팝업                                 */

/* v0.1.35: 일평균 드럼 히어로 + 유종별 1주일 요약 표 + 주차별 이력 모달   */

/* v0.1.75: 수급보고 팝업 헤더·요약 문구 정리 — 지점명 배지 · `{week}주차 유류 수급보고 완료` · `{period}`만 */

/* v0.1.35: 현황 탭 맨 아래 '📊 주간 수급보고' 카드 — 최신 주차 요약 + 지난 보고 보기 */

/* v0.1.63: 💡 오늘의 가격 제안 (돌고래·곤지암 지점별 · 하루 1번 · 전체 공개)   */

/* v0.1.66: 🔔 가격 제안 푸시 딥링크 (/?action=price-advice · /gonjiam.html?action=price-advice)
     - pending: 딥링크로 열렸지만 아직 팝업을 못 띄운 상태(live.json 로드 전 · 다른 팝업이 열려 있을 때)
     - active:  딥링크로 연 팝업이 살아 있는 상태 — 다른 팝업에 잠깐 가려지면 그 팝업이 닫힐 때 다시 띄운다
     - 사용자가 팝업을 닫으면 active 해제(closeModal 훅) */

/* v0.1.72: 🔔 푸시 알림 클릭 → 이미 열린 앱 창 처리 (sw.js notificationclick 이 보내는 kimsojang-open-url 메시지)
     - iOS 홈 화면 PWA(Safari) 는 WindowClient.navigate() 가 지원되지 않거나 조용히 실패해, 알림을 눌러도
       `?action=price-advice` 팝업이 열리지 않고 앱만 열렸다. sw.js 가 열린 창에 url 을 postMessage 로 보내면
       그 url 을 화면 안에서 바로 처리한다 (전체 새로고침 없음).
     - action=price-advice → 오늘 이미 봤어도(seen 무시) 가격 제안 팝업. data/live.json 로드 전이면 pending 으로 대기 → 로드 후 열림
     - action=order-confirm → 곤지암이 아니면 주문 탭 전환 + 대기 주문이 있으면 주문 확인 팝업
     - chat=1 → 업무지시 탭 전환
     - 페이지 자체가 다르면(돌고래 index ↔ 곤지암 gonjiam.html) 그 주소로 이동한다 — sw.js 의 navigate 가 성공하면
       화면이 이미 넘어가므로, 350ms 뒤에도 아직 같은 페이지일 때만 직접 이동한다. */

/* v0.1.72: 푸시 「주문 확인」 클릭 — 주문 탭으로 전환하고 대기 주문이 있으면 주문 확인 팝업을 연다 (곤지암 제외) */

/* v0.1.63: 전체 공개 — 대표님 · ?mode=s · 곤지암(어머님) · ?mode=ops(아버님·주시현님) 모두 표시 */

/* v0.1.63: 무연/경유 한 줄 카드 — ● 무연  1,765 → 1,765원  [유지] */

/* v0.1.63: 2~3줄 핵심 팩트 (facts) — 공식·수식·긴 문단 없이 한 줄씩. ?mode=s·곤지암에서는 금칙어를 한 번 더 거른다. */

/* v0.1.37: 🌍 국제유가 · 가격 신호 (data/live.json 최상위 marketSignal) */

/* v0.1.97: 돌고래주유소(index.html) 국제유가 카드 다이어트 —
       부제(`시범 표시 · 1/9 주평 전환 대비`) · 세부 점수 줄(`유가 −1 · 환율 +1 · …`) · `목표 재고 2.5~3.0일분` 뱃지 ·
       맨 아래 안내문(`업데이트 … · 참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동`) 제거.
       v0.1.98: `총점 X점` 뱃지가 포함된 점수 행(`.ms-score-row` = #msScoreRow) 전체도 hidden 처리(빈 여백 없음).
       v0.1.103: 곤지암(gonjiam.html · 지점 전환 곤지암)에도 동일 적용 — 양 지점 공통.
       남는 구성: 헤더 + 우측 신호 뱃지 + 4칸 가격/환율 + 핵심 요약 불릿 3줄. */

/* v0.1.98: 돌고래(cleanMarket)는 총점 뱃지가 있는 점수 행 전체를 숨긴다(빈 여백 포함).
       과거 캐시 HTML 에는 #msScoreRow id 가 없을 수 있어 #msScore.parentNode 로 폴백한다. */

/* v0.1.70: 💰 실시간 추정 마진 (data/live.json dolgorae.liveMargin)    */

/* v0.1.51: 구독 지점 — 곤지암 전용 진입(gonjiam.html · ?station=gonjiam)만 'gonjiam',
     index.html의 돌고래↔곤지암 스위처로 곤지암을 볼 때는 돌고래 구독('dolgorae') 유지. */

/* v0.1.55: 삼성 인터넷에서는 알림 권한이 멈추는 사례 확인 — 강조 한 줄 추가(원터치 버튼은 카드의 #pushSamsungNote) */

/* v0.1.55: 삼성 인터넷 접속이면 경고 + 「🚀 Chrome으로 열기」 intent 버튼을 보여 준다 */

/* v0.1.51: 구독을 지점 태그와 함께 Worker에 저장 — POST /api/push/subscribe { station, subscription } */

/* v0.1.54: 갤럭시(삼성 인터넷·안드로이드 WebView) 호환 + 가시적 피드백
     - 어머님 폰에서 '알림 켜기'를 눌러도 버튼만 흐릿하게(disabled) 멈추는 문제 대응
     - 권한 요청을 callback·promise 양방향으로 받고, 9초 안에 응답이 없으면 버튼을 자동 복구한다. */

/* v0.1.54: 갤럭시 설정에서 알림 권한을 바꾸고 앱으로 돌아왔을 때 배지·버튼 상태를 맞춘다 */

/* v0.1.36: 곤지암셀프 첫 실행 튜토리얼(4단계) · 사용 설명서            */

/* v0.1.42: 카카오톡 인앱 브라우저 감지(isKakaoInApp — v0.1.55에 상단 공통 감지로 이동) — 1단계에서 「다른 브라우저로 열기」 안내를 먼저 보여 준다 */

/* v0.1.40: 어머님용(4단계) · 동생분용 ?mode=ops(3단계 — 손익 관련 문구 없음) */

/* v0.1.41: 안드로이드(삼성 갤럭시) — beforeinstallprompt 이벤트가 잡히면 1단계에 「📲 홈 화면에 바로 설치하기」 원터치 버튼을 보여 준다.
     이벤트가 없으면(미지원 브라우저·이미 설치됨) 버튼 없이 크롬·삼성 인터넷 방법 안내만 보인다. */

/* v0.1.42: 카카오톡 인앱에서는 바로 설치할 수 없으니 버튼을 숨기고 「다른 브라우저로 열기」 안내만 보여 준다 */

/* v0.1.106: 🔒 손익 서버 잠금 — Worker 보관증 PIN 검증 · pn_ 토큰 7일       */

/* v0.1.106: 서버 토큰(ksj_pnl_token_v1 = {token, exp, who, name}) — 만료면 자동 삭제 */

/* v0.1.41: 손익·지출 생체인증(Face ID · 지문, WebAuthn) 잠금 해제        */

/* v0.1.44: 자동 호출 중복 방지 플래그 — 탭 클릭 한 번에 최대 1회만 credentials.get */

/* v0.1.44: `손익·지출` 탭 클릭(user gesture) 안에서 즉시 호출 — PIN 설정 · 생체인증 등록 · 지원 · 잠금 상태일 때만 */

/* v0.1.106: 생체인증은 유효한 서버 토큰이 있을 때만 통과 — 만료면 PIN 패드로 폴백 */

/* v0.1.44: 자동 호출의 취소·실패는 조용히 — 「Face ID · 지문으로 열기」 버튼 + 4자리 PIN 패드 그대로 */

/* v0.1.96: 💰 오늘 마진 좋아요! 칩도 같은 잠금 상태를 따르므로 카드만 다시 그린다(자동 발동 없음) */

/* v0.1.41: 생체인증(WebAuthn) 등록/해제 버튼 · 잠금 게이트의 「Face ID · 지문으로 열기」 버튼 */

/* v0.1.49: 업무지시 탭 (B안 카드형) — 김소장 AI에게 업무 지시               */

/* v0.1.76: 서버 전송·저장용 발신자 식별자 — Worker CHAT_SENDERS 허용 목록과 관리 구분용이므로 값 유지 */

/* v0.1.76: 화면에 보이는 사용자 호칭은 모든 모드·모든 사용자에게 `사장님`으로 통일 (2026-12-28 사용자 지시) */

/* v0.1.106: ?since= 증분 응답을 기존 목록에 합친다(중복 id 제거 · 시간순 · 최대 100건) */

/* v0.1.39: 곤지암 동생분 전용 보기 (?mode=ops) — 손익·지출 탭 차단      */

/* v0.1.48: 아버님 · 동생분 구분 — 같은 운영 모드(?mode=ops · v0.1.49부터 4탭) 안에서 발신자 이름만 나눈다.
     gonjiam.html?mode=ops&u=dad → localStorage ksj_gonjiam_ops_who_v1 = 'dad' (아버님 · 큰 글씨 기본)
     gonjiam.html?mode=ops (u 없음·u=bro) → 기본 '주시현님(곤지암)' · 보통 글씨 기본 */

/* v0.1.39: 곤지암 화면 글자 크기 (큰 글씨 기본 · 동생분 보기는 보통)     */

/* v0.1.106: 앱 시작 시 손익(/api/pnl/*) 요청 0건 — 잠금 해제 뒤에만 조회 */

---

## sw.js 캐시 이력 (v0.1.106 분리)

- 캐시 v0.1.77 (2026-12-28 일일 판매량 전체 내역 같은 요일 대비 — 전주 같은 요일 → 4주 같은 요일 평균 자동 전환 — styles.css?v=65 · app.js?v=90)
- 캐시 v0.1.78 (2026-12-28 주간 수급보고 완료 팝업·이력 모달에 `📊 판매량 분석 요약` 박스(rnInsights, insights 배열 전용) 추가 — styles.css?v=66 · app.js?v=91)
- 캐시 v0.1.79 (2026-12-28 현황 카드 2개 `금일 판매량` 목표·`일일 판매량 추이` 히어로 기준을 전주 같은 요일 → 4주 평균 자동 전환으로 통일 — styles.css?v=67 · app.js?v=92)
- 캐시 v0.1.80 (2026-12-28 설정 탭 → 푸시 알림 카드의 `테스트 알림 보내기` 버튼 제거 — 켜기/끄기만 유지 · app.js?v=93)
- 캐시 v0.1.81 (2026-12-28 10분 자동 입고확인 배지 — Worker v18 hilevel:latest.autoDeliveries 로 배차대기/출하대기 주문을 `입고확인`+`탱크 약 +N L 반영 (실출하 확인 전)` 으로 전환 · app.js?v=94)
- 캐시 v0.1.82 (2026-12-28 입고확인 문구 단순화 — `탱크 약 +N L 반영 (실출하 확인 전)` → `탱크 입고 확인 (실출하 확인 전)` · app.js?v=95)
- 캐시 v0.1.83 (2026-12-28 설정 탭 화면 테마 [라이트 | 밤낮 자동 | 다크] — localStorage ksj_theme_mode · 한국 시각 06:00/18:00 자동 전환 · styles.css?v=68 · app.js?v=96)
- 캐시 v0.1.84 (2026-12-28 설정 탭 테스트 데이터 초기화 버튼(#resetDataBtn) 제거 — index.html · gonjiam.html · app.js?v=97)
- 캐시 v0.1.85 (2026-12-28 상단 업장 배너 정리 — `현재 업장`·`실측 데이터` 배지·`업장 전환 ›` 제거 · 아이콘+업장명 한 줄 정적 배너 · styles.css?v=69 · app.js?v=98)
- 캐시 v0.1.86 (2026-12-28 본문 업장 배너(#storeBanner) 제거 · 상단 헤더 `김소장 AI` 아래 작은 지점명 부제(#brandStoreName — 돌고래주유소 / 곤지암셀프) · styles.css?v=70 · app.js?v=99)
- 캐시 v0.1.87 (2026-12-28 상단 헤더 `● 온라인` 뱃지(#netPill) 제거 · 지점명 부제 → 타이틀 오른쪽 같은 줄 라운드 캡슐 뱃지(.brand-station-pill — 돌고래주유소 / 곤지암셀프) · styles.css?v=71 · app.js?v=100)
- 캐시 v0.1.88 (2026-12-28 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 확대 — 기본 14px·4px 12px · 곤지암 14.5px · 큰 글씨 15.5px · ≤420px 13px·3.5px 10px · styles.css?v=72 · app.js?v=101)
- 캐시 v0.1.89 (2026-12-29 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 색상 A안 · S-OIL 에메랄드 그린 — 라이트 rgba(6,78,59,.55)+테두리 rgba(110,231,183,.55)+#ecfdf5 · 다크 #0f4c36+1px #2dd494+#d1fae5 · styles.css?v=73 · app.js?v=102)
- 캐시 v0.1.90 (2026-12-29 돌고래주유소 실시간 CCTV 전용 탭 — 대표님 화면 하단 4번째 탭 `업무지시` → `CCTV` 교체(현황|주문·입금|손익·지출|CCTV|설정) · 탭을 누를 때만 iframe 생성 · 다른 탭으로 옮기면 제거 · 설정 탭 `📹 CCTV 주소 설정`(localStorage ksj_cctv_url_dolgorae · 기본값 trycloudflare 주소) · gonjiam.html 은 `업무지시` 탭 그대로 · styles.css?v=74 · app.js?v=103)
- 캐시 v0.1.91 (2026-12-29 CCTV 자동 주소 연동 — Worker v20 GET /api/cctv/url?station=dolgorae 를 CCTV 탭 활성화 · 새로고침 · 설정 탭 진입 시 비동기 조회(fetch cache:'no-store') · 우선순위: 직접 입력(ksj_cctv_url_dolgorae) > 자동 연동(streamUrl) > 기본값 trycloudflare 폴백 · 설정 카드 `자동 연동` 버튼으로 수동 저장 지우고 즉시 복귀 · 모드 뱃지(자동 연동 중/직접 입력) · 현재 적용 주소 표시 · gonjiam.html 미노출 · styles.css?v=75 · app.js?v=104)
- 캐시 v0.1.92 (2026-12-29 돌고래주유소 CCTV 탭·설정 카드·JS/CSS 일괄 제거 → 하단 4탭 현황 | 주문·입금 | 손익·지출 | 설정 · #tab-cctv/#cctvSettingsCard/.cctv-* 삭제 · /api/cctv/url 호출 0건 · gonjiam.html 5탭(업무지시 포함) 그대로 · styles.css?v=76 · app.js?v=105)
- 캐시 v0.1.105 (2026-12-30 김소장 새 3D 캐릭터 — 돌고래주유소 전용: 앱 아이콘 전체(dolgorae-icon-512·192·apple-touch-icon·favicon-32·maskable-512·192) · 헤더 골드링 아바타(dolgorae-header-avatar.png) · 어워드 축하 팝업 캐릭터 3종(ksj-char-mint-thumb / green-wink / yellow-gauge · 4각 별 워터마크 제거 마스터) · showAwardCelebration 돌고래만 어워드별 아바타 자동 전환(.is-dolgorae-char 60px) · 곤지암은 기존 아이콘·header-avatar.png·46px 팝업 그대로 · manifest.json?v=6 · styles.css?v=89 · app.js?v=118)
- 캐시 v0.1.104 (2026-12-30 판매 어워드 역대 최고·이달 최고 신기록 중복 제거 — 같은 마감일에 👑 역대 최고 신기록(alltime-high)이 달성되면 상위 기록 1개만 표시하고 🏆 이달 최고 신기록(monthly-high)은 추가하지 않음 · salesAwardsEvaluate() 판정만 수정 · 보통의 monthly-high·다른 어워드 그대로 · 같은 v0.1.104 과거 입고 내역 보강: data/live.json 돌고래 12/27(주문 28,000L·T1) · 12/25(각 28,000L 주문 · T1·T6 / T2·T5) · 12/24(각 28,000L 주문 · T1·T4 / T2·T5) · 곤지암 12/26(경유 24,000·등유 4,000L 주문 · T2·T3 / T7) + tanksByFuel · cleanInboundDesc 복합 표기(`각 28,000L 주문` · `T1·T6 · T2·T5 분할`) · styles.css?v=88(내용 무수정) · app.js?v=117)
- 캐시 v0.1.103 (2026-12-30 주문·입금 탭 최근 주문 · 입고 대조 정리 — 입고완료 부제 실출하량 중복·탱크 반영 로그(HH:MM~HH:MM T2 반영 완료 (주문번호))·괄호 주문번호 제거 + 탱크 배분 표시 `성남 · 28,000L 주문 · T2` / 분할 `T1·T6 분할`(탱크별 리터 숫자 없음) · cleanInboundDesc() 표시 전용(data/live.json 원본 보존) · 취소됨 숨김 · 최근 7일(KST) 기본 노출 + 7일 초과 `더 보기 (N건)`/`접기` 버튼(#recentOrdersMoreBtn) · 곤지암도 v0.1.97/98 미니멀 UI 동일 적용(국제유가 부제·총점행·5축·목표재고·안내문 hidden · 금일 판매량 목표% 박스 hidden+바 표시 · 일일 판매량 추이 라벨 날짜만+기간 줄 제거 · gonjiam.html #msScoreRow id 추가) · styles.css?v=87(.list-more-btn) · app.js?v=116)
- 캐시 v0.1.102 (2026-12-29 축하 효과 미리보기 버튼 제거 — index.html · gonjiam.html 설정 탭 #awardsSettingCard 에서 #awardsPreviewBtn 삭제 · #awardPreviewTag 삭제 · app.js 미리보기 코드(AWARD_PREVIEW_ITEMS 등) 제거 · 판매 축하 토글·실제 발동·dedupe·?mode=ops 가드는 그대로 · styles.css?v=86 · app.js?v=115)
- 캐시 v0.1.101 (2026-12-29 판매 어워드·폭죽 축하 팝업·낮 시간 배지 양 지점 정식 오픈 — 돌고래 + 곤지암 · gonjiam.html 에 #awardCard·#awardsSettingCard·#awardCelebrate 추가 · ksj_awards_seen_v1 지점별 prefix key(dolgorae:/gonjiam:) · 💰 오늘 마진 좋아요! 배지는 liveMarginAllowed() 일 때만 · 곤지암 5탭·큰 글씨 유지 · styles.css?v=85 · app.js?v=114)
- 캐시 v0.1.100 (2026-12-29 돌고래주유소 판매 어워드 축하 팝업 — 🎉 오늘 대박! hero 를 오늘 판매 드럼 수(210.0 드럼 · 에메랄드)로 · sub `평소 170.0드럼 대비 +23.5%` · 🏆 지난달 기록 돌파! sub 에 누적 드럼 수 병기 `12월 누적 4,750드럼 (○○○ L)` · styles.css?v=84(내용 무수정) · app.js?v=113)
- 캐시 v0.1.99 (2026-12-29 돌고래주유소 어워드 축하 팝업 — 각 어워드 주인공 숫자 hero(32px · 골드/에메랄드) 대왕 강조 · label(작은 제목)·hero·sub(보조 한 줄) 3단 구조 · 중복 문구 `역대 최고!` 제거 · 미리보기 6종과 실제 판정 객체 동일 구조 · styles.css?v=83 · app.js?v=112)
- 캐시 v0.1.98 (2026-12-29 돌고래주유소 `🌍 국제유가 · 가격 신호` 카드에서 `총점 0점` 뱃지가 포함된 점수 행(`#msScoreRow` · `.ms-score-row`) 전체 제거(hidden) — 헤더+신호 뱃지+4칸 시세+핵심 요약 3줄만 · 같은 v0.1.98 돌고래 `금일 판매량` 카드 — 우측 목표 % 박스(`#intradayAvg`)는 계속 숨김, 초록 진행 바(`#intradayBar`)만 다시 표시(라벨 없는 게이지 바) · 곤지암(gonjiam.html·곤지암 업장)은 기존 그대로 · styles.css?v=82 · app.js?v=111)
- 캐시 v0.1.97 (2026-12-29 돌고래주유소 `금일 판매량` 카드 우측 목표 % 비교 박스(목표 XXX.X 드럼 / XX.X% / 전주 ○ 기준)·목표 % 진행 바 제거 — 판매량 숫자 아래 유종별 4칸이 바로 이어짐 · index.html/store.id==='dolgorae' 에서만 숨김(hidden) · 같은 v0.1.97 돌고래 `일일 판매량 추이` 히어로 라벨 `최근 일일 판매량 · 전체` 문구 제거(전체는 `12/29 (화)`만 · 유종 필터는 `경유 · 12/29 (화)`) · 기간 줄 `12/28 14:03 → 12/29 14:03` 제거 · 같은 v0.1.97 돌고래 `🌍 국제유가 · 가격 신호` 카드 다이어트(부제 `시범 표시 · 1/9 주평 전환 대비` · 세부 점수 줄 `유가 −1 · 환율 +1 · 지정학 +2 · 수급 −1 · 국내 −1` · 초록 뱃지 `목표 재고 2.5~3.0일분` · 맨 아래 안내문 `업데이트 … · 참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동` 제거 → 헤더+신호 뱃지+4칸+`총점 X점` 뱃지+요약 불릿 3줄만) · 곤지암(gonjiam.html·곤지암 업장)은 기존 그대로 · styles.css?v=81 · app.js?v=110)
- 캐시 v0.1.96 (2026-12-29 돌고래주유소 낮 시간(08:00~20:59 KST) 실시간 배지·축하 2종 — 🔥 마감 전 조기 돌파!(big · 폭죽 ON · 오늘 마감 전 누적 판매량이 지난주 같은 요일/어제 마감 초과 · 하루 1회 key YYYY-MM-DD:intraday-early-beat) · 💰 오늘 마진 좋아요!(chip · 폭죽 OFF · 실시간 추정 순마진 >= 18.0원/L) · 밤 21:00~07:59 KST 자동 무음 · 축하 팝업 헤드라인 `사장님, 축하해요!` · 설정 탭 미리보기 빅 어워드 6종 순차 큐 `미리보기 1/6`~`6/6` · gonjiam.html 5탭 그대로 · styles.css?v=80 · app.js?v=109)
- 캐시 v0.1.95 (2026-12-29 돌고래주유소 판매 어워드 최종 확정 기준 — 🏆 이달 최고 신기록 초반 유예(1~7일 판정 안 함)·쿨다운(직전 당월 최고 +5% 이상) · 🎉 오늘 대박!(평소 일평균 +20% 이상 · big · 폭죽 ON · key YYYY-MM-DD:daily-big-20) · 💪 기세 좋은 날(+10% 이상 ~ +20% 미만 · chip · 폭죽 OFF) · 평소 일평균은 오늘 제외 직전 최대 30일·최소 7일 표본 · gonjiam.html 5탭 그대로 · styles.css?v=79 · app.js?v=108)
- 캐시 v0.1.94 (2026-12-29 돌고래주유소 축하 팝업 확인 버튼 고정 — #awardCelebrate 자동 종료(3.8초) 제거 · 배경 탭 닫기 제거 · 확인 버튼(#awardCloseBtn)·Esc 로만 닫힘 · Canvas 컨페티만 자연 종료 후 rAF 루프 정지 · 미리보기·자동 발동 동일 · gonjiam.html 5탭 그대로 · styles.css?v=78 · app.js?v=107)
- 캐시 v0.1.93 (2026-12-29 돌고래주유소 판매 어워드·축하 효과 — 일일 판매량 기반 어워드(현황 #awardCard) · Canvas 컨페티 + 김소장 말풍선(#awardCelebrate) · localStorage ksj_awards_seen_v1 1회 발동 · 설정 ON/OFF(#awardsToggle·ksj_awards_enabled_v1) + 미리보기(#awardsPreviewBtn) · gonjiam.html 5탭 그대로 · styles.css?v=77 · app.js?v=106)
