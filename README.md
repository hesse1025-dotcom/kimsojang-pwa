# 김소장 AI — S-OIL 주유소 범용 관리 PWA

「김소장 AI — S-OIL 주유소 범용 관리 시스템」의 **1단계 독립 PWA 웹앱**입니다.
아이폰 사파리에서 열어 **공유 → 홈 화면에 추가**하면 독립 앱처럼 설치되어 테스트할 수 있습니다.
향후 어머님(곤지암 셀프 S-OIL 주유소)과 다른 S-OIL 사장님들도 쓸 수 있도록 **멀티 업장 전환 구조**를 갖췄습니다.

## 구성 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | iOS PWA 메타태그(`apple-mobile-web-app-capable`, `viewport-fit=cover`, `apple-touch-icon`, `theme-color` — 상태바 스타일 메타는 두지 않음: iOS 26+ 상단 블러 방지), **v0.1.94** 대표님 화면 하단 **4탭**(`현황 · 주문·입금 · 손익·지출 · 설정`) — v0.1.90 `CCTV` 탭·`#tab-cctv` 패널·v0.1.91 설정 탭 CCTV 주소 설정 카드는 전부 제거, **v0.1.93** 현황 탭 `🏆 판매 어워드` 카드(`#awardCard`) · 설정 탭 `🏆 판매 축하 알림·효과` 카드(`#awardsSettingCard`) · 축하 오버레이(`#awardCelebrate`) 추가(**v0.1.94** 오버레이는 자동 종료 없이 `확인` 버튼·`Esc`로만 닫힘), 업장 선택/추가/사전예약/재고 입력 모달 |
| `CHANGELOG.md` | **v0.1.106**: `app.js`·`sw.js` 에서 옮긴 버전별 이력 주석(동작 코드 변경 없음 · 금액 마스킹) |
| `styles.css` | 세이프 에어리어 대응, 상단 헤더 `김소장 AI` 오른쪽 같은 줄 지점명 라운드 캡슐 뱃지(**v0.1.88** 확대 — v0.1.87 B안: `돌고래주유소` / `곤지암셀프` · 기본 14px·4px 12px · 곤지암 14.5px · 큰 글씨 15.5px · ≤420px 13px, `● 온라인` 뱃지 제거 — 본문 업장 배너 제거 · **v0.1.89** A안 S-OIL 에메랄드 그린 색상 — 다크 #0f4c36·테두리 #2dd494·글씨 #d1fae5 / 라이트 rgba(6,78,59,.55)·테두리 rgba(110,231,183,.55)·글씨 #ecfdf5), 하단 고정 네비게이션(대표님 `index.html` **v0.1.92** 4탭 · 곤지암 `gonjiam.html` 5탭), 라이트/다크 모드, 한 줄 7열 2D 세로형 탱크 게이지(T3 고급은 `#DC2626`) |
| `app.js` | 멀티 업장 데이터(돌고래주유소 실시간 동기화 + 곤지암 셀프 샘플 템플릿 + 새 주유소 추가/사전예약), 탭 로직, `localStorage` 저장, `data/live.json` 자동 동기화(실행 시·`visibilitychange` 시·↻ 버튼) · **v0.1.92** 돌고래 CCTV 탭·`CCTV_API_URL`/`cctv*` 로직·`/api/cctv/url` 자동 조회 제거(4탭) · **v0.1.93** `salesAwardsEvaluate()` 판매 어워드 판정(돌고래 전용) · Canvas 컨페티 오버레이(`showAwardCelebration`) · `localStorage` `ksj_awards_seen_v1` 1회 발동 · `ksj_awards_enabled_v1` ON/OFF + 미리보기 · **v0.1.94** 축하 오버레이 자동 종료·배경 탭 닫기 제거(`확인` 버튼·`Esc`로만 닫힘 · 컨페티 Canvas만 자연 종료 후 루프 정지) · `prev-month-50`(전월 판매량 50% 돌파) 어워드 제거(`prev-month-100` = `🏆 지난달 기록 돌파!`만 유지) |
| `data/live.json` | 돌고래주유소 실시간 운영 데이터(하이레벨 탱크 재고·일평균·일일 판매량 기록 `dailySalesHistory`·금일 현재까지 판매량 `intradaySales`(v0.1.45)·오피넷 유가·e-Biz 여신/입금·최근 주문·연결 상태·`syncedAt`) + 곤지암셀프 데이터(`gonjiam` — 탱크 재고·`dailySalesHistory`(v0.1.56)·`intradaySales`·`dailyAvg`·주변 유가·e-Biz·월별 손익 `monthlyPnL`·`reportHistory` 등) + 최상위 `marketSignal`(v0.1.37 — 국제유가·환율·5축 점수·가격 신호). 서비스 워커가 network-first(`cache: 'no-store'`)로 항상 최신을 가져오고 오프라인일 때만 캐시로 폴백(v0.1.71) |
| `manifest.json` | 설치 가능한 PWA 매니페스트 (상대 경로) |
| `gonjiam.html` · `gonjiam-manifest.json` | **곤지암셀프 전용 진입(v0.1.36)** — 홈 화면 아이콘 이름 「김소장 AI 곤지암」, 열면 곤지암셀프 전용. **v0.1.121**부터 어머님 기본 보기는 전체 보기(손익 PIN 해제 뒤 `지원장려금`·`판매장려금` 표시)이고 URL 에 `?mode=s` 를 명시하거나 `?mode=ops`(운영)인 경우만 숨김. 별도 `localStorage` 키(`kimsojang.gonjiam.v1`) |
| `manual.html` | 곤지암셀프 사용 매뉴얼 (390px 모바일용 한 페이지) |
| `sw.js` | 오프라인 캐싱 서비스 워커 (상대 경로). v0.1.71 무인 자동 업데이트: `install` 시 `skipWaiting()` · `activate` 시 옛 캐시 삭제 + `clients.claim()`, HTML(navigation)·`app.js`·`styles.css`·`data/live.json` 은 network-first(`cache: 'no-store'`, 오프라인일 때만 캐시 폴백), 아이콘·매니페스트 등 정적 파일은 cache-first, `data/pnl_history_2026.json` 은 network-only 유지. Web Push `push`·`notificationclick` 리스너 포함 (v0.1.14) |
| `staff.html` · `staff.css` · `staff.js` | **v0.1.67 앱에서 제거** (직원용 보관증 화면 v0.1.21) — 백업 `work/archive/voucher-backup-20261227/` |
| `staff-manifest.json` | **v0.1.67 앱에서 제거** (직원용 보관증 PWA 매니페스트) — 백업 `work/archive/voucher-backup-20261227/` |
| `wallet.html` · `wallet.js` | **v0.1.67 앱에서 제거** (손님 묶음 지갑 v0.1.28) — 백업 `work/archive/voucher-backup-20261227/` |
| `qrcode.js` | **v0.1.67 앱에서 제거** (오프라인 QR 코드 생성기) — 백업 `work/archive/voucher-backup-20261227/` |
| `icons/staff-*` | **v0.1.67 앱에서 제거** (직원용 보관증 아이콘 4개) — 백업 `work/archive/voucher-backup-20261227/icons/` |
| `icons/dolgorae-*.png` (v0.1.105) | **돌고래주유소 전용** 새 김소장 3D 캐릭터 아이콘 — `dolgorae-icon-192.png` · `dolgorae-icon-512.png` · `dolgorae-apple-touch-icon.png` · `dolgorae-favicon-32.png` · `dolgorae-icon-maskable-192.png` · `dolgorae-icon-maskable-512.png` · `dolgorae-header-avatar.png`(헤더 원형 골드링 아바타 · 얼굴 중심 크롭 192px) |
| `icons/ksj-char-*.png` (v0.1.105) | **돌고래 전용 어워드 축하 팝업 캐릭터** 256px — `ksj-char-mint-thumb.png`(연민트+엄지척 · N일 연속 돌파) · `ksj-char-green-wink.png`(진한 초록+윙크·황금 게이지 · 역대/이달 최고 신기록·오늘 대박!) · `ksj-char-yellow-gauge.png`(연노랑+황금 게이지·엄지척 · 지난달 기록 돌파!·마감 전 조기 돌파!) |
| `icons/icon-192.png`, `icons/icon-512.png`, `icons/apple-touch-icon.png`, `icons/favicon-32.png`, `icons/icon-maskable-512.png`, `icons/icon-maskable-192.png`, `icons/header-avatar.png` | '김소장' 3D 캐릭터 마스코트 앱 아이콘 (Lanczos 리사이즈·언샤프 보정) — **v0.1.105부터 곤지암셀프(`gonjiam.html` · `gonjiam-manifest.json`) 전용으로 그대로 유지** (돌고래는 `dolgorae-*` 사용) |
| `scripts/generate_icons.py` | 아이콘 재생성 스크립트 (`python3 scripts/generate_icons.py`) — v0.1.105부터 워터마크 제거 마스터(`downloads/kimsojang_v01105_master_*.png`)에서 돌고래 전용 `dolgorae-*` 아이콘 + `ksj-char-*` 캐릭터 생성 |

## 하단 탭

> **v0.1.49부터**: 하단 탭은 마스터(어머님 곤지암 · 대표님 · 안소현님) **현황 · 주문·입금 · 손익·지출 · 업무지시 · 설정**(5탭), 운영(`?mode=ops` — 아버님·동생분) **현황 · 주문·입금 · 업무지시 · 설정**(4탭)이다. **v0.1.90부터** 대표님 화면(index.html) 4번째 탭은 `업무지시` → `CCTV` 로 바뀌었고, **v0.1.92에서 `CCTV` 탭·설정 카드·관련 로직을 모두 제거**해 대표님 화면은 **현황 · 주문·입금 · 손익·지출 · 설정 (4탭)**이다 — 곤지암(`gonjiam.html` · `?mode=ops`)은 종전 **현황 · 주문·입금 · 손익·지출 · 업무지시 · 설정**(5탭) 그대로. 아래 4번 보관증은 v0.1.34에서 UI 숨김을 거쳐 **v0.1.67에서 앱(프론트엔드)에서 완전히 제거**했다(서버 Worker·보관증 데이터는 보존).

1. **현황** — T1~T7 탱크별 재고 한 줄 7열 2D 세로 게이지, 유종별 합계와 잔여일수, ↻ 실시간 동기화 버튼과 상태 배지, **금일 현재까지 판매량**(v0.1.45~46 — 돌고래주유소·곤지암셀프 공통 · 직전 14시 마감 이후 누적 순출고를 드럼·리터·일평균 대비 %로 표시, 지점별 `dolgorae.intradaySales`·`gonjiam.intradaySales` 분리), **일일 판매량 추이**(v0.1.17~18 — 14:00→14:00 24시간 순출고 막대 차트 + 7일 일평균 점선, 유종 필터 전체/경유/휘발유/고급/등유, 최근 일일 판매량·7일 누적·일평균·최고 판매일 요약 — **v0.1.18부터 드럼(1드럼=200L) 우선·리터 보조 표시** — **v0.1.56부터 곤지암셀프도 `gonjiam.dailySalesHistory` 연결 · 13시 기준** — **v0.1.65부터 카드 안 '일자별 판매량 최근 7일' 표 제거, 전체 일자별 내역은 '전체 보기 ›' 모달에서**) , 오피넷 주변 유가 비교(최저가 표시·`실시간 API` 배지). 계정 연결 상태와 아이폰 푸시 알림 카드는 v0.1.23부터 설정 탭으로 이동.
2. **주문·입금** — 매일 확인·입력하는 입금액 계산기(`채권잔액 + max(0, 출하대기 − 여신한도)`), 최근 주문·입고 대조(**v0.1.81**: `배차대기`/`출하대기` 주문이 Worker v18 10분 자동 입고 감지(`autoDeliveries`)와 같은 날짜·유종으로 맞으면 배지 `입고확인` + `탱크 입고 확인 (실출하 확인 전)` — **v0.1.82** 문구 단순화).
3. **손익·지출** — 2026년 11월 POS 정밀 손익(순판매 ○○○L / 17.09억, 재고보정 정밀 순이익 −○○○원, 전쟁지원금 ○○○원 별도 참고), POS 정밀 ↔ 오피넷 공식 전환, 월 고정지출 편집·`localStorage` 저장. **곤지암**(v0.1.47) — 2026년 11월 유류 손익: 오피넷 일별가 기준 유류 차익 ○○○원 − 카드수수료 ○○○원 = **지출 전 순이익 ○○○원**(VAT 포함 ○○○원) · 고정지출 미반영 안내 · e-Biz 입금 장려금 ○○○원 별도 참고.
4. **보관증 (v0.1.19 → v0.1.67 앱에서 제거)** — 발급·조회·마감에 집중. 대표님 PIN 잠금을 열면 **보관증 현황**(미사용 총잔액·오늘 발행액·오늘 사용액), **마감 정산**(새로 발행·주유 사용·아직 안 쓴 총 잔액·집계 구간·`마감하기`), **최근 마감 이력**, **보관증 발급 내역**(발급자 6명·상태 필터, `⚠ 취소 요청` 필터·배너, 6자리 코드·금액·발행/사용/취소 시각·직원·메모, **영수증 사진 보기(모달)**, 취소/복구). 유종 표시는 v0.1.27부터 목록·마감 모달에서 제거. 발급자 PIN 관리는 v0.1.23부터 설정 탭으로 이동.
5. **설정 (v0.1.23 · v0.1.64 정리)** — 사용자에게 필요한 설정만 모은 탭. 위에서 아래로 ① **사용 설명서**(곤지암 전용 — 처음 설정 다시 보기 · 사용 매뉴얼 열기) ② **화면 글자 크기**(곤지암 전용 — 큰 글씨/보통) ③ **손익 비밀번호**(4자리 PIN · Face ID/지문 생체인증) ④ **푸시 알림**(켜기/끄기) ⑤ ~~직원 · PIN 관리~~(보관증용 — **v0.1.67에서 제거**) ⑥ **화면 · 앱 정보**(화면 테마 · 앱 버전). `계정 연결 상태` · `주문 규칙 · 시간` · `매일 자동 스케줄` · `업장 시간 설정` · `자동주문 규칙` · `자동화 연동 안내`는 백엔드 운영용이라 **v0.1.64에서 화면에서 제거**(계산용 기본값·저장값은 유지). 기존 `?tab=rules` 링크는 `설정` 탭으로 자동 매핑.

## 멀티 업장

- **돌고래주유소** — `data/live.json` 에서 실시간으로 동기화되는 기본 업장(실측 데이터). 앱 실행 시와 백그라운드에서 돌아올 때, ↻ 버튼을 누를 때 자동으로 최신 값을 불러옵니다.
- **곤지암 셀프 S-OIL** — 4탱크 샘플/입력 가능 템플릿. '재고 입력'으로 수치를 바꿔 볼 수 있습니다.
- **새 주유소 추가 · 사전예약** — **v0.1.85부터** 상단 업장 배너의 `업장 전환 ›` 문구가 사라지고 배너는 `⛽ + 업장명` 한 줄 정적 배너가 되어 배너 클릭으로는 열리지 않습니다(업장 전환은 상단 헤더 `[돌고래 | 곤지암]` 토글). `#storeSheet` · `#storeModal` 마크업과 로직(`switchStore` · `renderStoreList`)은 그대로 보존합니다. 새 업장은 7탱크 또는 4탱크 템플릿으로 만들고, 사전예약은 이 기기에만 저장됩니다(테스트 단계, 서버 전송 없음).

## 로컬 확인

```bash
cd apps/kimsojang-pwa
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080/ 열기
```

> 서비스 워커는 `https://` 또는 `http://localhost`에서만 동작합니다. `file://`로 열면 화면은 보이지만 설치·오프라인 캐싱은 되지 않습니다.

## GitHub Pages 배포

저장소 루트에 이 폴더의 내용이 올라가면 `https://<계정>.github.io/kimsojang-pwa/`로 열립니다. 모든 에셋 경로가 상대 경로라 서브패스에서도 깨지지 않습니다.

```bash
# 예: 이미 저장소가 있다면
git clone https://github.com/<계정>/kimsojang-pwa.git
cp -r apps/kimsojang-pwa/. kimsojang-pwa/
cd kimsojang-pwa
git add -A && git commit -m "김소장 PWA 1단계 구축"
git push origin main
```

GitHub CLI가 있다면 Pages를 바로 켤 수 있습니다.

```bash
gh api -X POST repos/<계정>/kimsojang-pwa/pages \
  -f "source[branch]=main" -f "source[path]=/"
# 또는 Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root)
```

배포 후 상태 확인:

```bash
gh api repos/<계정>/kimsojang-pwa/pages --jq '.status'
curl -I https://<계정>.github.io/kimsojang-pwa/
```

## Vercel 배포

1. [vercel.com](https://vercel.com)에서 **Add New → Project** → 이 저장소를 Import.
2. Framework Preset: **Other**, Root Directory: 저장소 루트(또는 이 폴더), Build Command·Output Directory는 비워 둡니다(정적 파일).
3. Deploy를 누르면 `https://<프로젝트>.vercel.app` 주소가 나옵니다.

CLI로는 `npx vercel --prod`로 배포할 수 있습니다.

## 푸시 알림 · 주문 확인 팝업 · 미입금 경고 (v0.1.14~16)

- **일일 판매량 추이 (v0.1.17)**: 현황 탭 탱크 카드 아래에 `일일 판매량 추이` 카드를 추가했습니다. `data/live.json`의 `dolgorae.dailySalesHistory`(`[{date, period, diesel, gasoline, premium, kerosene, total}]`, 날짜 오름차순, 단위 L)를 읽어 최근 7일 막대 차트 + 7일 일평균(`dailyAvg` 합계) 점선, 유종 필터 5개(전체·경유·휘발유·고급·등유), 요약 3칸(7일 누적·7일 일평균·최고 판매일), 최신순 일자별 목록(판매량·드럼·평균 대비 증감)을 렌더링합니다. 기록이 없는 업장은 빈 상태 안내를 보여줍니다.
- **일일 판매량 드럼 기준 표시 (v0.1.18)**: `data/live.json`의 원본 데이터(L 정수)와 계산은 그대로 두고 화면 표시만 **드럼수 우선 · 리터 보조**로 바꿨습니다(1드럼 = 200L). 히어로 `181.6 드럼` / 아래 `36,328 L`, 7일 평균 대비 `−14.5 드럼`·`−7.4%`, 3칸 통계(`7일 누적 1,373.1 드럼`·`7일 일평균 196.2 드럼`·`최고 판매일 255.4 드럼`), 범례 `7일 일평균 196.2 드럼`, 막대 위 수치 드럼 소수 1자리(`194.1`, `1.0` 등), 일자별 목록 헤더 `판매량 (드럼)`·각 행 `181.6 드럼`+`36,328 L`·평균 대비 `−14.5 드럼`/`−7.4%`로 표시합니다. 유종 필터를 바꾸면 모든 값이 드럼 기준으로 즉시 다시 계산됩니다.

- **백엔드**: Cloudflare Worker `https://kimsojang-api.hesse1025.workers.dev` (KV `KIMSOJANG_KV`). 이 저장소에는 Worker URL과 VAPID **공개키**만 들어 있고, 관리자 시크릿·VAPID 개인키는 Worker Secret에만 보관합니다.
- **푸시 알림 (v0.1.51부터 제목 `푸시 알림` — 아이폰·안드로이드 공통)**: 설정 탭 첫 번째 `🔔 푸시 알림` 카드에서 `알림 켜기` → 권한 허용 → `pushManager.subscribe` → `POST /api/push/subscribe` (`{ station: 'gonjiam' | 'dolgorae', subscription }` — gonjiam.html·?mode=ops 는 `gonjiam`, index.html 은 `dolgorae`). 아이폰은 홈 화면에 추가한 PWA에서 열어야 하며 일반 사파리 탭에서는 `공유 → 홈 화면에 추가 후 열어 주세요` 안내가 표시됩니다. **안드로이드 삼성 갤럭시는 Chrome에서 열어야 알림 권한이 정상 동작합니다** — 삼성 인터넷에서는 `알림 켜기`가 멈출 수 있어 v0.1.55부터 Chrome으로 안내·자동 전환합니다. `테스트 알림 보내기`는 `POST /api/push/test { endpoint }`로 이 기기 한 대에만 서버 푸시를 보냅니다(**v0.1.80에서 설정 화면 버튼 제거 — Worker 엔드포인트는 유지**).
- **미입금 경고 배너 (v0.1.74)**: 돌고래·곤지암 공통으로 `data/live.json` `orders`에 상태가 `보류`·`입금대기`인 보류주문이 1건 이상이거나 서버 `unpaidAlert`가 활성이면 상단에 빨간 배너 `입금 필요: XX,XXX,XXX원 · 18:00 전`을 표시하고, 누르면 주문·입금 탭 입금 계산기로 이동합니다(금액은 계산기 값·서버 알림·보류주문의 필요 입금액 중 큰 값). 보류주문이 0건(오늘 주문 없음·취소됨)이면 빨간 경고 대신 차분한 초록 톤 배너 `✓ 입금할 금액 없음` + 작은 부제 `보류주문 0건 · 기존 채권잔액 {arBalance}원`을 표시합니다. 돌고래는 Worker `pendingOrder`(status=`held`)도 보류 신호로 봅니다(곤지암 화면에는 섞지 않음).
- **주문 확인·수정 팝업**: `?action=order-confirm` 파라미터나 상단 `오늘 주문 확인 대기` 배너를 누르면 열립니다. 입고 예정일·현재 재고 요약·유종별 체크박스와 수량(28,000L / 20,000L / 직접 입력)·입금액 요약을 보여주고, 하단 좌우 2칸 버튼 **`보류`** / **`주문하기`**(아이콘 없음)로 `POST /api/order-decision`에 결정을 보냅니다.
- **주문 후 필요 입금액 계산 (v0.1.16)**: 팝업의 `필요 입금액(주문 후)`은 선택한 유종·수량의 **신규 주문 합계**를 그대로 보여주던 오류를 고쳐 **`채권잔액 + max(0, (출하대기주문 + 신규 주문 합계) − 여신한도)`**로 계산합니다. 위 줄에 `신규 주문 합계`, 아래 작은 글씨에 `채권잔액 · 출하대기 · 신규 주문 − 여신한도` 산출 근거를 함께 표시하고, 체크·수량을 바꿀 때마다 실시간 다시 계산합니다. 여신 한도가 아직 0이거나 단가가 없는 유종은 서버 `expectedDeposit`으로 폴백합니다.
- **실시간 자동 팝업 (v0.1.15)**: 홈 화면 아이콘으로 앱을 그냥 열어도 `/api/state`의 `pendingOrder`가 `pending`이면 주문 확인 팝업이 자동으로 뜹니다. 10초 주기(화면이 보일 때)로 확인하고 `visibilitychange`·`focus`·`online`·↻ 버튼에서도 즉시 확인합니다. 닫기(×)로 닫은 주문은 그 세션 동안만 자동 재오픈을 막고, 배너를 누르면 언제든 다시 열립니다. 주문이 없거나 `held`/`approved`/`completed`로 바뀌면 열려 있던 팝업을 자동으로 닫습니다.

## 직원용 디지털 보관증 (v0.1.19)

- **직원용 링크**: `https://hesse1025-dotcom.github.io/kimsojang-pwa/staff.html` (대표님 앱과 완전히 분리 — 탱크·매출·e-Biz·주문 데이터 없음)
- **로그인**: 발급자 6명(**주민호 · 안소현 · 박재선 · 김동기 · 천봉진 · 박진석**) 중 본인 이름 선택 → 처음 한 번은 **본인이 4자리 PIN을 직접 설정**(두 번 입력 확인)하고 바로 로그인, 이후엔 PIN 로그인. 로그인하면 **7일 세션**이 `localStorage`에 남아 매번 PIN을 치지 않아도 된다. 우상단 `로그아웃` 버튼으로 공용 기기에서 끊을 수 있다.
- **보관증 발급**: 금액(`30,000원`·`50,000원`·`○○○원` 3버튼 고정, 기본 `50,000원` — v0.1.32) → 장수(1~50장, 자동 합계) → 결제 영수증 사진 1장(카메라 직찍 필수, 가로 최대 900px JPEG로 자동 압축) → 손님 휴대폰 번호(선택) → 메모(선택, 접힘) → `발급`. 유종 선택 UI는 v0.1.27부터 제거(Worker 호환용으로 발급 요청에 `fuel:'diesel'`만 조용히 전송). 차량번호 입력은 두지 않는다.
- **손님 전달용 디지털 보관증(쿠폰 티켓)**: 발급 즉시 S-OIL 딥그린 + 노란 배지의 모바일 쿠폰이 뜬다 — 상단 `S-OIL 돌고래주유소` / `디지털 유류보관증`, `○○○원`, 정사각 QR, 굵은 6자리 번호(`482 - 915`), 점선 절취선 + 좌우 반원 홈, 하단 `발행일시`·`1회용 · 사용 후 자동 잠금`. **v0.1.33부터 직원 화면에는 쿠폰 저장·공유·전달 버튼이 없다** — 직원은 화면의 QR·6자리 코드를 그대로 손님께 보여 주고, 손님 번호를 입력하면 알림톡 자동 발송을 시도한다.
- **사용완료 처리**: 6자리 번호 입력(자동 `000-000` 표기) → `조회` → 같은 쿠폰 티켓으로 상태 표시(미사용 초록 `사용 가능` / 사용 후 반투명 회색 + 기울어진 `사용 완료` 스탬프 / 취소 시 `취소됨` 스탬프) + 결제 영수증·메모 → `사용완료 처리` 1터치(확인 후 영구 잠금). 이미 사용된 번호는 서버가 409로 막고 `이미 사용된 보관증이에요`로 표시한다.
- **오늘 내 내역**: 오늘 본인이 발행·사용완료 처리한 건과 합계만 간단히 보여준다.
- **QR**: `staff.html?code=482915` 주소를 담는다(직원 폰으로 찍으면 로그인 후 번호 자동 입력되어 사용조회). 손님용 페이지는 로그인 없는 `coupon.html?code=482915`(단건)·`wallet.html?batch=BATCH_ID`(10장 이상 묶음)이며, v0.1.33부터 직원 화면에는 이 링크를 공유·복사·문자로 보내는 버튼을 두지 않는다.
- **보안**: PIN은 평문으로 저장하지 않고 Worker KV에 직원별 랜덤 솔트 + PBKDF2-HMAC-SHA256 해시로만 보관한다. 보관증 레코드는 Durable Object(`VoucherMutex`) 단일 인스턴스에서 직렬 처리해 동시 중복 사용·경합을 구조적으로 차단한다. 로그인 5회 연속 실패 시 15분 잠금(직원별·IP별, 429), 6자리 코드 오조회 20회/5분 초과 시 429, 대표님이 직원 PIN을 초기화하면 `pinVersion`이 올라 기존 직원 세션(7일 자동 로그인 포함)이 즉시 무효화된다. 공개 저장소에는 PIN·시크릿·전화번호·계좌번호가 없다.
- **직원용 홈 화면 추가**: `staff.html`을 사파리에서 열고 공유 → 홈 화면에 추가하면 「보관증」 아이콘으로 설치된다(`staff-manifest.json`).

### v0.1.122 업데이트 (2027-01-02) — 💰 10~12월 전쟁지원금 포함 합계 통일 + 구분 줄

- **배경**: 대표님 지시 `"그래"` · `"통일해야지"` (질문: "10월·11월도 12월이랑 똑같이 큰 숫자를 전쟁지원금 포함 합계로 통일하고, 아래에 순이익 / 전쟁지원금 구분 줄을 달아 드릴까요?").
- **적용 규칙 (`app.js`)** — `pnlHistWar(m)` = `warSupport > 0 ? warSupport : (warSupportEst > 0 ? warSupportEst : 0)` · `pnlHistBarValue(m)` = `pnlHistWarBase(m) + pnlHistWar(m)` (`isSimpleView()` 면 합산 안 함) · `war == 0` 이면 기존 그대로.
- **돌고래 (대표님 보기 · `?mode=s` 아님)**
  - 10월: `지출 전 합계 (전쟁지원금 포함)` **`+77,336,883원`** (`22,917,213 + 54,419,670`) · 구분 줄 `지출 전 순이익 +2,292만 원` / `전쟁지원금 +5,442만 원` · 상세 `전쟁지원금 (별도) +54,419,670원` → `전쟁지원금 포함 합계 +77,336,883원`.
  - 11월: `11월 최종 합계 (전쟁지원금 포함)` **`+25,929,350원`** (`−135,490 + 26,064,840`) · 구분 줄 `순이익 −14만 원` / `전쟁지원금 +2,606만 원` · 상세 `월 최종 순이익 −135,490원` → `전쟁지원금 포함 합계 +25,929,350원`.
  - 12월: `12월 잠정 합계 (전쟁지원금 포함)` **`+30,357,682원`** (`1,542,502 + 28,815,180`) · 구분 줄 `순이익 +154만 원` / `전쟁지원금 예상 (12/30 출하 기준) +2,882만 원` (v0.1.121 그대로).
- **곤지암 (어머님 기본 보기)**
  - 10월: `지출 전 합계 (지원장려금 포함)` **`+29,446,848원`** (`9,478,308 + 19,968,540`) · 구분 줄 `지출 전 순이익 +948만 원` / `지원장려금 +1,997만 원`.
  - 11월: `지출 전 합계 (지원장려금 포함)` **`+19,991,075원`** (`12,468,635 + 7,522,440`) · 구분 줄 `지출 전 순이익 +1,247만 원` / `지원장려금 +752만 원`.
- **월별 막대** — war > 0 인 달은 포함 합계 기준 높이·aria-label(활성 달 `7,734만` · `2,593만` · `3,036만` · `2,945만` · `1,999만`). 1~9월은 기존 그대로.
- **`?mode=s` · `?mode=ops`** — 전용 보기에서는 합산하지 않고 `전쟁지원금|지원금|장려금|숨김|제외` 0건(돌고래 12개월 · 곤지암 11개월 전체) · `?mode=ops` 는 손익 카드 미노출 그대로.
- **무변경** — `data/live.json` · `styles.css` · `manifest.json` · 아이콘 · POS 탭(v0.1.120) · 더블탭 확대 방지 · Worker(v25).
- **캐시 버스팅**: `APP_VERSION = 'v0.1.122'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.122'` · `app.js?v=135` · `styles.css?v=105` · `index.html`·`gonjiam.html` `appVersion v0.1.122`.
- **검증**: `work/kimsojang-pwa-v01122-tests/test_v01122.py`.

### v0.1.121 업데이트 (2027-01-02) — 💰 12월 손익 전쟁지원금 포함 합계 + 곤지암 어머님 지원장려금 표시

- **배경**: 대표님 지시 `"구분 하는데 그래도 내가 보는 앱은 포함 시켜서 보이게 해"` · `"엄마는 곤지암 전쟁 지원금 보이게 해 줘. 그러면 엄마는 알아야 되니까"`.
- **돌고래 2026-12 (대표님 보기 · `?mode=s` 아님)** — 비공개 KV `pnl:history` 돌고래 `2026-12` 에 **`warSupportEst`** `28,815,180원`(`12/1~12/30` e-Biz 실출하 `960,506 L` × `30원` · 고급휘발유 `32,000 L` 제외) · `warSupportEstLabel` `전쟁지원금 예상 (12/30 출하 기준)` · `warSupportEstNote` · `netWithWarSupportEst` `30,357,682` 를 추가(`finalNetProfit` `1,542,502` 는 그대로, `warSupport` 0 유지).
  - 히어로: `12월 잠정 합계 (전쟁지원금 포함)` **`+30,357,682원`** · 부제 `잠정 · 약 +3,036만 원 (순이익 + 전쟁지원금 예상)`.
  - 구분 내역 줄(`#pnlHistWarSplit` · 히어로 바로 아래): **`순이익 (별도) +154만 원`** / **`전쟁지원금 예상 (12/30 출하 기준) +2,882만 원`**.
  - 상세 줄: `월 최종 순이익 +1,542,502원` → `전쟁지원금 예상 (12/30 출하 기준) +28,815,180원` → `전쟁지원금 포함 합계 +30,357,682원`. 12월 막대도 포함 합계 기준. 11월(`−135,490원`)·10월 등 확정월은 기존 그대로(`전쟁지원금 (별도)` 줄).
- **"복잡한 말들은 빼" (스크린샷 빨간 동그라미 3곳)** — ① 상단 노란 잠정 안내 배너(`#pnlHistProv`) 제거(기준 태그 `POS 잠정` 만) ② 표 중간 회색 `잠정 — 미반영: …` 줄 제거 ③ 카드 하단 긴 각주(`#pnlHistNote`) 비움. `index.html` 의 `#pnlHistProv` 요소도 삭제(캐시된 옛 HTML 대비 `renderPnlHistory` 가 비우고 hidden).
- **`?mode=s`(안소현님) · `?mode=ops`** — 전용 보기에서는 `warSupportEst` 를 더하지 않고 `12월 잠정 순이익 +1,542,502원`만 표시(`전쟁지원금|지원금|장려금|숨김|제외` 0건 · 12개월 전체 확인). `hideExtra = simple` 로 바꿔 곤지암 `?mode=s` 도 같은 규칙.
- **곤지암 어머님(`gonjiam.html`)** — `initViewMode()` 의 `isGonjiamMode() → viewMode='s'` 강제를 해제(`?mode=s` 명시 또는 `?mode=ops` 만 `s`). 기본 진입 + PIN 해제 뒤 `📊 월별 손익` 에서 `지원장려금 (별도)`(11월 `+7,522,440원` · 10월 `+19,968,540원`) · `판매장려금 (별도)`(11월 `+676,410원`) 표시. `?mode=ops` 는 손익 탭 미노출 · 4탭(현황·주문·입금·업무지시·설정) 유지.
- **캐시 버스팅**: `APP_VERSION = 'v0.1.121'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.121'` · `styles.css?v=105` · `app.js?v=134` · `index.html`·`gonjiam.html` `appVersion v0.1.121` · `gonjiam.html` 자산 쿼리 `styles.css?v=105` · `app.js?v=134`.
- **검증**: `work/kimsojang-pwa-v01121-tests/test_v01121.py` (아래 보고 참조).
- **실서버 (2027-01-02 23:37 KST)**: `POST /api/admin/set-pnl` 200 `{bytes:39075, dolgoraeMonths:12, gonjiamMonths:11}` → 관리자 `GET /api/pnl/history` 에서 `warSupportEst: 28815180` · 과거 11개월·곤지암 동일 · 무인증 `401`.

### v0.1.114 업데이트 (2027-01-01) — 📊 돌고래 2026년 12월 손익 잠정 반영 (pnl:history 2026-12 · 월별 손익 카드 잠정 표시)

- **배경**: 대표님께서 `손익·지출` 탭을 보시고 **`"손익 계산 12월이 안 돼 있는데 아직 12월이"`** 라고 지적 — 오늘 오전 12월 POS 실측은 `pnl:live` 에만 들어가고 월별 손익 추이 카드가 읽는 `pnl:history` 에는 `2026-12` 가 아직 없었음. 추가 말씀: **`"에쓰오일 공급가가 e-Biz에 아직 안 올라온 상태라서 아마 최종은 아니고 잠정치로 계산해야 될 거"`**.
- **KV `pnl:history` (비공개)** — `dolgorae` 에 `2026-12` 항목 추가(`POST /api/admin/set-pnl` 200 → `dolgoraeMonths: 12` · `gonjiamMonths: 11`). `provisional:true` · `status:'provisional'` · `basisTag:'POS 잠정'` · `shortLabel:'2026년 12월 (잠정)'` · `basisNote`/`provisionalNote`/`footnote` 에 미반영 사유 명시. 기존 돌고래 2026-01~11 · 곤지암 11개월은 deep-equal 무변경 검증.
- **2026-12 잠정 수치(원)** — 매출 1,886,332,261(판매량 1,056,606.352L · 27,946건 · 평균 1,785.27원/L) · e‑Biz 매입 1,769,702,107(매입량 1,020,685L) · 재고보정 +63,514,637 · 재고보정 원가 1,833,216,744 · **유류 차익 53,115,517**(50.27원/L) · 카드수수료 27,218,765(1.5% · 카드매출 1,814,584,319원) · 지출 전 순이익(VAT 포함) 25,896,752 · 지출 전 순이익(공급가 ÷1.1) 23,542,502 · 월 고정지출 22,000,000 · **잠정 최종 순이익 +1,542,502**. 유종별 차익: 경유 15,591,115(26.89원/L) · 무연 17,752,818(42.38원/L) · 고급 17,356,437(389.41원/L) · 등유 2,415,147(180.99원/L).
- **잠정 표시(11월 ‘확정’과 구분)** — ① 기준 태그 `POS 잠정`(경고색 `tag-warn`) ② 부제 `POS 실측 잠정 · 부가세 반영 공식` ③ 카드 상단 배너 `#pnlHistProv`(신설 · `index.html`) `잠정치 — S-OIL e-Biz 최종 공급가(월평가격) 미반영 · 판매장려금·전쟁지원금·일부 수선비 미반영 (1/7 정산 후 확정 예정)` ④ 히어로 `12월 잠정 순이익 (고정지출 반영)` · 부제 `잠정 · 지출 전 순이익 …` ⑤ 손익 행 사이 `잠정 — 미반영: S-OIL e-Biz 최종 공급가(월평가격) · 판매장려금 · 전쟁지원금 · 일부 수선비 (1/7 정산 후 확정)` ⑥ 선택 옵션 `2026년 12월 (잠정)` ⑦ 하단 주석. `?mode=s`(안소현님 전용)는 `잠정치 — S-OIL e-Biz 최종 공급가(월평가격) 미반영 (1/7 정산 후 확정 예정)` 만 표시(금지어 미노출).
- **app.js 하드코딩 정리** — `pnlHistBarValue` → `m.finalNetProfit != null` · 히어로 라벨 → `heroMon + '월 ' + (잠정/최종) 순이익` · `pnlHistSub` → `m.basisTag === 'POS 정밀'` / 잠정 분기 · `pnlHistIsProvisional(m)` 신설(`provisional===true` 또는 `status==='provisional'` 또는 `basisTag` 에 ‘잠정’). 11월 확정(−135,490원 · 판매장려금·전쟁지원금 행) · 1~10월(수급 정밀) · 곤지암 11월 표시는 종전과 동일. `pnlApplyPrivateLive` 의 `novEntry(2026-11)` 유지.
- **pnl:live 문구 보강** — 돌고래 `2026-12` 의 `statusNote`(`12월 POS 실측 기준 잠정치 · S-OIL e-Biz 최종 공급가(월평가격) 미반영 · 2027-01-07 정산 확정`)와 `footnote` 에도 같은 문구 추가(`set-pnl-live` 부분 병합 · 숫자·11월·곤지암·liveMargin·purchaseCost 무변경 검증).
- **버전·캐시**: `APP_VERSION = 'v0.1.114'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.114'` · `styles.css?v=98` · `app.js?v=127` · `index.html` `appVersion v0.1.114`. **`gonjiam.html`·곤지암 `pnl:history`·`data/live.json`·`manifest.json`·아이콘 무수정**(곤지암은 지시 시에만 변경 — v0.1.113 링크 그대로).
- **검증**: `work/kimsojang-pwa-v01114-tests/test_v01114_dec_pnl_provisional.py` **135/135 PASS** — 버전·캐시버스터 · HTML · app.js 정적 · QuickJS 렌더(돌고래 12월 잠정 기본 선택 · 태그·배너·히어로·행·주석·막대 · 11월 확정 회귀 없음 · 1월 수급 정밀 회귀 없음 · 곤지암 11월 회귀 없음 · `?mode=s` · ops 숨김) · CSS · pnl:history 수치 정합성(매출 − (매입+재고보정) = 유류차익 · ÷1.1 · 고정지출 차감 · 유종별 합) · `data/live.json` 에 손익 수치 없음 · 곤지암/라이브 무변경.
- **실서버 (2027-01-01 14:53 KST)**: `POST /api/admin/set-pnl` 200 `{bytes:38423, dolgoraeMonths:12, gonjiamMonths:11}` → 관리자 `GET /api/pnl/history` 에서 `2026-12` 반환 OK · 전후 비교로 과거 11개월·곤지암 동일 · 무인증 `/api/pnl/history`·`/api/pnl/live` 401 유지 · `/api/health` Worker `v23` 그대로.
- **1/7 정산 때 갱신할 항목**: ① S-OIL e-Biz 최종 공급가(월평가(12월분) 확정 단가로 매입원장·원가 재계산(12/31 휘발유 28,179L 추정 1,724원 포함) ② 12월 판매장려금(S-OIL) 반영(`incentive`) ③ 12월 전쟁지원금(`warSupport`) ④ 동양서비스 수선비 8,906,700원(공급가 8,097,000원) 지출 반영 ⑤ 재고 감소 36,186L 를 기초·기말 실측으로 교체 ⑥ 월 고정지출 확정치 ⑦ 위 반영 후 `provisional` 해제 · `basisTag:'POS 정밀'` · `shortLabel/monthLabel` 잠정 문구 제거 · `finalNetProfit` 확정.

### v0.1.113 업데이트 (2027-01-01) — 🔒 곤지암 어머님 전용 손익 PIN 분리 (Worker v23 · 최초 1회 직접 설정)

- **배경**: 대표님께서 `"엄마가 비번이 안된다고 하는데"` → `"비번 초기화"` → **`"2번"`(곤지암 어머님 전용 손익 4자리 비번 따로 분리)** 을 확정 지시 — 곤지암 어머님은 대표님 비번과 따로, 어머님만 아는 4자리 비밀번호를 직접 만듭니다.
- **Worker v23** — 새 KV `pnl:gonjiam:pin`(PBKDF2-SHA256 20,000회 · `safeEqual`) · `GET /api/pnl/status?who=gonjiam` → `{ok, who, pinSet}`(공개·비민감·다른 who 400) · `POST /api/pnl/setup-gonjiam-pin {pin}`(미설정일 때만 1회 · 이미 있으면 409 `already_set` · 성공 시 7일 `pn_` 토큰 즉시 발급) · `POST /api/pnl/unlock {pin, who:'gonjiam'}`(미설정 409 `pin_not_set` · 실패 5회/15분 429 · `voucher:fail:pnl:gonjiam`·IP) · `POST /api/admin/pnl/reset-gonjiam-pin`(ADMIN_SECRET · PIN 삭제 + 실패 카운터 삭제 + 기존 세션 무효화) · `who:'gonjiam'` 토큰은 **곤지암 데이터만** 반환(history `dolgorae: []`, live 에 `dolgorae` 없음).
- **PWA v0.1.113** — `gonjiam.html`(`?mode=ops` 제외)만 `who:'gonjiam'` · 토큰 키 `ksj_pnl_token_gonjiam_v1` 분리(돌고래·안소현 `ksj_pnl_token_v1` 유지) · 손익 탭에서 status 확인 후 미설정이면 **어르신용 큰 글씨 최초 설정**(`어머님 전용 비밀번호 4자리를 만들어 주세요` → `같은 숫자 4자리를 한 번 더 눌러 주세요` → 불일치 `다시 확인해 주세요` → 일치 시 `setup-gonjiam-pin` → 즉시 해제) · 설정돼 있으면 `어머님 비밀번호 4자리를 입력해 주세요` · 설정 탭 안내 한 줄 · 기존 캐릭터 분기(v0.1.112) 유지.
- **버전·캐시**: `APP_VERSION = 'v0.1.113'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.113'` · `styles.css?v=97` · `app.js?v=126` · `index.html`·`gonjiam.html` `appVersion v0.1.113`. `data/live.json`·`manifest.json`·아이콘 무수정.
- **검증**: 신근 `work/kimsojang-pwa-v01113-tests/test_v01113_gonjiam_pin.py` **116/116 PASS** — ① 버전·캐시버스터(`v0.1.113` · `app.js?v=126` · `styles.css?v=97` · APP_SHELL) ② HTML(gonjiam 게이트 `어머님 비밀번호 4자리를 입력해 주세요` · 설정 탭 안내 한 줄 · index 는 기존 `보관증…` 유지 · 동그라미 4개) ③ QuickJS 렌더·동작 — 곤지암 손익 탭 → `GET /api/pnl/status?who=gonjiam` 1회 → `pinSet:false` → `setup1`(큰 글씨 `어머님 전용 비밀번호 4자리를 만들어 주세요`) → 4자리 자동 `setup2`(`같은 숫자 4자리를 한 번 더 눌러 주세요`) → 불일치 `다시 확인해 주세요` 후 `setup1` → 일치 시 `POST /api/pnl/setup-gonjiam-pin {pin}` → **즉시 해제** · 토큰은 `ksj_pnl_token_gonjiam_v1` 에만 · `pinSet:true` → `어머님 비밀번호 4자리를 입력해 주세요` → `POST /api/pnl/unlock {pin, who:'gonjiam'}` · 409 `pin_not_set` → `setup1` · 401 → 토큰 삭제 후 status 재확인 → `setup1` · 설정 409/400/네트워크 오류 처리 ④ 격리 — `gonjiam.html?mode=ops` 는 status 포함 **요청 0건** · `index.html`(돌고래) `who:'owner'`·`?mode=s` `who:'안소현'`·문구 `보관증…`·토큰 키 `ksj_pnl_token_v1` 유지 · status 요청 0건 ⑤ CSS 큰 글씨 게이트 · 캐릭터 분기(v0.1.112) 유지 · `data/live.json`·`manifest.json`·아이콘 무변경. Worker 오프라인 하네스 `work/tmp-v23/harness.py` **116/116 PASS** · 회귀 v17 18/18 · v18 51/51 · v19 102/102 · v20 70/71 · v21 129/130 · v22 45/46 (FAIL 은 `/api/health` 버전 기대값뿐).
- **배포 후 실측 (2027-01-01 10:43~10:50 KST)**: Worker `v23` deployment `d8e7bf354b10425aa711362ed01c2352` — 실서버 `/api/health` `{"ok":true,"service":"kimsojang-api","v":23}` · `GET /api/pnl/status?who=gonjiam` → `200 {"ok":true,"who":"gonjiam","pinSet":false}` · `who=owner` → 400 · `/api/pnl/history`·`/api/pnl/live` 무인증 **401** · `/api/admin/pnl/reset-gonjiam-pin` 무인증 401 · 실서버 `setup-gonjiam-pin` 은 호출하지 않음(PIN 미설정 유지). PWA `git push` `a71c8a6` → GitHub Pages `built` (`a71c8a6e5bd52d6cf7d2563b0e815f1f8066b716`, 10:49 KST) — 배포 `sw.js`(CACHE_NAME `kimsojang-pwa-v0.1.113`) · `app.js`(APP_VERSION `v0.1.113`) · `gonjiam.html` · `index.html` · `styles.css` 5파일 md5 로컬과 일치. 실배포 `gonjiam.html` 손익·지출 탭 → `GET /api/pnl/status?who=gonjiam` 후 **`어머님 전용 비밀번호 4자리를 만들어 주세요`** + 큰 글씨 키패드(80px) + `어머님만 아는 4자리 숫자예요. 처음 한 번만 만들면 돼요.` 표시 · 설정 전이라 `pinSet:false` 유지 · `index.html` 은 기존 `보관증 비밀번호 4자리를 입력해 주세요` 그대로 · 곤지암 캐릭터(v0.1.112 이전 복원분) 유지. 스크린샷 `downloads/kimsojang_v01113_gonjiam_pin_setup.png` (1920×945).
- **실서버 주의**: 실서버에서 `setup-gonjiam-pin` 을 미리 호출하지 않습니다 — 어머님이 앱에서 직접 설정하실 때까지 `/api/pnl/status?who=gonjiam` 은 `pinSet:false` 입니다.

### v0.1.112 업데이트 (2026-12-31) — ↩️ 곤지암(공용) 캐릭터 이전 버전 복원 · 돌고래 새 3D 캐릭터 유지

- **배경**: 대표님이 `"곤지암은 바꾸지 말고 그대로 둬"` 라고 지시 — 어머님이 보시는 곤지암 화면은 기존 캐릭터 그대로, 돌고래만 v0.1.111 새 3D 캐릭터 사용.
- **복원 파일 7종 (곤지암 공용, `b0a52cf` = v0.1.111 직전 캐릭터)**: `icons/icon-512.png` · `icon-192.png` · `icon-maskable-512.png` · `icon-maskable-192.png` · `apple-touch-icon.png` · `favicon-32.png` · `header-avatar.png`. md5는 직전 커밋과 모두 일치(예: `header-avatar.png` `9fe26fa012a760983970b86d85ceea55` · `icon-512.png` `511d2d216da6014c8af931f68a13741d`).
- **유지 파일 10종 (돌고래 새 캐릭터, `543d98a` 그대로)**: `icons/dolgorae-*` 7종 + 어워드 팝업 캐릭터 `icons/ksj-char-green-wink.png` · `yellow-gauge.png` · `mint-thumb.png`. md5는 v0.1.111과 모두 일치(예: `dolgorae-header-avatar.png` `188a9df7618b0c60ba29947bc056b353` · `ksj-char-*` `12781a780fc87cbd288dbb1c6672aff8`).
- **어워드 팝업 캐릭터 분기**: 곤지암(`gonjiam.html` · `?station=gonjiam` · index 곤지암 전환)은 `AWARD_CHAR_GONJIAM = 'icons/header-avatar.png?v=4'`(복원된 이전 공용 캐릭터), 돌고래(`index.html`)는 `AWARD_CHAR_BY_ID`·`AWARD_CHAR_DEFAULT`(`ksj-char-*?v=2` · `dolgorae-header-avatar.png?v=2` — 새 캐릭터) 그대로. `index.html` 어워드 아바타 초기 `src`도 `icons/dolgorae-header-avatar.png?v=2` 로 맞춤.
- **스크립트 안전장치**: `scripts/generate_icons.py` 는 돌고래 전용(`dolgorae-*`)·`ksj-char-*` 만 새 캐릭터로 생성하고 공용(곤지암) 아이콘은 덮어쓰지 않게 수정.
- **버전·캐시**: `APP_VERSION = 'v0.1.112'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.112'` · `styles.css?v=96` · `app.js?v=125` · `gonjiam-manifest.json?v=6` · 공용 아이콘 `?v=8` · `header-avatar.png?v=4` · 돌고래 아이콘·`ksj-char-*` `?v=2` 유지 · `manifest.json?v=7` 유지 · `index.html`·`gonjiam.html` `appVersion v0.1.112`. `data/live.json` 무수정.
- **검증 (2026-12-31 22:20 KST · Pages 배포 후 실측)**: 신규 `work/kimsojang-pwa-v01112-tests/test_v01112_gonjiam_restore.py` **63/63 PASS** — 복원 7종 = `b0a52cf` md5 · 유지 10종 = `543d98a` md5 · 어워드 팝업 분기 · 캐시버스터·APP_SHELL · `app.js`/`sw.js` 문법 · `data/live.json`·`manifest.json` 무변경.
- **배포 확인**: `git push` `a7cb2d2` → GitHub Pages `built` (`a7cb2d2185386d56f40a88c3bb06e9191f2fbb7d`). 배포 `sw.js` `CACHE_NAME='kimsojang-pwa-v0.1.112'` · 배포 `app.js` `APP_VERSION='v0.1.112'` · 코드·매니페스트 6파일 + 아이콘 18종 모두 로컬과 배포본 md5 일치(곤지암 `header-avatar.png` `9fe26fa0…` = 이전 캐릭터 / 돌고래 `dolgorae-header-avatar.png` `188a9df7…` = 새 캐릭터). 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/gonjiam.html` 헤더 아바타 `icons/header-avatar.png?v=4` · 어워드 팝업 아바타도 `icons/header-avatar.png?v=4` · `v0.1.112` / `index.html` 헤더·어워드 아바타 `icons/dolgorae-header-avatar.png?v=2` · `v0.1.112` 확인. 스크린샷 `downloads/kimsojang_v01112_gonjiam_header.png` · `downloads/kimsojang_v01112_dolgorae_header.png`.
- **참고**: 이미 홈 화면에 설치된 PWA 아이콘은 iOS가 설치 시점 아이콘을 저장하므로, 아이콘 변경은 앱 삭제 후 다시 홈 화면에 추가해야 보인다(기존과 동일).

### v0.1.111 업데이트 (2026-12-31) — 🎨 김소장 새 3D 캐릭터 전면 교체 (공용·돌고래 아이콘 · 헤더 아바타 · 어워드 캐릭터 3종 · 워터마크 제거)

- **배경**: 대표님이 새 김소장 캐릭터 이미지(S-OIL 초록·골드 제복 · 동그란 금테 안경 · 오른손 엄지척 · 왼손 주유 노즐 · 연한 노란 배경 · 2048×2048)를 보내며 앱의 캐릭터 이미지를 모두 교체해 달라고 지시.
- **워터마크 제거**: 원본 오른쪽 아래(1888~1983 px) 4각 별(Gemini 다이아몬드)을 주변 배경색으로 inpaint 복원해 제거 → 마스터 `downloads/kimsojang_v01111_master_yellow_pump.png`.
- **재생성 파일 17개**: 공용 `icons/icon-512·192.png` · `icon-maskable-512·192.png` · `apple-touch-icon.png` · `favicon-32.png` · `header-avatar.png` + 돌고래 전용 `icons/dolgorae-*` 7종 + 어워드 캐릭터 `icons/ksj-char-green-wink.png` · `ksj-char-yellow-gauge.png` · `ksj-char-mint-thumb.png`(256px).
- **헤더 아바타**: 모자 꼭대기·안경·얼굴이 원형 골드링 안에 다 들어오는 크롭(413,205)–(1613,1405) → 192px RGBA.
- **버전·캐시**: `APP_VERSION = 'v0.1.111'` · `CACHE_NAME = 'kimsojang-pwa-v0.1.111'` · `styles.css?v=95` · `app.js?v=124` · `manifest.json?v=7` · `gonjiam-manifest.json?v=5` · 공용 아이콘 `?v=7` · `header-avatar.png?v=3` · 돌고래 아이콘 `?v=2` · `ksj-char-*` `?v=2` · `index.html`·`gonjiam.html` `appVersion v0.1.111`. `data/live.json` 무수정.
- **검증 (2026-12-31 20:32 KST · Pages 배포 후 실측)**: `git push` `543d98a` → GitHub Pages 반영 확인. 배포 `sw.js` `CACHE_NAME='kimsojang-pwa-v0.1.111'` · 배포 `app.js` `APP_VERSION='v0.1.111'` · 배포 `index.html`·`gonjiam.html` `appVersion v0.1.111` 및 `?v=` 갱신(공용 아이콘 7 · `header-avatar` 3 · 돌고래 2 · `manifest.json` 7 · `gonjiam-manifest.json` 5 · `app.js` 124 · `styles.css` 95) — 코드 5파일·매니페스트 2파일·아이콘 17종 모두 로컬과 배포본 md5 일치. 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` 헤더에 새 캐릭터 아바타 표시 확인. 워터마크 제거 전/후 비교와 아이콘 미리보기: `downloads/kimsojang_v01111_icon_preview.png` · 실배포 화면 `downloads/kimsojang_v01111_live_header.png` · 마스터 `downloads/kimsojang_v01111_master_yellow_pump.png`.
- **참고**: 이미 홈 화면에 설치된 PWA 아이콘은 iOS가 설치 시점 아이콘을 저장하므로, 새 아이콘은 앱 삭제 후 다시 홈 화면에 추가해야 보인다(기존과 동일).

### v0.1.110 업데이트 (2026-12-30) — 🧹 금일 판매량 기간줄·이송칩 제거 · ▲ 어제 돌파는 이송 차감된 숫자 기준

- **배경**: 대표님께서 금일 판매량 카드 캡처에 빨간 동그라미로 기간 줄(`12/29 14:03 마감 이후 · 12/30 12:20 기준`)과 `이송 제외` 칩을 지목하며 `"이거 지워 버려 그냥 이송 제외도"` 라고 지시. 이어 `▲ 어제 돌파` 배지를 이송 차감된 숫자 기준으로 표시하는 안(`지금 +1.8드럼`)을 선택.
- **기간 줄 제거**: `금일 판매량` 제목 아래 기간/기준 시각 줄(`#intradayPeriod`)을 돌고래(`index.html`)·곤지암(`gonjiam.html`) 모두 화면에서 제거.
- **칩 제거**: 우측 상단 `이송 제외` 칩 표시 제거 — `진행 중`(마감 직후 문구 포함) 칩도 함께 제거해, 제목 우측에는 **`▲ 어제 돌파 +X.X드럼`** 조용한 배지 칩만 표시.
- **어제 돌파 기준**: Worker v22 가 탱크 이송(`transferDetected`)을 이미 차감한 `intradaySales.total` 로 어제 마감과 비교 — `prevDayBeatEvaluate()` 의 이송 보류 한 줄 제거(예: 168.8 드럼 > 어제 167.0 드럼 → `▲ 어제 돌파 +1.8드럼`).
- **유지**: Worker v22 탱크 이송 자동 차감(`transferDetected`·`transferLiters`·`transferNote` 정규화) · 낮 축하 팝업(`intraday-early-beat`) 이송 보류 안전장치 · `data/live.json`·Worker 무수정.
- **캐시**: `APP_VERSION = 'v0.1.110'` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.110'` · `styles.css?v=94` · `app.js?v=123` · `index.html`·`gonjiam.html` `appVersion v0.1.110`.
- **검증 (2026-12-30 12:39 KST · Pages `built` `1be14f4` 배포 후 실측)**: 신규 `work/kimsojang-pwa-v01110-tests/test_v01110_intraday_clean.py` **71/71 PASS** — ① 기간 줄 비노출(새 HTML 요소 없음·과거 캐시 HTML 빈 값/hidden) ② `이송 제외`·`진행 중` 칩 비노출(이송·정상·0 L 모두) ③ 이송 감지 중에도 Worker v22 차감 `total` 그대로 표시(33,760 L → 168.8 드럼) · 차감 숫자 기준 `▲ 어제 돌파 +1.8드럼` · 낮 축하 `intraday-early-beat` 보류 유지(dolgorae·gonjiam) ④ 정상일 `▲ 어제 돌파 +6.5드럼` 유지 ⑤ 돌고래·곤지암 동일(헤더 HTML 동일 · 곤지암 이송일 +5.5드럼) · transferDetected/transferLiters/transferNote 정규화 3곳 유지 · CSS · `data/live.json` 무변경. 기존 회귀(버전·캐시버스터 기대값과 v0.1.110 변경분만 갱신한 `work/kimsojang-pwa-v01110-tests/regress/`): v0.1.106 **127/127 PASS** · v0.1.107 **58/58 PASS** · v0.1.108 **64/64 PASS** · v0.1.109 **130/130 PASS**.
- **실배포 화면 실측 (12:39 KST · Worker v22 하이레벨 12:30 값 `transferDetected: true` · `transferLiters: 5,376` · `total: 34,233 L`)**: 돌고래 `금일 판매량` 카드 — 기간 줄 없음 · `이송 제외`/`진행 중` 칩 없음 · 차감된 34,233 L = **171.2 드럼** 기준 **`▲ 어제 돌파 +4.2드럼`** 배지 칩 표시(어제 12/29 33,391 L = 167.0 드럼 대비 +842 L).
- **스크린샷**: `downloads/kimsojang_v01110_dolgorae_clean.png` (실배포 전체 화면 1920×945) · `downloads/kimsojang_v01110_dolgorae_clean_card.png` (금일 판매량 카드 확대 크롭).

### v0.1.109 업데이트 (2026-12-30) — 🧾 오늘 주문 확인 모달 개편 (차수별 칸 분리 · 번호 라벨 없음 · 고급/등유 소량 단위 칩)

- **배경**: 대표님께서 경유 `직접 입력 112000` 캡처를 보내며 `"경유를 몇 차 주문 하는 건지 알 수가 없어 … 고급이랑 석유는 16,000 이나 좀 더 적은 단위도 있어야 될 거 같고 … 석유는 뭐 거의 4000 부터 골라"` 라고 지시 → 시안(`downloads/order_modal_truck_split_mock_20261230.png`) 확인 뒤 `"숫자로 1차 하니까 이상해 … 그냥 차수 적지 말고 빼던가"` 로 **라벨 빼기 · 상단만 `4대 · 112,000L`** 확정.
- **경유·무연 — 1대(28,000L) 기준 차량 칸 분리**: 체크된 카드 상단에 **`4대 · 112,000L`** 요약, 우측에 **`−` / `+차`** 버튼. 아래에는 `1차`·`2차`·`1대`·`2대` 같은 번호 라벨 없이 차량 칸마다 `[ 28,000L ∨ ]` select(28,000L · 24,000L · 20,000L · 16,000L · 12,000L · 8,000L · 직접 입력)를 세로로 분리합니다.
- **합계 리터 자동 분해**: 서버 `pendingOrder.items` 합계 리터를 칸으로 자동 분해(112,000 → 28,000 × 4칸 · 76,000 → 28,000 × 2 + 20,000 × 1칸), 칸 추가/삭제/변경 시 합계·필요 입금액 실시간 재계산. 제출 payload 는 기존 Worker `/api/order-decision` 스키마 그대로(유종별 합산 `fuel`·`qty`·`unitPrice`).
- **고급휘발유 · 등유(석유) 소량 단위 칩**: 고급 8/12/16/20k (`8,000L · 12,000L · 16,000L · 20,000L`), 등유 4/8/12/16k (`4,000L · 8,000L · 12,000L · 16,000L`) + `직접 입력`. 체크 해제 시 흐린 톤으로 비활성 표시(칩을 누르면 자동 체크).
- **상단·하단 합계**: 상단 정보 박스 `총 주문 대수 — 총 N대 (XX,000L)`(주문 번호 행 제거) · 하단 `신규 주문 합계 (N대 · XX,000L)`.
- **호환**: `ord-20261231-0600-170m` 처럼 이미 `completed` 인 주문이나 곤지암(`gonjiam.html`) 화면에서도 그대로 동작 · `data/live.json`·Worker 무수정.
- **캐시**: `APP_VERSION = 'v0.1.109'` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.109'` · `styles.css?v=93` · `app.js?v=122` · `index.html`·`gonjiam.html` `appVersion v0.1.109`.
- **검증 (2026-12-30 11:28 KST · Pages `built` `ce176fe` 배포 후 실측)**: 신규 `work/kimsojang-pwa-v01109-tests/test_v01109_order_modal.py` **130/130 PASS** — ① 112,000 → 28,000 × 4칸 · 76,000 → 28,000 × 2 + 20,000 × 1칸 · 실서버 완료 주문(`ord-20261231-0600-170m`: 경유 76,000 · 등유 8,000 · 무연 28,000) 초안 재생성 ② `−`/`+차` 조작(최소 1칸 유지) · 합계·입금액 실시간 재계산 ③ 고급 8/12/16/20k · 등유 4/8/12/16k 칩 · 직접 입력 ④ 번호 라벨(1차/2차/1대/2대) 미노출 ⑤ 상단 `총 N대 (XX,000L)` · 하단 `(N대 · XX,000L)` · 유종별 `4대 · 112,000L` ⑥ Worker payload(유종별 합산 `fuel`·`qty`·`unitPrice` 단일 행) 호환 · CSS · `data/live.json` 무변경. 기존 회귀(버전·캐시버스터 기대값만 v0.1.109 로 갱신한 `work/kimsojang-pwa-v01109-tests/regress/`): v0.1.106 **127/127 PASS** · v0.1.107 **58/58 PASS** · v0.1.108 **64/64 PASS**.
- **실배포 화면 실측**: 실서버 `pendingOrder` 는 이미 `completed` 라, 실배포 페이지에서 같은 주문안(경유 112,000L · 무연 28,000L)을 pending 상태로 테스트 렌더해 확인 — 경유 `4대 · 112,000L`(4칸 각 `28,000L`) + 무연 `1대 · 28,000L` → 상단 `총 5대 (140,000L)` · 하단 `신규 주문 합계 (5대 · 140,000L)` **240,128,000원** · 필요 입금액 **403,646,362원**. 고급 `8,000L` → `총 5대 (148,000L)` 254,692,000원, 등유 `8,000L` 추가 → `총 5대 (156,000L)` **265,252,000원** · 428,770,362원. `−` 1회 → 경유 `3대 · 84,000L` · `총 4대 (128,000L)` 217,288,000원, `+차` 복원, select `24,000L` → 경유 `4대 · 108,000L` · `총 5대 (152,000L)` 258,400,000원. 주문하기·보류 전송 없음(서버 `pendingOrder` 상태 `completed` 유지 확인).
- **스크린샷**: `downloads/kimsojang_v01109_order_modal.png` (실배포 · 경유 4대 + 무연 1대 · `총 5대 (140,000L)` · 240,128,000원) · `downloads/kimsojang_v01109_small_units.png` (실배포 · 고급 8,000L · 등유 8,000L 체크 · `총 5대 (156,000L)` · 265,252,000원 · 428,770,362원) — 원본 전체 화면 `*_full.png`.

### v0.1.108 업데이트 (2026-12-30) — 🔄 탱크 간 이송 자동 상계 연동 (Worker v22) · 낮 축하 오탐 방지 · ▲ 어제 돌파 조용한 배지 칩

- **배경**: 12/30 새벽 05:03~07:20 돌고래 `T4→T1` 경유 이송 중 `T4` 에서 빠진 리터가 `intradaySales` 판매량에 합산돼 오전에 부풀려진 숫자로 보였습니다. 대표님께서 `"그런것도 잘 고려해야겟다"` → `"그래"` 로 승인.
- **Worker v22 — 같은 유종 탱크 간 이송 자동 감지·상계**: 10분 직전 정상값 대비 같은 유종 탱크끼리 한쪽이 줄고 다른 쪽이 늘면 `min(증가 합, 감소 합)` 를 이송으로 보고 판매량에서 차감합니다(배포 첫 싱크·영업일 전환은 그날 마감 스냅샷 이후 시간별 시계열로 같은 규칙을 시드). `intradaySales` 에 `transferDetected`·`transferLiters`(당일 누적 추정 이송량)·`transferNote`(예 `T4→T1 이송 5,376 L`)가 추가됩니다. 외부 입고(+5,000 L 이상 자동 입고·잔여 증가가 큰 경우)는 이송으로 세지 않고, e-Biz 실출하 정밀 보정 유종은 이중 차감하지 않습니다.
- **낮 축하 오탐 방지**: `transferDetected === true` 이면 낮 시간 축하 팝업(`intraday-early-beat` 마감 전 조기 돌파) 자동 발동을 보류합니다.
- **최소 표시**: 평소에는 문구를 추가하지 않고, 이송이 감지된 날에만 진행 중 칩 자리에 짧게 **`이송 제외`** 를 보여 줍니다.
- **▲ 어제 돌파 조용한 배지 칩 (돌고래+곤지암 공통 · 시안 1안)**: 마감 전(낮 08:00~20:59 KST) 현재 `intradaySales` 합계가 직전 영업일(`closeKey-1일`, 어제 마감) 판매량을 넘었고 이송 감지 중이 아닐 때만 `금일 판매량` 제목 우측에 에메랄드 톤 작은 알약 칩 **`▲ 어제 돌파 +X.X드럼`** 표시(폭죽·팝업·확인 버튼 없음). 칩이 뜨면 같은 자리의 `진행 중` 칩은 숨깁니다. `?mode=ops` 에서도 동일 표시.
- **캐시**: `APP_VERSION = 'v0.1.108'` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.108'` · `styles.css?v=92` · `app.js?v=121` · `index.html`·`gonjiam.html` `appVersion v0.1.108` · `data/live.json` 무수정.
- **검증 (2026-12-30 10:56 KST · Pages 배포 후 실측)**: 신규 `work/kimsojang-pwa-v01108-tests/test_v01108_transfer_prevday_beat.py` **64/64 PASS** — ① 어제 초과+정상 → 칩 `▲ 어제 돌파 +6.5드럼` 표시·진행 중 숨김 ② 어제 미달/동일/+1 L(0.0드럼) → 숨김 ③ 어제 초과+이송 감지 → 숨김·`이송 제외` 칩 ④ 곤지암·`?mode=ops` 정상 표시 ⑤ 밤·새벽·다른 영업일 → 숨김 ⑥ 이송 중 낮 축하(조기 돌파) 보류(dolgorae·gonjiam) · 정규화 3곳 · CSS · `data/live.json` 무변경. 기존 보안 스위트(버전·캐시버스터 기대값만 v0.1.108 로 갱신) `test_v01106_security_optimization.py` **127/127 PASS** · `test_v01107_pin4_ui.py` **58/58 PASS** (원본 그대로는 버전 문자열 10건만 FAIL). Worker `work/tmp-v22/harness.py` **46/46 PASS** · 회귀 v17 18/18 · v18 51/51 · v19 102/102 · v20 70/71 · v21 129/130 (FAIL 1건은 각각 `/api/health` 버전 기대값 뿐).
- **실서버 (2026-12-30 10:43·10:50 KST Worker v22 배포 후)**: `/api/health` `v:22` · 수동 싱크에서 오늘 돌고래 이송 시드 **5,376 L**(`T4→T1 이송 5,376 L`) 자동 감지 · `intradaySales` 경유 **23,233 → 17,928 L** · 합계 **36,333 → 31,067 L(155.3 드럼)** → 10:50 크론 후 **31,251 L(156.3 드럼)** 유지(이전 35,415 L/177.1드럼) · 앱 `금일 판매량` 카드에 **`이송 제외`** 칩 표시 · `/api/state` ETag 304 · `/api/pnl/history`·`/api/pnl/live` 무인증 401 유지.
- **스크린샷**: `downloads/kimsojang_v01108_dolgorae_transfer.png` (실배포 · 이송 제외 · 156.3 드럼) · `downloads/kimsojang_v01108_prevday_beat_chip.png` (실배포 화면에 시안 1안 상태를 테스트 렌더 — `▲ 어제 돌파 +10.0드럼` 칩 · 제목 우측 · 177.0 드럼).

### v0.1.107 업데이트 (2026-12-30) — 🔒 손익 잠금 4자리 PIN UI 정리 (동그라미 4개 · 4번째 숫자 자동 제출 · 확인 버튼 제거)

- **손익 잠금 게이트 4자리 전용**: 입력 동그라미 8개 → **4개**, 안내 문구 `보관증 비밀번호 4~8자리` → **`보관증 비밀번호 4자리를 입력해 주세요`**, 4번째 숫자를 누르면 **자동 제출**(`POST /api/pnl/unlock`)되고 `확인` 버튼은 제거했습니다(대표·곤지암·`?mode=s` 모두 동일).
- **변경 없음**: 서버 Worker **v21** 검증 로직(4~8자리 호환) · 7일 `pn_` 토큰 · 401/429 처리 · `?mode=ops` 0요청 · `data/live.json` · 토큰/401/429/ops 0요청/민감값 제거 로직은 그대로입니다.
- **캐시**: `APP_VERSION = 'v0.1.107'` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.107'` · `styles.css?v=91` · `app.js?v=120` · `index.html`·`gonjiam.html` `appVersion v0.1.107`.
- **검증 (2026-12-30 08:45 KST · Pages 배포 후 실측)**: `work/kimsojang-pwa-v01106-tests/test_v01106_security_optimization.py` 를 v0.1.107(4 dots · 확인 버튼 제거 · 버전/캐시버스터) 기준으로 최소 갱슱 후 **127/127 PASS** · 신근 `work/kimsojang-pwa-v01107-tests/test_v01107_pin4_ui.py` **58/58 PASS**(대표·`?mode=s`·곤지암 3자리까지 요청 0 → 4번째 숫자 자동 `POST /api/pnl/unlock` · 5번째 무시 · 지우기 · 401 처리 · ops 0요청 · `data/live.json` 무변경) · 실배포 `index.html`(손익 탭)·`gonjiam.html`(owner)·`?mode=s` 모두 동그라미 **4개** · `확인` 버튼 없음 · 문구 `보관증 비밀번호 4자리를 입력해 주세요` · `v0.1.107` · 3자리 입력 시 3/4 채워지고 오류 없음 확인 · 스크린샷 `downloads/kimsojang_v01107_dolgorae_pin4.png`.

### v0.1.106 업데이트 (2026-12-30) — 🔒 손익 서버 잠금 (Worker v21) · ⚡ 폴링 최적화 · 🧹 버전 주석 CHANGELOG 분리 · 공개 파일 정리

- **🔒 손익 서버 잠금 (Worker `v21`)**: 월별 손익(`data/pnl_history_2026.json`)과 실시간 마진·월별 손익·사입가를 공개 저장소·`data/live.json` 에서 걷어내고 Cloudflare KV(`pnl:history`·`pnl:live`) 뒤로 옮겼습니다.
  - `POST /api/pnl/unlock` — **보관증 비밀번호**를 서버가 검증(PBKDF2 20,000회 · 실패 5회/15분 잠금 `429 retryAfter`)하고 성공 시 `pn_…` 토큰(**7일**) 발급. 대표 화면=`voucher:owner:pin`, `?mode=s`(안소현님)=본인 보관증 PIN, 직원 토큰은 `pinVersion` 일치 확인.
  - `GET /api/pnl/history` · `GET /api/pnl/live` — 유효한 Bearer `pn_…`(또는 ADMIN_SECRET)만 **200**, 무인증은 **401** · `Cache-Control: no-store`.
  - `POST /api/pnl/lock` — 설정 탭 `🔒 손익 잠금 → 지금 잠그기` 가 토큰을 즉시 폐기.
  - 관리자 업로드(ADMIN_SECRET): `POST /api/admin/set-pnl`(문서 검증 · ≤200KB) · `POST /api/admin/set-pnl-live`(월별손익·`liveMargin`·`purchaseCost` 부분 병합) · `GET /api/admin/pnl/meta` · `POST /api/admin/pnl/clear-fails`.
- **앱 동작**: 앱 시작 시·`?mode=ops` 에서는 **손익 API 요청 0건**. 손익 게이트에서 비밀번호를 맞히면(또는 유효한 7일 토큰이 있으면) 토큰으로 history·live 를 **메모리에만** 조회합니다. 옛 로컬 PIN 해시(`ksj_pnl_pin_v1`·`ksj_gonjiam_pnl_pin_v1`)와 손익 캐시(`ksj_pnl_history_2026_v1`)는 기기에서 삭제. 손익 비밀번호 변경 모달(`#pnlPinModal`) 제거 — 비밀번호는 보관증 비밀번호와 같습니다.
  - 잠금 게이트: 4~8자리 입력 + `확인` 버튼(안소현님 4자리는 자동 제출) · Face ID·지문은 유효한 서버 토큰이 있을 때만 통과(만료 시 PIN 패드 폴백) · 탭을 떠나면 다시 잠금.
  - `?mode=s`(안소현님): `who:'안소현'` 본인 보관증 PIN · 전쟁지원금·장려금 숨김 유지. `?mode=ops`(곤지암 운영): 손익 탭·잠금 카드 미노출, 손익 API 요청 0건.
- **⚡ 최적화**: `/api/state` 10초 → **30초**(+ `ETag`/`If-None-Match` → **304 Not Modified**), 업무지시 탭 5초 → **15초**(+ `?since=<ISO>` 증분 응답), 안 읽은 답글 배지 30초 → **60초**, 오피넷 유가는 마지막 조회 **30분** 경과 시에만. 상수 `POLL_STATE_MS`·`POLL_CHAT_MS`·`POLL_BADGE_MS`·`POLL_OPINET_MS`.
- **🧹 최적화(용량)**: `app.js` 안의 버전 이력 주석 블록(174개)과 `sw.js` 캐시 이력 나열을 **`CHANGELOG.md`** 로 분리 이동(동작 코드 변경 없음). `app.js` 432,134 B → **343,791 B**(gzip 120,934 → **90,688 B**) · `sw.js` 24,982 B → **13,530 B**(gzip 8,838 → **4,558 B**).
- **공개 파일 정리**: `data/pnl_history_2026.json` **삭제** · `data/live.json` 에서 `dolgorae`/`gonjiam` 의 `monthlyPnL`·`liveMargin`·`priceAdvice.purchaseCost` 제거(30,015 → 22,495 B) · `app.js` `defaultDolgorae()` 의 11월 손익·12월 예정지출·고정지출·여신 기본값 하드코딩 제거 · README 손익 금액 문장 일반화 · `manual.html` 보안 설명 현실화.
- **캐시**: `APP_VERSION = 'v0.1.106'`, `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.106'`, `styles.css?v=90`, `app.js?v=119` (index.html · gonjiam.html · sw.js APP_SHELL) · `sw.js` 의 `pnl_history_2026.json` network-only 규칙 제거. Worker **v21**.
- **기존 기능·UI·어워드·v0.1.105 캐릭터(돌고래만 새 캐릭터, 곤지암 기존 유지)** 그대로. `price_learn.py` 는 `liveMargin` 을 Worker `pnl:live` 로 업로드(`KIMSOJANG_ADMIN_SECRET`), `price_optimizer.py` 는 `priceAdvice` 에 사입가를 더 이상 쓰지 않습니다.
- **검증 (2026-12-30 08:30 KST · Pages 배포 후 실측)**: 신규 `work/kimsojang-pwa-v01106-tests/test_v01106_security_optimization.py` **127/127 PASS** · Worker 하네스 `work/tmp-v21/harness.py` **130/130 PASS**(실서버 PIN 실패·잠금 테스트는 하지 않음) · 실배포 `data/pnl_history_2026.json` **404** · `/api/pnl/history`·`/api/pnl/live` 무인증 **401** · ADMIN Bearer **200**(돌고래·곤지암 각 11개월 · `live` 3필드) · `/api/state` `ETag` + `If-None-Match` → **304** · `data/live.json` 민감 필드 **0건** · 실배포 `app.js` **343,791 B**(gzip 전송 91,933 B) · `CHANGELOG.md` 200 · 스크린샷 `downloads/kimsojang_v01106_dolgorae_locked.png` · `downloads/kimsojang_v01106_gonjiam_ops.png` · Git 히스토리 재작성(`data/pnl_history_2026.json` 전 이력 제거 + 금액 마스킹 · force push) 완료.

### v0.1.105 업데이트 (2026-12-30) — 🎨 김소장 새 3D 캐릭터 — 돌고래 전용 앱 아이콘 · 헤더 아바타 · 어워드 축하 팝업 캐릭터 3종 (곤지암 기존 유지)

- **사용자 확정**: 새 김소장 3D 캐릭터 4종 중 **1번(연노랑 + 주유건·엄지척) = 앱 아이콘 + 헤더 원형 골드링 아바타**, **2번(연민트 + 엄지척) = `N일 연속 돌파`**, **3번(진한 초록 + 윙크·황금 게이지) = `역대 최고 신기록` · `이달 최고 신기록` · `오늘 대박!`**, **4번(연노랑 + 황금 게이지·엄지척) = `지난달 기록 돌파!` · `마감 전 조기 돌파!`** 로 적용. 이어서 범위 변경 지시 — `"그러면 그냥 돌고래 것만 변경 해 곤지암은 그대로 두고"` → **돌고래주유소(`index.html` · `manifest.json`)만 변경, 곤지암(`gonjiam.html` · `gonjiam-manifest.json`)은 기존 아이콘·헤더 아바타·팝업 그대로**.
- **워터마크 제거**: 4종 원본 2048×2048 오른쪽 아래 4각 별(스파클)을 배경 그라데이션과 어우러지게 제거 — 별 영역(중심 1935.5, 1935.5 · 반지름 67px)의 배경을 주변 순수 배경 밴드에서 2D 이차 곡면으로 적합하고 같은 그레인을 입혀 채운 뒤 6px 페더링. 처리 후 300×300 코너 확대 600×600 검수에서 별 흔적 0.
- **돌고래 전용 아이콘·아바타** (기존 공용 파일은 덮어쓰지 않음 — 곤지암은 기존 그대로):
  - `icons/dolgorae-icon-512.png` · `dolgorae-icon-192.png` · `dolgorae-apple-touch-icon.png` · `dolgorae-favicon-32.png` · `dolgorae-icon-maskable-512.png` · `dolgorae-icon-maskable-192.png` — 1번 캐릭터 정사각 프레임 전체(모자·주유건·엄지 보존), maskable 은 가운데 80% 안전영역 + 모서리 배경색.
  - `icons/dolgorae-header-avatar.png` (192px) — 모자 꼭대기·안경·얼굴이 원형(42px 골드링) 안에 들어오는 얼굴 중심 크롭(○○○)-(1○○○5).
  - `index.html`: apple-touch-icon · favicon · icon-192/512 · 헤더 `.brand-icon` 를 모두 `dolgorae-*` 로 교체(새 파일 쿼리 ?v=1) · `manifest.json` 아이콘 3개도 `dolgorae-*` · `manifest.json?v=6`.
  - `gonjiam.html` · `gonjiam-manifest.json`: 기존 `icons/icon-*.png?v=6` · `header-avatar.png?v=2` 그대로. 기존 공용 아이콘 7개 md5 무수정 확인.
- **어워드 축하 팝업 캐릭터** (돌고래 전용):
  - `icons/ksj-char-mint-thumb.png` · `ksj-char-green-wink.png` · `ksj-char-yellow-gauge.png` (256px · 얼굴 중심 크롭).
  - `app.js` `awardCharSrc()` + `AWARD_CHAR_BY_ID` / `AWARD_CHAR_PRIORITY`: `alltime-high` · `monthly-high` · `daily-big-20` → green-wink · `prev-month-100` · `intraday-early-beat` → yellow-gauge · `streak-5` · `streak-3` → mint-thumb · 그 외 기본값 `dolgorae-header-avatar.png?v=1`. 여러 어워드가 함께 뜨면 `alltime-high → monthly-high → daily-big-20 → prev-month-100 → intraday-early-beat → streak-5 → streak-3` 우선순위.
  - `showAwardCelebration()`: `!isGonjiamStation()` 인 돌고래일 때만 `#awardAvatar` 를 위 캐릭터로 바꾸고 `#awardCelebrate` 에 `is-dolgorae-char` 클래스를 붙인다. 곤지암은 기존 `icons/header-avatar.png` · 기존 46px 팝업 그대로(클래스 제거·아바타 원복). label · hero · sub · `확인` 버튼 · Esc 닫힘 · 자동 종료 없음 · dedupe 로직은 무수정.
  - `styles.css`: 기존 `.award-avatar` 46px 규칙 유지 + `.award-celebrate.is-dolgorae-char .award-avatar` 60px 원형 골드링(`border-width: 2.5px` · 그림자 · `award-avatar-pop` 애니메이션).
- **캐시/버전**: `APP_VERSION = 'v0.1.105'` · `styles.css?v=89` · `app.js?v=118` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.105'` · APP_SHELL 에 돌고래 전용 아이콘·캐릭터 추가(기존 공용 아이콘 ?v=6 유지) · `index.html`·`gonjiam.html` appVersion `v0.1.105`.
- **검증**: 신규 `work/kimsojang-pwa-v01105-tests/test_character_refresh.py` **135/135 PASS** (버전·캐시버스터 · 돌고래 전용 분리 · 기존 공용 아이콘 7개 md5 무수정 · 새 파일 해상도 · `.award-avatar` 46px 유지 + `is-dolgorae-char` 60px · 어워드별 캐릭터 매핑·우선순위 · QuickJS DOM 돌고래 3종 전환 / 곤지암·전환 시 원복 / 확인·Esc 닫힘 · README) + 기존 20개 스위트 버전·캐시버스터 기대값 갱신 후 **2,767건 PASS** (v0181 47 · v0183 78 · v0184 77 · v0185 96 · v0186 100 · v0187 123 · v0188 70 · v0189 79 · v0192 97 · v0193 254 · v0194 99 · v0195 153 · v0196 178 · v0197 118/119 · v0198 98/99 · v0199 214 · v01101 213 · v01102 257 · v01103 222/231 · v01104 105 + 89/97) — **합계 2,902건 PASS · 19건 FAIL**. FAIL 19건은 모두 이번 변경과 무관한 `data/live.json` 동시 갱신에 따른 기존 데이터 기대값 차이(12/30 07:20 하이레벨 동기화로 곤지암 `intradaySales` 6.7→50.0 드럼 · 07:33/07:58 주문 동기화로 돌고래·곤지암 12/30 주문 행 변경 — 변경 전 07:33에도 동일하게 실패하던 항목).
- **스크린샷**: `downloads/kimsojang_v01105_dolgorae_header.png` (`index.html` 390×844 다크 · 헤더 새 골드링 아바타) · `downloads/kimsojang_v01105_gonjiam_header.png` (`gonjiam.html` 390×844 다크 · 기존 아바타 그대로) · `downloads/kimsojang_v01105_award_popup.png` (실배포 `#awardCelebrate` 테스트 렌더 — 3번 초록 윙크 캐릭터 60px · `역대 최고 신기록 66.5 드럼`) · `downloads/kimsojang_v01105_icon_preview.png` (아이콘·헤더 아바타·어워드 캐릭터 3종 + 1번 시안).
- **배포 · 실배포 검증**: GitHub Pages `built` (commit `5021cee`). 배포 5개 파일(app.js · index.html · gonjiam.html · styles.css · sw.js) + `manifest.json` + `icons/dolgorae-*.png` · `icons/ksj-char-*.png` md5 로컬과 일치 · 배포 `app.js` `APP_VERSION='v0.1.105'` · 배포 `sw.js` `CACHE_NAME='kimsojang-pwa-v0.1.105'`. 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` (390×844 iframe · 다크 모드) — `index.html` 헤더 아바타 `icons/dolgorae-header-avatar.png?v=1` · `v0.1.105`; `gonjiam.html` 헤더 `icons/header-avatar.png?v=2`(기존) · 5탭 그대로 · `v0.1.105`. 미리보기 버튼은 다시 추가하지 않고 `#awardCelebrate` DOM 에 어워드 1건을 테스트 렌더해 3종 캐릭터(초록 윙크·노랑 게이지·민트) 60px 골드링 표시를 확인.
- **변경 파일**: `icons/dolgorae-*.png` 7개 · `icons/ksj-char-*.png` 3개(신규) · `index.html` · `manifest.json` · `gonjiam.html`(appVersion·styles.css?v=89·app.js?v=118·`#awardAvatar` id 만) · `app.js`(v0.1.105 · `AWARD_CHAR_BY_ID`/`AWARD_CHAR_PRIORITY`/`awardCharSrc` · `showAwardCelebration` 돌고래 분기) · `styles.css`(`.award-celebrate.is-dolgorae-char .award-avatar` 60px · `@keyframes award-avatar-pop`) · `sw.js`(`CACHE_NAME` · APP_SHELL · 캐시 이력) · `scripts/generate_icons.py` · `README.md`. 기존 공용 아이콘 7개 · `gonjiam-manifest.json` · `data/live.json` · Worker 무수정.

### v0.1.104 업데이트 (2026-12-30) — 👑🏆 판매 어워드 역대 최고·이달 최고 신기록 중복 제거 · 🧾 과거 입고 내역 주문량·탱크 번호 보강(복합 표기)

- **사용자 지시**: `"두 개가 중복 되니까 좀 조금 어색하긴 해"`(첨부 IMG_6632 · 곤지암 `🏆 판매 어워드` 카드에 `🏆 이달 최고 신기록 66.5 드럼` + `👑 역대 최고 신기록 66.5 드럼` 동시 표시) → `"내가 표시한 것처럼 저렇게 정보가 들어가야 되는데 밑에는 하나도 정보가 왜 안 들어간 거야?"`(첨부 IMG_6633 · 주문·입금 탭에서 12/28 만 `성남 · 28,000L 주문 · T2`, 12/27 · 12/25 · 12/24 는 `성남` 만 표시).
- **판매 어워드 중복 제거** (`salesAwardsEvaluate()` 판정만 수정 · `data/live.json` 판매 수치 무수정):
  - 같은 마감일에 `alltime-high`(👑 역대 최고 신기록)가 달성되면 `isAllTimeHigh` 가드로 `monthly-high`(🏆 이달 최고 신기록)를 **추가하지 않음** — 상위 기록인 👑 역대 최고 1개만 표시(현황 카드 · 폭죽 팝업 둘 다).
  - 곤지암 실데이터(12/29 13,293 L): 어워드 = `day-up` + `alltime-high` (`👑 역대 최고 신기록 66.5 드럼` 1개 · `🏆 이달 최고 신기록` 0개 · big 배지 1개 · 폭죽 ids `['alltime-high']` · seen key `gonjiam:2026-12-29:alltime-high` 만).
  - `alltime-high` 가 아닌 보통의 `monthly-high` 단독 달성(8일째 이후 · 직전 당월 최고 대비 +5% 이상 · 전월 최고가 더 높아 역대 최고 미달)은 **그대로 정상 표시** — label `이달 최고 신기록` · icon 🏆 · hero `228.8 드럼` · sub `이전 최고 대비 +6.4%` · key `2026-12-29:monthly-high` 유지.
  - 다른 어워드(`prev-month-100` · `streak-3/5` · `daily-big-20` · `daily-good-10` · `weekday-beat` · `day-up` · `intraday-early-beat` · `margin-good`)는 그대로 — alltime-high 와 같은 날 함께 발동.
- **과거 입고 내역 보강** (`data/live.json` — `notes.md`(하이레벨 실측) · e-Biz 주문 · 배송 검증 기록으로 100% 확인된 실제 주문량 + 탱크 번호만 입력 · 실출하량·주문번호·제목·상태는 그대로):
  - `dolgorae` 12/27(일) 14:00 · 경유 28,154L (`21434896`): desc `성남 · 실출하량 28,154L (주문 28,000L) · 14:03 T1 반영 완료 (21434896)` · `tanks: ["T1"]` → **`성남 · 28,000L 주문 · T1`**
  - `dolgorae` 12/25(금) 06:00 · 경유 28,190L + 휘발유 28,227L (`21434899`·`21434900`): 실제 주문 각 28,000L · 경유 T1·T6 분할(`T1 +18,856 L`·`T6 +7,979 L`) · 휘발유 T2·T5 분할(`T2 +6,484 L`·`T5 +19,640 L`) · `tanksByFuel` → **`성남 · 각 28,000L 주문 · T1·T6 · T2·T5 분할`**
  - `dolgorae` 12/24(목) 06:00 · 경유 28,148L + 휘발유 28,227L (`21431954`·`21431955`): 실제 주문 각 28,000L · 경유 T1·T4 분할(`T1 +17,537 L`·`T4 +7,852 L`) · 휘발유 T2·T5 분할 · `tanksByFuel` → **`성남 · 각 28,000L 주문 · T1·T4 · T2·T5 분할`**
  - `gonjiam` 12/26(토) 06:00 · 경유 24,185L + 등유 4,000L (`21434507`·`21434509`): 실제 주문 경유 24,000L · 등유 4,000L · 경유 T2·T3 분할(`T2 +7,919 L`·`T3 +15,843 L`) · 등유 T7 · `tanksByFuel` → **`인천 · 경유 24,000·등유 4,000L 주문 · T2·T3 · T7`**
- **복합 표기 지원** (`cleanInboundDesc` 표시 계층 · `data/live.json` 원본 desc 는 보강된 기록 그대로):
  - `inboundOrderQtyText`: desc 의 `주문 N L` 을 모두 읽어 1개 → `28,000L 주문` · 같은 값 2개 → `각 28,000L 주문` · 다른 값 2개(유종 표기) → `경유 24,000·등유 4,000L 주문`.
  - `inboundTankGroups` / `inboundTankText`: `tanksByFuel`(유종별 탱크 묶음) → 묶음을 ` · ` 로 연결, 탱크 2개 이상 묶음에 `분할`(모든 묶음이 2탱크 이상일 때만 끝에 한 번) → `T1·T6 · T2·T5 분할` · `T2·T3 · T7`. 구조화 정보가 없으면 desc 의 ` · ` 구간 T번호를 묶음으로 봐 멱등 유지.
  - `order` 정규화(`applyLiveDolgorae` · `applyLiveGonjiam`)에 `tanksByFuel` 보존 · 단순 1유종 형식(`성남 · 28,000L 주문 · T2` · `T5·T6 분할`) 무변경 · 다른 상태(보류·입금대기·취소됨·배차대기·출하완료) 문구 무수정.
- **캐시/버전**: `APP_VERSION = 'v0.1.104'` · `styles.css?v=88`(내용 무수정) · `app.js?v=117` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.104'`.
- **검증**: 신규 `work/kimsojang-pwa-v01104-tests/test_award_dedupe.py` **105/105 PASS** (동시 달성 시 alltime-high 1개만 · monthly-high 0개 · 보통 monthly-high 단독 유지 · 다른 어워드 공존 · DOM 카드·폭죽 1개 · 버전·캐시) + `work/kimsojang-pwa-v01104-tests/test_inbound_data_fill.py` **97/97 PASS** (live.json 4건 보강 · 복합 표기 · 멱등 · 실데이터 렌더 `성남 · 28,000L 주문 · T1` · `각 28,000L 주문 · T1·T6 · T2·T5 분할` · `인천 · 경유 24,000·등유 4,000L 주문 · T2·T3 · T7`) + 기존 18개 스위트(v0181 47 · v0183 78 · v0184 77 · v0185 96 · v0186 100 · v0187 123 · v0188 70 · v0189 79 · v0192 97 · v0193 254 · v0194 99 · v0195 153 · v0196 178 · v0197 119 · v0198 99 · v0199 214 · v01101 213 · v01102 257 · v01103 231) — **합계 2,786건 PASS (0 FAIL)**.
- **배포 · 실배포 검증**: GitHub Pages `built` (commit `a396b29`, 2026-12-30 00:34 KST). 배포 5개 파일(app.js · index.html · gonjiam.html · styles.css · sw.js) + `data/live.json` md5 로컬과 일치 · 배포 `app.js` `APP_VERSION='v0.1.104'` · 배포 `sw.js` `CACHE_NAME='kimsojang-pwa-v0.1.104'`. 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` (390×844 iframe · 다크 모드) — `gonjiam.html` 현황 `🏆 판매 어워드`: `12/29 (화) 마감` · 👑 역대 최고 신기록 66.5 드럼 + 📈 어제보다 +7.9 드럼 (🏆 이달 최고 신기록 없음 · big 배지 1개) · `v0.1.104`; `index.html` 주문·입금 탭: 12/28 `성남 · 28,000L 주문 · T2` · 12/27 `성남 · 28,000L 주문 · T1` · 12/25 `성남 · 각 28,000L 주문 · T1·T6 · T2·T5 분할` · 12/24 `성남 · 각 28,000L 주문 · T1·T4 · T2·T5 분할` (취소 2건 0표시).
- **스크린샷**: `downloads/kimsojang_v01104_gonjiam_award_dedupe.png` (`gonjiam.html` `🏆 판매 어워드` — 👑 역대 최고 신기록 1개만) · `downloads/kimsojang_v01104_dolgorae_orders_filled.png` (`index.html` 주문·입금 탭 — 과거 입고 내역 주문량·탱크 번호 보강) (390×844).
- **변경 파일**: `app.js`(v0.1.104 · `salesAwardsEvaluate` 중복 제거 · `inboundOrderQtyText` · `inboundTankGroups` · `inboundTankText` · `cleanInboundDesc` 복합 표기 · `tanksByFuel` 보존) · `data/live.json`(돌고래 12/27·12/25·12/24 · 곤지암 12/26 주문량·탱크 보강) · `index.html` · `gonjiam.html`(v0.1.104 · `styles.css?v=88` · `app.js?v=117`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.104'` · APP_SHELL · 캐시 이력) · `README.md`. `styles.css` 내용 · Worker · `scheduled-actions/` 무수정.

### v0.1.103 업데이트 (2026-12-30) — 🧹 주문·입금 탭 입고완료 부제 정리(탱크 배분 표시) · 취소 숨김 · 최근 7일 + `더 보기 (N건)` · 곤지암 미니멀 UI 동일 적용

- **사용자 지시**: `"이것도 필요 없는 정보야"`(첨부 IMG_6630 — `· 06:03~07:03 T2 반영 완료 (21434897)` 빨간 표시) → `"심지어 위 위에 실출혈량이 있잖아 성남 이만 8000 주문 이렇게만 있으면 됐겠다 밑에 작은 글씨는"` → `"분할 입고 된 거만 아니면은 몇 번 탱크에 들어간 거를 얼마 들어 갔다는 거를 조금만 글씨로 알려 주는 것도 좋을 거 같은 데"` → 정정 `"그거는 정확히 알 수는 없지 정확한 수치는 몇 번째 그 얼마 들어갔다"` → `"취소 된 건 보여주지 말고 입고 된 것만 으로 하자 그리고 더 보기로 하면 7일 이상 쌓인 데이터 더 볼 수 있게 하면 좋을 거 같애"` → `"아까 삭제하라고 지시한 짜잘한 이런 글들 곤지암 셀프는 삭제 안했어?"`.
- **입고완료 부제 최종 형식** (`cleanInboundDesc` 표시 계층 전용 — `data/live.json` 원본 보존):
  - 단일 탱크: `성남 · 28,000L 주문 · T2` *(원문 `성남 · 실출하량 28,280L (주문 28,000L) · 06:03~07:03 T2 반영 완료 (21434897)`)*
  - 분할 입고(탱크 2개 이상): `성남 · 28,000L 주문 · T1·T6 분할` *(탱크별 리터 숫자는 입고 중 주유로 정확히 알 수 없어 표시하지 않음)*
  - 탱크 정보 없음: `성남 · 28,000L 주문` · 주문량도 없으면 출하지만 `성남` *(원문 `성남 · 실출하량 28,154L · 14:03 탱크 반영 완료 (21434896)` → `성남`; `인천 06:30 적재 · 실출하량 · 08:09~09:09 탱크 반영 완료` → `인천`)*
  - 제거 항목: 실출하량 중복(`실출하량 28,280L`) · 반영 시각(`06:03~07:03`, `14:03`, `12/25 10:18`) · `반영 완료`·`탱크 반영 완료` · 주문번호 `(21434897)` · 온산 등 다른 출하지도 동일 형식.
  - 탱크 정보 출처: `order.tanks`(배열/문자열 — 리터 무시) · `order.note` · desc 반영 로그의 `T\d+` (`inboundTankIds` · `inboundTankText`). `store.recentOrders` 정규화에서 `tanks`·`note` 보존.
  - 다른 상태(보류 · 입금대기 · 취소됨 · 배차대기 · 출하완료)의 문구는 `cleanInboundDesc` 가 손대지 않음(배차대기 기존 정리 `성남 · S-OIL수송` 그대로).
- **목록 필터 (취소 숨김 · 최근 7일 · 더 보기)**: `취소됨`(취소 · cancel) 건은 화면에 표시하지 않음(`data/live.json` 원본 보존). 오늘(KST) 포함 최근 7일(오늘~6일 전)과 예정(미래) 건만 기본 표시(`recentOrderDayDiffKst` — 연말·연초 보정). 7일 넘은 비취소 건이 있으면 목록 아래 `더 보기 (N건)` 버튼(`#recentOrdersMoreBtn`, `.list-more-btn`) → 펼치면 전체 내역 + `접기` 로 토글(`recentOrdersShowAll`).
- **곤지암도 돌고래와 동일한 미니멀 UI**: v0.1.97/98 의 돌고래 전용 가드(`!isGonjiamMode() && store.id === 'dolgorae'` · `cleanMarket = !gon`) 제거 → 양 지점 공통. ① `🌍 국제유가 · 가격 신호`: 부제(`시범 표시 · 1/9 주평 전환 대비`) · `#msScoreRow`(총점 0점) · `#msAxes`(5축 세부 점수) · `#msTarget`(목표 재고 뱃지) · `#msFoot`(업데이트 줄) 숨김 → 헤더 + 4칸 시세 + 핵심 3줄만 ② `⛽ 금일 판매량`: 우측 목표 `%` 박스(`#intradayAvg`) 숨김 → 큰 숫자 + 초록 에너지 바(`#intradayBar`) + 4유종만 ③ `📈 일일 판매량 추이`: 라벨 `12/29 (화)` 만(유종 필터 선택 시 `경유 · 12/29 (화)`) · 기간 줄(`.sales-hero-period`) 제거. `gonjiam.html` `.ms-score-row` 에 `id="msScoreRow"` 추가. 곤지암 5탭 · 큰 글씨 · `?mode=ops` 마진 비노출 · 어워드는 그대로.
- **캐시/버전**: `APP_VERSION = 'v0.1.103'` · `styles.css?v=87`(`.list-more-btn`) · `app.js?v=116` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.103'`.
- **검증 · 배포**: 신규 `work/kimsojang-pwa-v01103-tests/test_inbound_log_cleanup.py` **228/228 PASS** — 입고완료 부제 최종 형식(단일 탱크 `T2` · 분할 `T1·T6 분할` · 탱크 없음) · `tanks`/`note` 출처 · 다른 상태 문구 무수정 · live.json 원본 보존 · 취소 숨김(돌고래 취소 2건 0표시) · 최근 7일 필터/`더 보기 (N건)`/`접기`(곤지암 이전 2건 접힘·펼침) · 곤지암 미니멀 UI · 버전·캐시버스터 검증. 기존 스위트 v0199(214)·v0198(99)·v0197(119)·v0196(178)·v0195(151)·v0194(99)·v0193(255)·v0192(97)·v0189(79)·v0188(70)·v0187(123)·v0186(100)·v0185(96)·v0184(77)·v0183(78)·v0181(47)·v01101(216)·v01102(260) 을 v0.1.103 기대값(버전·캐시버스터 · 곤지암 미니멀 UI · 입고완료 부제)으로 갱신 후 전부 PASS — **합계 2,586건 PASS (0 FAIL)**. GitHub Pages `built` (commit `c9edc4e`, 배포 5개 파일 md5 로컬과 일치 · 배포 `app.js` `APP_VERSION='v0.1.103'`). 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` (390×844 iframe · 다크 모드) — `index.html` 돌고래 주문·입금 탭: 4건(취소 2건 0표시 · `성남 · 28,000L 주문 · T2` / `성남` ×3 · `더 보기` 없음) · `gonjiam.html` 주문·입금 탭: 4건 + `더 보기 (2건)` → 클릭 시 12/23·12/22 출하완료 2건 펼침 + `접기` → 다시 4건 · `gonjiam.html` 현황: 국제유가 카드 헤더+시세 4칸+요약 3줄만 · 금일 판매량 목표 % 박스 없음(바 표시) · 일일 판매량 추이 라벨 `12/29 (화)` · `v0.1.103`.
- **스크린샷**: `downloads/kimsojang_v01103_dolgorae_orders_clean.png` (`index.html` 돌고래 주문·입금 · 다크 모드) · `downloads/kimsojang_v01103_gonjiam_orders_more.png` (`gonjiam.html` 주문·입금 · `더 보기 (2건)` · 다크 모드) · `downloads/kimsojang_v01103_gonjiam_oil_clean.png` (`gonjiam.html` 국제유가 · 가격 신호 정리 · 다크 모드) (모두 390×844).
- **변경 파일**: `app.js`(v0.1.103 · `cleanInboundDesc` · `inboundTankIds` · `inboundTankText` · `isCancelledOrderStatus` · `recentOrderDayDiffKst` · `recentOrderRowHtml` · `renderRecentOrders` 필터/더 보기 · 곤지암 미니멀 UI 가드 제거) · `gonjiam.html`(`.ms-score-row` 에 `id="msScoreRow"` 추가 · `styles.css?v=87` · `app.js?v=116` · appVersion `v0.1.103`) · `index.html`(`styles.css?v=87` · `app.js?v=116` · appVersion `v0.1.103`) · `styles.css`(`.list-more-btn`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.103'` · APP_SHELL `?v=87` · `?v=116` · 캐시 이력) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.102 업데이트 (2026-12-29) — 🧹 설정 탭 `🎉 축하 효과 미리보기` 버튼 제거 (돌고래 · 곤지암)

- **사용자 지시**: `"이제 돌고래 도 미리 보기 축하했지 미리 보기는 버튼 없애도 되잖아"`(축하했지 = 축하 효과) → 어워드 정식 오픈(v0.1.101)이 끝났으니 **돌고래(`index.html`)와 곤지암(`gonjiam.html`) 양 지점 설정 탭에서 `🎉 축하 효과 미리보기` 버튼(`#awardsPreviewBtn`)을 제거**.
- **HTML 제거**: `index.html` · `gonjiam.html` `#awardsSettingCard` 에서 `<button id="awardsPreviewBtn">🎉 축하 효과 미리보기</button>` 삭제 · 축하 팝업 말풍선의 `#awardPreviewTag`(`미리보기` 태그) 삭제. `🏆 판매 축하 알림·효과` ON/OFF 토글(`#awardsToggle`)과 설명 한 줄(`새 기록을 세우면 폭죽으로 축하해요`)만 깔끔하게 남김.
- **app.js 정리**: 미리보기 전용 코드 `AWARD_PREVIEW_ITEMS`(6종 샘플) · `awardPreview` 상태 · `awardPreviewStop/Show/Next` · `awardsPreview` · `#awardsPreviewBtn` 바인딩 삭제. `showAwardCelebration(awards)` 는 미리보기 태그 처리 없이 단일 인자로 정리, 확인 버튼(`#awardCloseBtn`)은 `awardClose` 직결. **실제 발동 판정 · 폭죽 팝업 · hero/sub 렌더링 · 지점별 dedupe key(`dolgorae:`/`gonjiam:`) · `?mode=ops` 보안 가드는 100% 그대로.**
- **styles.css**: 미리보기 태그 규칙 `.award-preview-tag` 삭제(그 외 어워드 스타일 무변경).
- **캐시/버전**: `APP_VERSION = 'v0.1.102'` · `styles.css?v=86` · `app.js?v=115` · `sw.js CACHE_NAME = 'kimsojang-pwa-v0.1.102'`.
- **검증 · 배포**: 신규 `work/kimsojang-pwa-v01102-tests/test_preview_button_removed.py` **260/260 PASS** — 미리보기 버튼·태그·문구·코드 0건, 토글 ON/OFF, 실제 어워드 발동, 지점별 dedupe 분리, `?mode=ops` 마진 비노출, 확인·Esc 닫힘 검증. 기존 스위트 v0199(214)·v0198(99)·v0197(119)·v0196(178)·v0195(151)·v0194(99)·v0193(255)·v0192(97)·v0189(79)·v0188(70)·v0187(123)·v0186(100)·v0185(96)·v0184(77)·v0183(78)·v0181(47)·v01101(216) 를 v0.1.102 기대값(미리보기 제거 · 버전·캐시버스터)으로 갱신 후 전부 PASS — **합계 2,358건 PASS (0 FAIL)**. GitHub Pages `built` (commit `7eeb97e`, 배포 5개 파일 md5 로컬과 일치 · 배포 `app.js` `APP_VERSION='v0.1.102'`). 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` (390×844 iframe) — `gonjiam.html` 설정 탭: `🏆 판매 축하 알림·효과` 토글만(미리보기 버튼 없음) · `v0.1.102` 확인. `index.html` 돌고래 설정 탭: 같은 토글만 · `v0.1.102` 확인.
- **스크린샷**: `downloads/kimsojang_v01102_dolgorae_settings.png` (`index.html` 돌고래 설정 탭) · `downloads/kimsojang_v01102_gonjiam_settings.png` (`gonjiam.html` 설정 탭) (모두 390×844, 라이트 모드).
- **변경 파일**: `app.js`(v0.1.102 · 미리보기 코드 제거) · `index.html`(v0.1.102 · `#awardsPreviewBtn`·`#awardPreviewTag` 삭제 · `styles.css?v=86` · `app.js?v=115`) · `gonjiam.html`(동일) · `styles.css`(`.award-preview-tag` 삭제) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.102'` · APP_SHELL `?v=86` · `?v=115` · 캐시 이력) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.101 업데이트 (2026-12-29) — 🏆 판매 어워드 · 🎉 폭죽 축하 팝업 · 낮 시간 배지 돌고래·곤지암 양 지점 정식 오픈

- **사용자 지시**: `"그래 이제 테스트는 된 거 같애 인제 돌고래 랑 곤지암에 둘 다 정식으로 붙여서 돌려봐"` → 돌고래에서 시범 검증을 마친 판매 어워드·폭죽 축하 팝업·낮 시간 배지를 **돌고래(`index.html`)와 곤지암(`gonjiam.html` 및 `index.html` 지점 전환 곤지암) 양 지점에 정식 적용**.
- **곤지암(`gonjiam.html`)에 어워드 DOM 3종 추가** (기존 5탭 `현황 · 주문·입금 · 손익·지출 · 업무지시 · 설정` · 큰 글씨 모드 · `⛽ 금일 판매량` 박스/진행 바 · `일일 판매량 추이` · `🌍 국제유가` 표시는 그대로):
  - 현황 탭 `일일 판매량 추이` 아래 `#awardCard` (`🏆 판매 어워드` · `#awardDate` · `#awardList`, `index.html` 과 같은 구조 · `dolgorae-only` 없음).
  - 설정 탭 `#awardsSettingCard` (`🏆 판매 축하 알림·효과` ON/OFF 스위치 `#awardsToggle` + `🎉 축하 효과 미리보기` 버튼 `#awardsPreviewBtn`, 푸시 알림 아래 · 화면·앱 정보 위).
  - 본문 밖 `#awardCelebrate` 오버레이 (`사장님, 축하해요!` · `#awardBubbleList` · `확인` 버튼 · Canvas 컨페티 · 김소장 말풍선).
  - `styles.css`: 곤지암 큰 글씨 모드(`html.font-large`)에서 어워드 카드·팝업도 함께 커지도록 보정(15~17px / hero 36px / 확인 버튼 48px).
- **양 지점 독립 판정**: `intradayEarlyBeatEvaluate()` · `marginGoodEvaluate()` · `liveAwardsEvaluate()` · `renderAwards()` · `awardsPreview()` 의 돌고래 전용 가드 제거 → `store.id` 가 `dolgorae` / `gonjiam` 이면 각 지점의 `salesHistory` · `monthlyPnL` · `intradaySales` 로 판정한다(비교 자료가 없으면 조용히 생략 · 가짜/더미 숫자 없음). `index.html` 의 `#awardCard` · `#awardsSettingCard` 는 `.dolgorae-only` 를 떼어 지점 전환에서도 현재 지점 기준으로 보이며, `#liveMarginCard` 는 돌고래 전용 그대로.
- **중복 방지 key 지점 분리**: `ksj_awards_seen_v1` key 에 지점 ID prefix — `dolgorae:2026-12-29:daily-big-20` · `gonjiam:2026-12-29:daily-big-20` · `gonjiam:2026-12:prev-month-100` (`awardScopedKey()`). 한 기기에서 돌고래·곤지암을 오가도 서로 폭죽을 막지 않으며, 돌고래는 예전 prefix 없는 key(`2026-12-29:monthly-high`)도 fallback 으로 확인해 업데이트 직후 중복 폭죽 0건.
- **권한 가드 유지**: `💰 오늘 마진 좋아요!` 배지는 **`liveMarginAllowed()` 가 true 일 때만**(돌고래 · 대표 화면 · PIN 해제). `?mode=ops`(아버님·주시현님 곤지암) · `?mode=s`(안소현님) · `gonjiam.html` · 지점 전환 곤지암 · PIN 잠금에서는 마진/수익 배지를 절대 노출하지 않으며 `gonjiam.html` 에는 마진 카드 자체가 없다.
- **실데이터(`data/live.json` · 2026-12-29 22:2x KST 기준) 결과**:
  - **돌고래주유소**: 판매 어워드 0건 → 현황 `#awardCard` 숨김 · 폭죽 없음 · 낮 시간 배지 없음(밤).
  - **곤지암셀프**: 3건 — `🏆 이달 최고 신기록` big(**`66.5 드럼`** / `이전 최고 대비 +13.4%`) · `👑 역대 최고 신기록` big(**`66.5 드럼`** / `13,293 L`) · `📈 어제보다 +7.9 드럼` chip. 첫 진입 시 빅 어워드 2종이 폭죽 팝업(`사장님, 축하해요!`)으로 1회 발동하고 `gonjiam:2026-12-29:monthly-high` · `gonjiam:2026-12-29:alltime-high` 로 기록된다. 결과는 곤지암 `dailySalesHistory` 최근 `12/29 13,293 L` > `12/28 11,723 L`(이전 최고) 기준.
- **검증 · 배포**: 신규 `work/kimsojang-pwa-v01101-tests/test_both_stations_awards.py` **222/222 PASS** — 양 지점 판정 · 6종 미리보기 큐 · dedupe 지점 분리 · 곤지암 `?mode=ops` 마진 배지 절대 미노출 · 곤지암 5탭·큰 글씨 무영향 검증. 기존 스위트 v0199(251)·v0198(99)·v0197(119)·v0196(203)·v0195(150)·v0194(102)·v0193(253)·v0192(97)·v0189(79)·v0188(70)·v0187(123)·v0186(100)·v0185(96)·v0184(77)·v0183(78)·v0181(47) — v0.1.101 기대값(양 지점 어워드·`dolgorae:`/`gonjiam:` key prefix)으로 갱신 후 전부 PASS — **합계 2,166건 PASS (0 FAIL)**. GitHub Pages `built` (commit `c987a26`, 배포 파일 md5 로컬과 일치). 실배포 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` (390×844 iframe) — `gonjiam.html` 라이트 모드: 현황 `🏆 판매 어워드` `12/29 (화) 마감` · 🏆 이달 최고 신기록 `12/29 66.5 드럼` · 👑 역대 최고 신기록 `12/29 66.5 드럼` · 📈 어제보다 `+7.9 드럼` (첫 진입 시 실제 어워드 폭죽 팝업 `사장님, 축하해요!` 1회 발동) → 설정 탭 `🏆 판매 축하 알림·효과` 토글 ON + `🎉 축하 효과 미리보기` → `미리보기 1/6` 👑 역대 최고 신기록 `255.4 드럼` / `51,077 L` 확인 · `Esc` 즉시 닫힘 확인. `gonjiam.html?mode=ops` — 판매 어워드 카드 3배지 표시 · 💰 마진 배지 없음 · 4탭(운영) → `?mode=owner` 원복 시 5탭 · `v0.1.101` 확인. `index.html` 지점 전환 곤지암 — 같은 3배지 표시 · `#liveMarginCard` 숨김 · 설정 탭 판매 축하 카드 표시(중복 폭죽 0건 · 이미 본 gonjiam key 로 기록됨). `index.html` 돌고래 — 실데이터 어워드 0건(카드 숨김) · 💰 실시간 추정 마진 카드 정상.
- **스크린샷**: `downloads/kimsojang_v01101_gonjiam_preview_1of6.png` (`gonjiam.html` 라이트 모드 미리보기 1/6 폭죽 팝업) · `downloads/kimsojang_v01101_gonjiam_settings.png` (`gonjiam.html` 설정 탭 판매 축하 알림·효과 토글 + 미리보기 버튼) (모두 390×844).
- **변경 파일**: `app.js`(v0.1.101 · `isAwardStationId` · `awardScopedKey` · `awardStationOf` · `awardsAutoDecision` stationId prefix · 양 지점 가드 제거 · `awardsPreview` 공통) · `gonjiam.html`(v0.1.101 · 어워드 DOM 3종 · `styles.css?v=85` · `app.js?v=114`) · `index.html`(v0.1.101 · 어워드 카드 `dolgorae-only` 제거 · `styles.css?v=85` · `app.js?v=114`) · `styles.css`(큰 글씨 어워드 보정) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.101'` · APP_SHELL `?v=85` · `?v=114` · 캐시 이력) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.100 업데이트 (2026-12-29) — 🎉 오늘 대박! 드럼 수 강조 + 🏆 지난달 기록 돌파! 누적 드럼 병기

- **사용자 지시**: `"이건 퍼센트만 나오자나"` (첨부 `IMG_6625` — `미리보기 5/6 · 오늘 대박! / +23.5% / 평소 170.0드럼 대비`) → 축하 팝업(`#awardCelebrate`) `🎉 오늘 대박!` 의 주인공 숫자(`hero`)가 퍼센트뿐이라 정작 **오늘 판매 드럼 수**가 빠져 있던 점을 바로잡고, `🏆 지난달 기록 돌파!` 보조 문구에도 누적 드럼 수를 병기.
- **🎉 오늘 대박!** (실제 `salesAwardsEvaluate()` · 미리보기 5/6 둘 다):
  - **hero**: 오늘 판매 드럼 수 **`210.0 드럼`** (실제 `curDrums + ' 드럼'` · 에메랄드 `tone: 'emerald'` 유지 · `170.0 × 1.235 = 209.95 ≈ 210.0 드럼`)
  - **sub**: `평소 170.0드럼 대비 +23.5%` (실제 `'평소 ' + fmt1(toDrums(usual.avg)) + '드럼 대비 +' + usualPct.toFixed(1) + '%'`)
- **🏆 지난달 기록 돌파!** (실제 `salesAwardsEvaluate()` · 미리보기 3/6 둘 다):
  - **hero**: **`101.6%`** 유지
  - **sub**: `12월 누적 4,750드럼 (○○○ L)` (실제 `awardMonthNum(curMonth) + '월 누적 ' + awardDrumCountText(monthSum) + '드럼 (' + fmt(monthSum) + ' L)'` · `awardDrumCountText()` = 누적 L ÷ 200 · 정수면 소수 없이 천 단위 콤마 / 아니면 소수 1자리)
- **유지**: 다른 4종(`👑 역대 최고 신기록` `255.4 드럼` / `51,077 L` · `🏆 이달 최고 신기록` `215.0 드럼` / `이전 최고 대비 +6.4%` · `🔥 3일 연속 돌파` `3일 연속` / `지난주 같은 요일 대비 상승` · `🔥 마감 전 조기 돌파!` `185.2 드럼` / `12:40 기준 · 지난주 화요일(181.6드럼) 추월`)과 v0.1.99까지 확정한 UI·동작·현황 카드 `detail` 문자열 무변경. `gonjiam.html` 은 버전·캐시버스터 3줄만.
- **실배포 검증 (2026-12-29 22:17~22:19 KST · https://hesse1025-dotcom.github.io/kimsojang-pwa/ · 390×844 iframe · 실배포 v0.1.100)**: 설정 탭 `화면 · 앱 정보` `v0.1.100` → 다크 모드 `🎉 축하 효과 미리보기` → `미리보기 1/6` `255.4 드럼` / `51,077 L` → 2/6 `215.0 드럼` / `이전 최고 대비 +6.4%` → 3/6 `101.6%` / **`12월 누적 4,750드럼 (○○○ L)`** → 4/6 `3일 연속` / `지난주 같은 요일 대비 상승` → 5/6 🎉 오늘 대박! **`210.0 드럼`** 에메랄드(#34d399) / **`평소 170.0드럼 대비 +23.5%`** → 6/6 `185.2 드럼` / `12:40 기준 · 지난주 화요일(181.6드럼) 추월` → 6/6 확인 시 닫힘. 라이트 모드 3/6 `4,750드럼 (○○○ L)` · 5/6 `210.0 드럼` 에메랄드(#006B3F) / `평소 170.0드럼 대비 +23.5%` · `Esc` 즉시 닫힘 · 6/6 확인 닫힘 확인. 실배포 파일 md5 = 로컬 파일 일치 — `index.html` `v0.1.100` · `styles.css?v=84` · `app.js?v=113`, `app.js` `APP_VERSION='v0.1.100'`, `sw.js` `CACHE_NAME='kimsojang-pwa-v0.1.100'` · APP_SHELL `?v=84`/`?v=113`.
- **스크린샷**: `downloads/kimsojang_v01100_preview_5of6_dark.png` (🎉 오늘 대박! — 210.0 드럼 · 다크 모드) · `downloads/kimsojang_v01100_preview_3of6_light.png` (🏆 지난달 기록 돌파! — 101.6% / 12월 누적 4,750드럼 (○○○ L) · 라이트) · `downloads/kimsojang_v01100_preview_5of6_light.png` (🎉 오늘 대박! — 210.0 드럼 · 라이트) (모두 390×844).
- **테스트**: 갱신 `work/kimsojang-pwa-v0199-tests/test_award_hero_emphasis.py` **251/251 PASS** (v0.1.100 기대값 + 드럼 수 검증 추가). 버전·기대값 갱신 v0196(203)·v0197(119)·v0198(99)·v0195(150)·v0194(102)·v0193(253)·v0192(97) + 기존 v0181(47)·v0183(78)·v0184(77)·v0185(96)·v0186(100)·v0187(123)·v0188(70)·v0189(79) 전부 PASS — **합계 1,944건 PASS (0 FAIL)**.
- **변경 파일**: `app.js`(v0.1.100 · `daily-big-20` hero/sub · `prev-month-100` sub · `awardDrumCountText` · `AWARD_PREVIEW_ITEMS` 3·5번) · `index.html`(v0.1.100 · `styles.css?v=84` · `app.js?v=113`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.100'` · APP_SHELL `?v=84` · `?v=113` · 캐시 이력) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `styles.css` 내용 무수정(쿼리 버전만 `?v=84`) · `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.99 업데이트 (2026-12-29) — 🎉 어워드 축하 팝업 주인공 숫자 `hero` 대왕 강조 + 중복 문구 제거

- **사용자 지시**: `"역대 최고 신기록 이거는 255 드럼이 중요한 건데 그게 좀 강조가 되야지"`(첨부 `IMG_6624`) · `"강조가 되는 숫자가 있다면 그걸 강조 해야지"` → 축하 팝업(`#awardCelebrate`)의 각 어워드 항목을 **label(위쪽 작은 제목) · hero(주인공 큰 숫자 32px) · sub(아래 보조 한 줄)** 3단 구조로 개편.
- **6종 hero · sub**:

| 어워드 | label | hero (32px · 굵은 900 · 골드/에메랄드) | sub |
| --- | --- | --- | --- |
| 👑 역대 최고 신기록 | 역대 최고 신기록 | **255.4 드럼** | `51,077 L` (`역대 최고!` 중복 삭제) |
| 🏆 이달 최고 신기록 | 이달 최고 신기록 | **215.0 드럼** | `이전 최고 대비 +6.4%` |
| 🏆 지난달 기록 돌파! | 지난달 기록 돌파! | **101.6%** | `12월 누적 ○○○ L` |
| 🔥 N일 연속 돌파 | 3일 연속 돌파 | **3일 연속** | `지난주 같은 요일 대비 상승` |
| 🎉 오늘 대박! | 오늘 대박! | **+23.5%** (에메랄드) | `평소 170.0드럼 대비` |
| 🔥 마감 전 조기 돌파! | 마감 전 조기 돌파! | **185.2 드럼** | `12:40 기준 · 지난주 화요일(181.6드럼) 추월` |

- **실제 판정 객체도 동일**: `salesAwardsEvaluate()`의 `monthly-high`(`curDrums + ' 드럼'` / `이전 최고 대비 +X.X%`) · `alltime-high`(`curDrums + ' 드럼'` / `fmt(curTotal) + ' L'`) · `prev-month-100`(`monthPct.toFixed(1) + '%'` / `N월 누적 XXX,XXX L`) · `streak`(`N일 연속` / `지난주 같은 요일 대비 상승`) · `daily-big-20`(`+X.X%` · `tone:'emerald'` / `평소 XXX.X드럼 대비`) 와 `intradayEarlyBeatEvaluate()`(`XX.X 드럼` / `HH:MM 기준 · 지난주 ○요일(XXX.X드럼) 추월`)가 모두 `hero` · `sub`를 채운다. `AWARD_PREVIEW_ITEMS` 6종도 같은 `hero` · `sub` 구조(중복 문구 제거)라 미리보기와 실제 발동 팝업이 완전히 같은 디자인. 현황 카드 배지용 `detail`은 그대로 유지(문자열 무변경).
- **렌더 · 스타일**: `awardCheerItemsHtml()`이 `award-cheer-label` → `award-cheer-hero` → `award-cheer-sub` 순서로 출력(`tone: 'emerald'` → `.is-emerald` · hero 없는 칩 항목은 기존 `detail` 폴백). 팝업 말풍선은 `display:grid` + `.award-bubble-body display:contents` 로 아바타·이름 헤더 아래 **어워드 항목이 말풍선 전체 너비**를 쓰도록 폭 확보(`max-width:350px`). `.award-cheer-hero` — `font-size:32px` · `font-weight:900` · 라이트 `#8A5A00`(에메랄드 `#006B3F`) / 다크 `#fde047`(에메랄드 `#34d399`) + 은은한 글로우. `.award-cheer-label` 13px muted, `.award-cheer-sub` 12.5px muted.
- **유지(v0.1.98까지 확정)**: `확인`·`Esc` 닫힘, 컨페티 자연 소멸, 헤드라인 `사장님, 축하해요!`, 08:00~20:59 KST 낮/밤 게이트, 6종 미리보기 순차 큐·`ksj_awards_seen_v1` 미오염, `gonjiam.html` 무수정(버전·캐시버스터 3줄만), `⛽ 금일 판매량` 초록 진행 바 유지·목표 % 박스 숨김, `🌍 국제유가` 총점·세부 점수·시범 표시·안내문 숨김.
- **실배포 검증 (2026-12-29 21:57~21:58 KST · https://hesse1025-dotcom.github.io/kimsojang-pwa/ · 390×844 iframe · 실배포 v0.1.99)**: 설정 탭 `🎉 축하 효과 미리보기` → 다크 모드 `미리보기 1/6` 👑 역대 최고 신기록 — label `역대 최고 신기록` 위에 작은 제목 · hero **`255.4 드럼`** 32px 골드(#fde047) · sub `51,077 L` · `확인` → 2/6 `215.0 드럼` / `이전 최고 대비 +6.4%` → 3/6 `101.6%` / `12월 누적 ○○○ L` → 4/6 `3일 연속` / `지난주 같은 요일 대비 상승` → 5/6 🎉 오늘 대박! **`+23.5%`** 에메랄드(#34d399) / `평소 170.0드럼 대비` → 6/6 `185.2 드럼` / `12:40 기준 · 지난주 화요일(181.6드럼) 추월` → 6/6 확인 시 닫힘. 라이트 모드 5/6 에메랄드(#006B3F) · `Esc` 즉시 닫힘 확인. 실배포 파일 md5 = 로컬 파일 일치.
- **스크린샷**: `downloads/kimsojang_v0199_preview_1of6_hero_dark.png`(👑 역대 최고 신기록 — 255.4 드럼 · 다크 모드) · `downloads/kimsojang_v0199_preview_5of6_hero_light.png`(🎉 오늘 대박! — +23.5% · 라이트 모드) (모두 390×844).
- **테스트**: 신규 `work/kimsojang-pwa-v0199-tests/test_award_hero_emphasis.py` 234/234 PASS. 갱신 v0198(99/99) + 기존 v0181(47)·v0183(78)·v0184(77)·v0185(96)·v0186(100)·v0187(123)·v0188(70)·v0189(79)·v0192(97)·v0193(253)·v0194(102)·v0195(150)·v0196(203)·v0197(119) 전부 PASS — 합계 1,927건 PASS (0 FAIL).
- **변경 파일**: `app.js`(v0.1.99 · 판정 객체 `hero`·`sub` · `awardCheerItemsHtml` 3단 렌더 · `AWARD_PREVIEW_ITEMS` hero/sub) · `styles.css`(팝업 말풍선 grid · `.award-cheer-label`·`.award-cheer-hero`·`.award-cheer-sub` · 다크 보정 · `?v=83`) · `index.html`(v0.1.99 · `styles.css?v=83` · `app.js?v=112`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.99'` · APP_SHELL `?v=83` · `?v=112` · 캐시 이력) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.98 업데이트 (2026-12-29) — 🌍 국제유가 · 가격 신호 `총점 0점` 뱃지 제거 + ⛽ 금일 판매량 초록 진행 바 복원

- **사용자 지시**: `"국제 육가에서 총 점 영 점 도 삭제해버려"`(음성인식 `국제 육가` = 국제유가) → `🌍 국제유가 · 가격 신호` 카드에서 `총점 0점` 뱃지가 포함된 점수 행 전체 제거. 같은 v0.1.98 추가 지시: `"그리고 금일 판매량에서 밑에 그래프 에너지 채워 주는 거는 없으니까 좀 심심하네"` → `⛽ 금일 판매량` 카드의 우측 목표 % 박스(`#intradayAvg`)는 숨김 유지, 그 아래 초록 진행 바(`#intradayBar`)만 다시 표시.
- **🌍 국제유가 · 가격 신호 (돌고래 `index.html` 전용)**: `총점 0점` 뱃지가 포함된 점수 행(`.ms-score-row` · `#msScoreRow`, `#msScore`·`#msAxes`·`#msTarget` 포함)을 통째로 `hidden` 처리(빈 여백 없음). 남는 구성 — 헤더(`🌍 국제유가 · 가격 신호`) + 우측 신호 뱃지(`─ 보합 · 유지`) + 4칸 시세(WTI · 브렌트 · 두바이 · 원/달러) + 핵심 요약 3줄. `#msScoreRow` 는 `index.html` 에만 추가한 id(`gonjiam.html` 무수정)이며, 과거 캐시 HTML(id 없음)에는 `#msScore.parentNode` 폴백으로 숨긴다. `data/live.json` `marketSignal` 점수·축 계산은 그대로. 곤지암(`gonjiam.html` · 지점 전환 곤지암)은 `총점 X점`(`총점 0점`) 뱃지·세부 점수 그대로.
- **⛽ 금일 판매량 (돌고래 `index.html` 전용)**: 우측 상단 목표 % 비교 박스(`목표 194.3 드럼 / 41.9% / 전주 수 기준`, `#intradayAvg`·`#intradayAvgSub`)는 v0.1.97대로 `hidden` 유지. 그 아래 초록 진행 바(`#intradayBar`)는 `pct != null` 이면 다시 표시 — 보조 텍스트 라벨 없이 바 자체만(`#intradayBarFill` 너비 = 기존 `intradaySameWeekdayTarget()` 기준 비율 그대로). 곤지암은 목표 % 박스·진행 바 모두 기존 그대로.
- **실배포 검증 (2026-12-29 21:32 KST · https://hesse1025-dotcom.github.io/kimsojang-pwa/ · 390×844 iframe)**: 돌고래 현황 — `⛽ 금일 판매량` `86.1 드럼 (17,213 L)` 아래 우측 목표 % 박스 없이 초록 진행 바(트랙 312px 중 138px = 44.3% 채움 · `목표 194.3 드럼 (전주 수 기준) 대비 44.3% 진행`)가 바로 이어지고 유종별 4칸(경유 45.5 · 무연 35.2 · 고급 4.1 · 등유 1.2 드럼) 표시. `🌍 국제유가 · 가격 신호` — 헤더 + `─ 보합 · 유지` + 4칸(WTI $79.89 / 브렌트 $90.15 / 두바이 $83.24 / 원·달러 1,338.8원) + 요약 불릿 3줄만, `#msScoreRow` `hidden`(`display:none` · 높이 0px)으로 `총점 0점` 문구 없음. `gonjiam.html` 실배포 — `총점 0점` 뱃지·세부 점수(`유가 −1 · 환율 +1 · …`)·부제·안내문·목표 % 박스(`7일 일평균 52.5 드럼 / 73.5%`)·진행 바·5탭 기존 그대로.
- **테스트**: 신규 `work/kimsojang-pwa-v0198-tests/test_oil_score_row_and_bar.py` 99/99 PASS. 갱신 v0197(119/119) + 기존 v0181(47)·v0183(78)·v0184(77)·v0185(96)·v0186(100)·v0187(123)·v0188(70)·v0189(79)·v0192(97)·v0193(253)·v0194(102)·v0195(150)·v0196(203) 전부 PASS — 합계 1,693건 PASS (0 FAIL).
- **스크린샷**: `downloads/kimsojang_v0198_dolgorae_oil_clean.png`(🌍 국제유가 카드 — 총점 뱃지 없음) · `downloads/kimsojang_v0198_dolgorae_intraday_bar.png`(⛽ 금일 판매량 — 목표 % 박스 없이 초록 진행 바) (모두 390×844).
- **변경 파일**: `index.html`(v0.1.98 · `styles.css?v=82` · `app.js?v=111` · `#msScoreRow` id 추가) · `app.js`(`renderMarketSignal` 점수 행 `hidden` · `renderIntradaySales` 진행 바 조건 `bar.hidden = pct == null` · `APP_VERSION='v0.1.98'`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.98'` · APP_SHELL `?v=82` · `?v=111` · 캐시 이력) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `styles.css` 내용 무수정(쿼리 버전만 `?v=82`) · `data/live.json` · Worker · `scheduled-actions/` 무수정.

### v0.1.97 업데이트 (2026-12-29) — 🧹 돌고래주유소 현황 카드 문구·박스 다이어트 (금일 판매량 % 박스 · 일일 판매량 추이 라벨/기간 줄 · 국제유가 카드 부제/점수/목표재고/안내문 제거)

- **사용자 지시(빨간 동그라미 캡처 IMG_6621~6623 · 2026-12-29)**: ① `"금일 판매량에 전주 기준% 카드는 빼 버리자"` → ② `"이 부분도 빼버려버"` · `"전체까지"` → ③ `"이 부분도 빼버려버"` (아래 3개 카드). **모두 돌고래주유소(`index.html`) 전용** — `gonjiam.html` 마크업·5탭·동작 무수정(버전·캐시버스터 3줄만).

| 카드 | 제거한 것 | 남는 것 |
| --- | --- | --- |
| ⛽ `금일 판매량` | 우측 상단 목표 % 비교 박스(`목표 194.3 드럼 / 41.9% / 전주 ○ 기준` = **전주 기준%** 박스) · 그 바로 아래 목표 % 초록 **진행 바** | `81.4 드럼 (16,278 L)` 큰 숫자 + `진행 중` 칩 + 유종별 4칸(`경유 · 무연 · 고급 · 등유`). 판매량 숫자를 32px → **38px** 로 키워(`#intradaySalesCard.is-clean`) 4칸이 바로 이어짐 |
| 📈 `일일 판매량 추이` 히어로 | 라벨 앞 `최근 일일 판매량 · 전체` 문구(→ `전체 · 12/29 (화)` 였던 것을 `전체` 까지 제거 · 유종 필터는 `경유 · 12/29 (화)` 유지) · 리터 아래 기간 줄 `12/28 14:03 → 12/29 14:03`(`.sales-hero-period`) | 라벨 **`12/29 (화)`** · 큰 숫자 `167.0 드럼` · `33,391 L` · 오른쪽 `전주 화 대비 −14.6 드럼 −8.0%` 박스 · 통계·필터·차트 |
| 🌍 `국제유가 · 가격 신호` | ① 부제 `시범 표시 · 1/9 주평 전환 대비`(`#msSub`) ② 세부 점수 줄 `유가 −1 · 환율 +1 · 지정학 +2 · 수급 −1 · 국내 −1`(`#msAxes`) ③ 초록 뱃지 `목표 재고 2.5~3.0일분`(`#msTarget`) ④ 맨 아래 안내문 `업데이트 12/29 09:16 · 참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동`(`#msFoot`) | 헤더 + 우측 신호 뱃지(`─ 보합 · 유지`) + 4칸(WTI · 브렌트 · 두바이 · 원/달러) + `총점 0점` 뱃지 + 핵심 요약 불릿 3줄 |

- **구현 방식**: DOM 요소는 지우지 않고 `hidden` 처리 — `renderIntradaySales()` 는 `!isGonjiamMode() && store.id === 'dolgorae'` 에서 `#intradayAvg`·`#intradayBar`·`#intradayAvgSub` 를 숨기고 `#intradaySalesCard` 에 `.is-clean` 부여(목표·% 계산 `intradaySameWeekdayTarget()` 값은 그대로 계산해 둠 · 과거 캐시 HTML 대비 안전). `renderSales()` 는 `store.id === 'dolgorae'` 에서 라벨을 `12/29 (화)` / `경유 · 12/29 (화)` 로, `salesHeroSub` 에서 `.sales-hero-period` 줄을 뺀다. `renderMarketSignal()` 은 `!isGonjiamStation()` 에서 `#msSub`·`#msAxes`·`#msTarget`·`#msFoot` 을 숨기고 `#marketSignalCard.is-clean` 부여. 곤지암(gonjiam.html · 지점 전환 곤지암)은 세 카드 모두 기존 문구 그대로.
- **어워드 무영향**: `v0.1.93~96` 판매 어워드(마감 전 조기 돌파! 등)는 `dailySalesHistory`·`intradaySales` 값을 직접 참조하며 화면 박스와 무관 — 유지. `intradaySameWeekdayTarget` 등 계산 함수도 그대로.
- **변경 파일**: `index.html`(v0.1.97 · `styles.css?v=81` · `app.js?v=110`) · `app.js`(`renderIntradaySales` `hideTargetBox` · `renderSales` `cleanSalesHero` · `renderMarketSignal` `cleanMarket` · `APP_VERSION='v0.1.97'`) · `styles.css`(`.intraday-card.is-clean` 3규칙 · `?v=81`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.97'` · APP_SHELL `?v=81` · `?v=110` · 캐시 이력) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.
- **실배포 검증 (2026-12-29 20:50 KST · https://hesse1025-dotcom.github.io/kimsojang-pwa/ · 390×844 iframe)**: 돌고래 현황 — `금일 판매량` `83.4 드럼 (16,686 L)` 아래 바로 유종별 4칸(목표 % 박스·진행 바 없음) · `일일 판매량 추이` 라벨 `12/29 (화)` · `167.0 드럼 / 33,391 L`(기간 줄 없음) · 유종 필터 `경유` 클릭 시 `경유 · 12/29 (화)` 확인 · `🌍 국제유가 · 가격 신호` 헤더 + `─ 보합 · 유지` + WTI $79.89 / 브렌트 $90.15 / 두바이 $83.24 / 원/달러 1,338.8원 + `총점 0점` + 불릿 3줄만. `gonjiam.html` 실배포 — `금일 판매량` 7일 일평균 52.5 드럼 대비 71.8% 박스·진행 바, `일일 판매량 추이` `최근 일일 판매량 · 전체 · 12/29 (화)`·기간 줄 `12/28 13:09 → 12/29 13:09`, 국제유가 `참고 지표 · 시범 표시 · 1/9 주평 전환 대비`·세부 점수·안내문 기존 그대로(5탭 유지) 확인.
- **테스트**: 신규 `work/kimsojang-pwa-v0197-tests/test_intraday_sales_clean.py` 119/119 PASS 포함 v0181·v0183~v0189·v0192~v0197 전부 PASS.
- **스크린샷**: `downloads/kimsojang_v0197_dolgorae_intraday_clean.png` · `downloads/kimsojang_v0197_dolgorae_daily_clean.png` · `downloads/kimsojang_v0197_dolgorae_oil_clean.png` (모두 390×844).

### v0.1.96 업데이트 (2026-12-29) — 🔥 마감 전 조기 돌파! · 💰 오늘 마진 좋아요! (돌고래 낮 시간 실시간 배지·축하) + 헤드라인 교체 + 미리보기 6종 순차 큐

- **사용자 지시**: "마감 이외에 뭔가 하루 중에 밤 빼고 낮에 하루 일과 중 중에 뭐 출 만한 폭죽이 있을까" → "일단은 돌고래 먼저 시험을 해 보자". 같은 v0.1.96 에서 ① 축하 팝업 헤드라인 `사장님, 대박!` → **`사장님, 축하해요!`**(`오늘 대박!` 과 '대박' 중복 지적) ② 설정 탭 `🎉 축하 효과 미리보기` → **빅 어워드 6종 순차 큐**(`미리보기 1/6` ~ `6/6`) 를 함께 반영했습니다.
- **돌고래주유소(`index.html`) 전용** — `isGonjiamMode()`/`currentStationId() !== 'dolgorae'` · `store.id !== 'dolgorae'` 가드, `gonjiam.html` 마크업·5탭·동작 무수정(버전·캐시버스터 3줄만).
- **낮 시간대 게이트**: `08:00 <= KST hour < 21:00` 만 활성. **밤 `21:00~07:59` KST 는 자동 발동 금지 + 현황 어워드 카드 칩 표시도 조용히 생략** (`awardsDaytimeKst(nowMs)` · KST = UTC+9).

| 구분 | 배지·축하 | 판정 기준 | 보조 문구 · 중복 방지 |
| --- | --- | --- | --- |
| 폭죽 ON (big · 확인 눌러야 닫힘) | 🔥 마감 전 조기 돌파! (신규) | 낮 시간대 · **오늘 마감(돌고래 14시) 전 진행 중**인 집계(`dolgorae.intradaySales`, `baseAt + 1일` 마감 예정일 = 오늘 KST)의 누적 판매량(`total`)이 **지난주 같은 요일 마감(`date-7`)** 을 초과한 순간 — `date-7` 기록이 없으면 **어제 마감(`date-1`)** 과 비교 | `12:40 기준 185.2드럼 · 지난주 화요일(181.6드럼) 추월!` · `date-7` 없음 → `어제 마감(169.0드럼) 추월!` · dedupe key `YYYY-MM-DD:intraday-early-beat` (하루 1회) |
| 폭죽 OFF (chip · 현황 배지 칩만) | 💰 오늘 마진 좋아요! (신규) | 낮 시간대 · 실시간 추정 순마진 `dolgorae.liveMargin.weightedMarginPerL` **>= 18.0원/L** (아래 근거) · 손익 PIN 잠금 · 간편 보기(`?mode=s`) · 곤지암에서는 미노출(`liveMarginAllowed`) | `추정 평균 19.2원/L · 일 약 ○○○원` (`weightedMarginPerL` · `dailyEstProfit`) |

- **🔥 마감 전 조기 돌파! 동작**: 오늘 마감 집계는 매일 14:03 마감 스냅샷 직후 새 영업일 집계로 바뀝니다(전날 14:03 → 오늘 14:03). 그 집계의 `baseAt`(`M/D HH:MM`) 다음 날이 오늘(KST)일 때만 판정하며, 14시 마감이 끝나고 새 집계(`baseAt` 오늘 14:03 → 마감 예정일 내일)가 시작되면 조용히 대상에서 빠집니다. 초과한 순간 `tier:'big'` 빅 어워드로 현황 `#awardCard`(헤더 `12/29 (화) 진행 중`)에 뜨고 `확인` 버튼·`Esc` 로만 닫히는 폭죽 팝업이 하루 1회 자동 발동합니다. 같은 날 두 번째 동기화부터는 칩만 남고 다시 울리지 않습니다. 비교 대상이 하나도 없으면(둘 다 없음) 생략합니다.
- **💰 오늘 마진 좋아요! 판정 기준과 근거(솔직한 확인)**: `data/live.json` 의 `dolgorae.liveMargin` 은 **현재 스냅샷 1개만** 담고 있고 과거 마진 히스토리 필드가 없습니다(deploy 저장소 `data/live.json` git 이력 12/27~12/29 확인 — 공급단가 동결 기간 `2026-12-12~2027-01-08` 로 `unleadedMargin 15.2` · `dieselMargin 16.4` · `weightedMarginPerL 15.9` 고정). 따라서 '직전/평균 대비 +2.0원/L' 같은 **히스토리 비교는 계산할 수 없어** 만들지 않았고, 대신 실제 존재하는 `weightedMarginPerL`(공식 `판매가 − 사입가 − 판매가 × 1.4593%`, 오피넷 실시간 판매가 · e-Biz 실측 공급단가 기준)의 **절대 기준 `18.0원/L` 이상** 일 때만 칩을 표시합니다. 이 값은 현재 동결 원가 기준 `15.9원/L` 대비 **+2.1원/L** 위이며, 무연·경유 판매가 인상 또는 공급단가 인하 시 도달하는 수준입니다. 가짜·더미 수치 없이 `liveMargin` 에 실제로 있는 값만 표시합니다.
- **축하 팝업 헤드라인**: `#awardCelebrateTitle` · `showAwardCelebration()` 타이틀을 **`사장님, 축하해요!`** 로 통일(어워드 라벨 `🎉 오늘 대박!` 과 '대박' 중복 제거).
- **설정 탭 `🎉 축하 효과 미리보기` (`#awardsPreviewBtn`) — 빅 어워드 6종 순차 큐**: 클릭 시 `미리보기 1/6` → `6/6` 태그로 빅 어워드 6종을 하나씩 순서대로 띄웁니다. `확인` 을 누를 때마다 **다음 항목 + 새 컨페티 버스트**, `6/6` 에서 `확인` 을 누르면 오버레이가 닫히고 큐가 끝납니다. `Esc` 는 남은 큐를 즉시 종료합니다. `preview: true` 로만 동작해 **`ksj_awards_seen_v1` 은 절대 건드리지 않습니다**.

| 순서 | 태그 | 어워드 | 예시 보조 문구 |
| --- | --- | --- | --- |
| 1 | `미리보기 1/6` | 👑 역대 최고 신기록 | `255.4드럼 (51,077 L) · 역대 최고!` |
| 2 | `미리보기 2/6` | 🏆 이달 최고 신기록 | `215.0드럼 (43,000 L) · 이전 최고 대비 +6.4%` |
| 3 | `미리보기 3/6` | 🏆 지난달 기록 돌파! | `12월 누적 ○○○ L · 101.6%` |
| 4 | `미리보기 4/6` | 🔥 3일 연속 돌파 | `지난주 같은 요일보다 3일 연속 상승` |
| 5 | `미리보기 5/6` | 🎉 오늘 대박! | `평소 170.0드럼 대비 +23.5%` |
| 6 | `미리보기 6/6` | 🔥 마감 전 조기 돌파! | `12:40 기준 185.2드럼 · 지난주 화요일(181.6드럼) 추월!` |

- **v0.1.95 확정 기준 100% 유지**: 마감 어워드 5종(`👑 역대 최고 신기록` · `🏆 이달 최고 신기록` 8일째+·+5% 쿨다운 · `🏆 지난달 기록 돌파!` · `🔥 3일/5일 연속 돌파` · `🎉 오늘 대박!` +20%) + 배지 3종(`📈 어제보다` · `🔥 지난주 같은 요일` · `💪 기세 좋은 날`) + `#awardCelebrate` 확인 버튼·Esc 닫힘 · 설정 토글(`ksj_awards_enabled_v1`) · `liveSync.at != null` 자동 발동 게이트 전부 그대로입니다. 손익 PIN 잠금 ↔ 해제 시 마진 칩만 다시 그립니다(`renderAwards(store, {noAuto:true})`).
- **실데이터(2026-12-29 20:40 기준)**: `dolgorae.intradaySales` 는 `baseAt 12/29 14:03` → 마감 예정일 12/30(내일)이라 오늘(12/29 20:40) 조기 돌파 대상이 아니고(그 시각 실시간 금일 판매량은 82.8드럼 · 16,561 L), `liveMargin.weightedMarginPerL` 은 15.9원/L(< 18.0) → 배지 0건 · `#awardCard` 숨김(정상).
- **변경 파일**: `index.html`(헤드라인 · v0.1.96 · `styles.css?v=80` · `app.js?v=109`) · `app.js`(`awardsDaytimeKst` · `intradayEarlyBeatEvaluate` · `marginGoodEvaluate` · `liveAwardsEvaluate` · 미리보기 6종 순차 큐 · 헤드라인 · `APP_VERSION='v0.1.96'`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.96'` · APP_SHELL `?v=80` · `?v=109`) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `styles.css`(규칙 무변경 · `?v=80` 캐시버스터만) · `data/live.json` · Worker · `scheduled-actions/` 무수정.
- **검증**: 신규 `work/kimsojang-pwa-v0196-tests/test_intraday_awards.py` **203/203 PASS** — 08:00~20:59 KST 활성 vs 21:00~07:59 KST 무음, 조기 돌파 경계(동률·+1 L·date-7 없음 → 어제 마감)·폭죽 1회 자동 발동·`YYYY-MM-DD:intraday-early-beat` 하루 1회 중복 방지, 마진 칩 18.0 경계·폭죽 OFF·PIN 잠금 가드, 미리보기 `1/6`~`6/6` 순차 전환·seen 미변경·Esc 즉시 종료, `gonjiam.html` ±3줄 검증. 갱신 v0193(253)·v0194(102)·v0195(150) + 기존 스위트(v0181·v0183~v0189·v0192) 전체 PASS — **합계 1,475건 PASS (0 FAIL)**.
- **스크린샷(390×844 실배포)**: `downloads/kimsojang_v0196_early_beat_overlay.png` (`🔥 마감 전 조기 돌파!` 폭죽 오버레이) · `downloads/kimsojang_v0196_margin_chip.png` (`💰 오늘 마진 좋아요!` 배지 칩) · `downloads/kimsojang_v0196_preview_1of6.png` (`미리보기 1/6` 순차 큐) · `downloads/kimsojang_v0196_preview_6of6.png` (`미리보기 6/6` → 확인 시 닫힘)

### v0.1.95 업데이트 (2026-12-29) — 🏆 판매 어워드 최종 확정 기준 적용

- **사용자 확정 기준**: 돌고래주유소 판매 어워드를 아래 최종 기준으로 고정했습니다. (`data/live.json`의 `dolgorae.dailySalesHistory`·`monthlyPnL`만으로 판정 · `prev-month-50` 없음 · `#awardCelebrate`는 `확인` 버튼·`Esc`로만 닫힘 · 설정 탭 `판매 축하 알림·효과` 토글 + `🎉 축하 효과 미리보기` 유지 — v0.1.94 동작 그대로)

| 구분 | 어워드 | 판정 기준 | 비고 |
| --- | --- | --- | --- |
| 폭죽 ON (빅 어워드) | 👑 역대 최고 신기록 | 보유 기록 전체(2일 이상)의 일일 최고 판매량 돌파 | 날짜 무관 · 즉시 발동 |
| 폭죽 ON (빅 어워드) | 🏆 이달 최고 신기록 | 매달 **8일째부터**(1~7일은 판정 안 함) 직전 당월 최고치 대비 **+5% 이상** | 초반 유예 + 쿨다운 · 살짝 넘은 날은 폭죽 없이 조용히 기록만 넘김 |
| 폭죽 ON (빅 어워드) | 🏆 지난달 기록 돌파! | 당월 누적이 전월 `monthlyPnL.volume` 초과 | 월 1회 · 기존 유지 |
| 폭죽 ON (빅 어워드) | 🔥 3일 연속 돌파 / 🔥 5일 연속 돌파 | 지난주 같은 요일 대비 연속 상승 마일스톤 | 기존 유지 |
| 폭죽 ON (빅 어워드) | 🎉 오늘 대박! (신규) | 평소 일평균(오늘 제외 직전 최대 30일 · 최소 7일 표본) 대비 **+20% 이상** | 보조 `평소 170.0드럼 대비 +23.5%` · dedupe key `YYYY-MM-DD:daily-big-20` |
| 폭죽 OFF (현황 탭 배지 칩) | 📈 어제보다 상승 | 바로 전날 기록보다 많을 때 | 기존 유지 |
| 폭죽 OFF (현황 탭 배지 칩) | 🔥 지난주 같은 요일 돌파 | 7일 전 같은 요일 기록보다 많을 때 | 기존 유지 |
| 폭죽 OFF (현황 탭 배지 칩) | 💪 기세 좋은 날 (신규) | 평소 일평균 대비 **+10% 이상 ~ +20% 미만** | +20% 이상은 `🎉 오늘 대박!`으로 승격해 중복 표시 없음 · 보조 `평소 170.0드럼 대비 +12.4%` |

- **평소 일평균(v0.1.95)**: 오늘을 제외한 이전 일일 기록 중 최근 최대 30일의 평균. 이전 일일 기록이 **7일 미만**이면 `🎉 오늘 대박!`·`💪 기세 좋은 날`은 조용히 생략합니다. `+20%` 이상은 폭죽 ON `🎉 오늘 대박!`(빅 어워드) 하나만, `+10%` 이상 ~ `+20%` 미만은 폭죽 OFF `💪 기세 좋은 날`(배지 칩)만 표시합니다.
- **이달 최고 신기록 초반 유예·쿨다운(v0.1.95)**: 매달 1~7일(`day <= 7`)은 아예 판정하지 않고 **8일째부터** 판정합니다. 비교 대상은 같은 달 오늘 이전 일자들의 최고치이며, 그보다 **+5% 이상** 높을 때만 발동합니다. `+5%` 미만으로 살짝 넘은 날은 폭죽 없이 조용히 기록만 넘깁니다.
- **실데이터(2026-12-29 · 12/29 마감)**: 오늘 33,391 L = **167.0 드럼**, 평소 일평균(오늘 제외 직전 13일) 37,476.6 L = **187.4 드럼** 대비 **−10.9%** → `🎉 오늘 대박!`·`💪 기세 좋은 날` 해당 없음. 12월 이전 최고 51,077 L(12/18) 대비 −34.6%, 역대 최고 51,077 L, 어제 33,792 L 대비 −2.0 드럼, 지난주 화요일 36,328 L 대비 −14.7 드럼, 12월 누적 ○○○ L(11월 ○○○.2 L의 55.7%) → **달성 0건 · 현황 `#awardCard` 숨김**.
- **변경 파일**: `index.html`(v0.1.95 · `styles.css?v=79` · `app.js?v=108`) · `app.js`(`salesAwardsEvaluate` 최종 기준 · `awardUsualDaily` 신규 · `APP_VERSION='v0.1.95'` · 상단 버전 이력 주석) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.95'` · APP_SHELL `?v=79` · `?v=108`) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `styles.css`(규칙 무변경 · `?v=79` 캐시버스터만) · `data/live.json` · Worker · `scheduled-actions/` 무수정.
- **검증**: 신규 `work/kimsojang-pwa-v0195-tests/test_award_final_criteria.py` **150/150 PASS** — 이달 최고 초반 유예(1~7일)·+5% 쿨다운 경계, 평소 일평균 표본 6일 이하 생략·최대 30일·+10%/+19.9%/+20% 경계, `🎉 오늘 대박!`과 `💪 기세 좋은 날` 중복 없음, 기존 어워드·확인 버튼·토글 회귀, QuickJS 동작. 갱신 v0193(253)·v0194(102) + 기존 스위트(v0181·183~189·192) 전체 PASS — **합계 1,272건 PASS (0 FAIL)**.
- **스크린샷(390×844 실배포)**: `downloads/kimsojang_v0195_status_real.png`(실데이터 12/29 167.0 드럼 · 어워드 0건 → 카드 숨김) · `downloads/kimsojang_v0195_daily_big20_overlay.png`(실배포 앱에 +23.5% 시나리오 데이터로 `🎉 오늘 대박! — 평소 170.0드럼 대비 +23.5%` 자동 발동·폭죽 팝업) · `downloads/kimsojang_v0195_daily_good10_chip.png`(+12.4% 시나리오 → `💪 기세 좋은 날 — 평소 170.0드럼 대비 +12.4%` 배지 칩만, 폭죽 없음)

### v0.1.94 업데이트 (2026-12-29) — 🎉 축하 팝업 확인 버튼 고정 · 전월 판매량 50% 돌파 어워드 제거

- **사용자 지시**: "폭죽 터지는 거 좋은데 그냥 사라지니까 어리둥절 하고 사라진 거 같애 **확인을 눌러야지 사라지는 걸로** 바꿨으면 좋겠어".
- **축하 오버레이 `#awardCelebrate` 닫힘 방식 고정**
  - 3.8초 자동 종료(`AWARD_CELEBRATE_MS` · `setTimeout(→ awardClose)`)를 **완전히 제거**했습니다. 오버레이 빈 공간(배경)을 스쳐도 닫히지 않도록 **배경 탭 닫기도 제거** — 닫힘은 **`확인` 버튼(`#awardCloseBtn`) 클릭**과 **`Esc` 키**로만 가능합니다.
  - Canvas 컨페티 파티클은 각자 수명(약 2.2~3.6초)이 끝나면 자연스럽게 떨어져 사라지고, 파티클과 예약 버스트가 모두 끝나면 `requestAnimationFrame` 루프를 스스로 멈추고 캔버스를 비웁니다(CPU 절약). **김소장 말풍선 카드와 `확인` 버튼은 누를 때까지 그대로 유지**됩니다.
  - 미리보기(`preview:true`)와 실제 자동 발동 모두 동일하게 동작합니다.
- **판매 어워드 규정 정정(사용자 피드백)**
  - 사용자: "전월 판매량 50% 돌파 100% 돌파는 100% 능가하는 건 좋은데 **50%는 시기에 따라 다르잖아**. 50%를 언제 돌파하느냐에 따라 기분이 좋고 안 좋을 수 있는데 그건 아닌 거 같고."
  - **`prev-month-50`(전월 판매량 50% 돌파) 어워드를 완전히 제거**했습니다 — 현황 탭 배지 · 폭죽 자동 발동 대상에서 모두 빠집니다(v0.1.93 규칙 폐기).
  - **`prev-month-100`(전월 판매량 100% 돌파)만 빅 어워드로 유지**합니다. 즉 당월 누적이 전월 `monthlyPnL.volume`의 100% 이상일 때만 **`🏆 지난달 기록 돌파!`** 가 뜨며(보조 텍스트 `N월 누적 XXX,XXX L · N%` 유지), 문구는 v0.1.93의 `N월 판매량 100% 돌파`(🎯)에서 변경되었습니다.
  - 현재 실데이터(12월 누적 ○○○ L = 11월 ○○○.2 L의 55.7%)는 **달성 0건 → 현황 탭 `#awardCard` 깔끔하게 숨김**이 정상입니다. 설정 탭 `🎉 축하 효과 미리보기`는 달성 어워드가 없어도 기본 축하 문구(`🎉 판매 신기록 축하`)로 정상 동작합니다.
- **변경 파일**: `index.html`(오버레이 주석 · v0.1.94 · `?v=78` · `?v=107`) · `app.js`(자동 종료·배경 탭 닫기 제거 · 확인 버튼 리스너 · rAF 자연 종료 · `prev-month-50` 제거 · `APP_VERSION='v0.1.94'`) · `styles.css`(주석 갱신 · `?v=78`) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.94'` · APP_SHELL `?v=78` · `?v=107`) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.
- **스크린샷(390×844 실배포)**: `downloads/kimsojang_v0194_confetti_persist.png`(미리보기 발동 후 5초 경과 — 팝업 유지) · `downloads/kimsojang_v0194_confetti_closed.png`(확인 버튼 클릭 후 닫힘) · `downloads/kimsojang_v0194_award_card_hidden.png`(달성 0건 → 어워드 카드 숨김)

### v0.1.93 업데이트 (2026-12-29) — 🏆 판매 어워드 · 🎉 축하(컨페티) 효과 (돌고래주유소 시범)

> ※ `prev-month-50`(전월 판매량 50% 돌파)과 3.8초 자동 종료·배경 탭 닫기는 **v0.1.94에서 제거**되었습니다. 아래 v0.1.93 설명은 당시 이력입니다.

- **사용자 의도**: "오늘 어제 보다 더 많이 팔았다 하면 푸시알림으로 축하합니다 ... 이번 달 최고 매출 달성 빠빵 하고 뭔가가 터진다 ... 앱에 들어가면 축하해 준다" → "**그래 돌고래 먼저 1번 해 보자**".
- **판정(돌고래 전용 · `station === 'dolgorae'`)**: `data/live.json`의 `dolgorae.dailySalesHistory`(일일 판매량 L, 최신 마감일 기준)와 `dolgorae.monthlyPnL`(전월 `volume`)만으로 계산하고, 비교 자료가 없는 항목은 조용히 생략합니다(가짜·더미 수치 없음).
  - 일상 달성(chip): `🔥 지난주 같은 요일 돌파`(7일 전 같은 요일보다 많을 때) · `📈 어제보다 +N.N 드럼`(전일 기록이 있을 때)
  - 빅 어워드(big · 트로피 배지 + 폭죽 발동): `🏆 이달 최고 신기록`(같은 달 이전 기록 돌파) · `👑 역대 최고 신기록`(보유 기록 내 최고) · `🔥 3일/5일 연속 돌파`(전주 같은 요일 연속 돌파 스트릭) · `🎯 N월 판매량 50%/100% 돌파`(당월 누적이 전월 전체 `volume`의 50%·100% 이상)
  - 실데이터(2026-12-29 기준 · 기록 12/16~12/29): **`🎯 11월 판매량 50% 돌파`** — 12월 누적 ○○○ L(14일 기록)로 11월 판매량 ○○○.2 L의 55.7%. 그 밖의 일상 달성·스트릭은 현재 0건(어제 대비 −2.0드럼, 전주 화요일 대비 −14.7드럼).
- **현황 탭 `#awardCard`**(`.dolgorae-only`): `🏆 판매 어워드` 카드에 최신 마감일(`12/29 (화) 마감`)과 달성 배지. 달성 항목이 없으면 카드 자체를 숨깁니다. `gonjiam.html`에는 마크업이 없어 표시되지 않습니다.
- **축하 오버레이 `#awardCelebrate`**: 외부 CDN/라이브러리 없이 순수 Canvas 컨페티(`#awardCanvas`)가 좌우 아래 모서리에서 "빠빵" 터지고, `icons/header-avatar.png` 김소장 아바타 + `사장님, 대박!` 말풍선에 달성 배지를 보여 줍니다. 3.8초 뒤 자동 종료, 화면(오버레이·`확인` 버튼)을 누르면 즉시 닫힘, `Esc`로도 닫힘. 라이트/다크 모두 대응.
- **중복 방지**: 발동한 award key(예: `2026-12-29:monthly-high` · `2026-12:prev-month-50`)를 `localStorage` `ksj_awards_seen_v1`에 저장해 같은 기록은 딱 1회만 자동 발동합니다. 일일 기록은 날짜+awardId, 당월 누적·스트릭 마일스톤은 그 기록을 이룬 날/월 기준 key를 씁니다.
- **설정 탭 `#awardsSettingCard`**: `🏆 판매 축하 알림·효과` ON/OFF 토글(`#awardsToggle` · `localStorage` `ksj_awards_enabled_v1` · 기본 ON) + `🎉 축하 효과 미리보기` 버튼(`#awardsPreviewBtn` · `preview` 모드 — `ksj_awards_seen_v1`을 건드리지 않아 실제 기록을 오염시키지 않음).
- **변경 파일**: `index.html`(현황 어워드 카드 · 설정 카드 · 오버레이 · v0.1.93 · `?v=77` · `?v=106`) · `app.js`(어워드 판정/렌더/컨페티/토글 · `APP_VERSION='v0.1.93'`) · `styles.css`(`.award-*` v0.1.93 블록) · `sw.js`(`CACHE_NAME='kimsojang-pwa-v0.1.93'` · APP_SHELL `?v=77` · `?v=106`) · `gonjiam.html`(버전·캐시버스터 3줄만) · `README.md`. `data/live.json` · Worker · `scheduled-actions/` 무수정.
- **스크린샷**: `downloads/kimsojang_v0193_dolgorae_awards.png` · `downloads/kimsojang_v0193_dolgorae_confetti.png` · `downloads/kimsojang_v0193_dolgorae_settings.png` · `downloads/kimsojang_v0193_gonjiam_unchanged.png`

### v0.1.92 업데이트 (2026-12-29) — 🧹 돌고래주유소 CCTV 탭·설정 카드 제거 · 하단 4탭 정리

- **사용자 결정**: "CCTV 별로인거 같애 그냥 KT텔레캅 토탈 앱으로 보면 마음대로 조절 할 수 있고 더 좋은 거 같애" → 김소장 AI 앱의 CCTV 기능 철수. "원래 필요 없다 하셨던 업무지시까지 같이 빼서 **4탭(현황 · 주문·입금 · 손익·지출 · 설정)**으로 정리" 승인.
- **index.html (대표님 화면)**: 하단 네비게이션에서 `CCTV` 탭 버튼 삭제 → **4탭 `현황 | 주문·입금 | 손익·지출 | 설정`** 균등 배치(`nav-4`). 본문 `#tab-cctv` 패널 삭제 · 설정 탭 `#cctvSettingsCard`(`📹 CCTV 주소 설정`) 카드 전체 삭제. 숨김 상태의 `#tab-orders`(업무지시) 패널은 `gonjiam.html` 공용 `app.js` 로직 보존용으로 종전처럼 표시하지 않는다.
- **app.js**: `CCTV_API_URL` · `CCTV_URL_STORAGE_KEY`(`ksj_cctv_url_dolgorae`) · `CCTV_URL_DEFAULT` · `CCTV_STREAM_PATH` · `cctv*` 상태/함수/이벤트 리스너 · `initCctv()` · `activateTab` 의 CCTV/설정 탭 자동 조회 훅 · `cctvFitPanel` 높이 보정 호출 모두 제거 → **`/api/cctv/url` fetch 0건**. `tab-orders`·손익·설정 등 나머지 탭 동작 무수정.
- **styles.css**: `.cctv-*` 전용 스타일(`#tab-cctv.active` · `.cctv-panel` · `.cctv-toolbar` · `.cctv-stage` · `.cctv-frame` · `.cctv-settings-card` · `.cctv-current-row` · `.cctv-url-input` 등) 전부 삭제.
- **gonjiam.html**: 기존 5탭(`업무지시` 포함) 100% 유지 — 버전(`v0.1.92`)·캐시버스터(`styles.css?v=76` · `app.js?v=105`)만 변경.
- 캐시 · 버전: `APP_VERSION='v0.1.92'` · `CACHE_NAME='kimsojang-pwa-v0.1.92'` · `styles.css?v=76` · `app.js?v=105` · Worker · `data/live.json` 무수정.
- 검증: `work/kimsojang-pwa-v0192-tests/test_four_tabs_no_cctv.py` PASS + 기존 v0183~v0189 PASS (v0190/v0191 CCTV 전용 테스트는 대상 기능 삭제로 보관·스킵) + 실배포 390×844 스크린샷 `downloads/kimsojang_v0192_dolgorae_4tabs.png` · `downloads/kimsojang_v0192_dolgorae_settings.png`.

### v0.1.91 업데이트 (2026-12-29) — 🔗 CCTV 주소 자동 연동 (Worker v20 `GET /api/cctv/url?station=dolgorae`)

- **자동 주소 연동**: `CCTV` 탭을 누르거나(활성화) `새로고침` 을 누르면, 설정 탭에 들어갈 때, 앱이 시작할 때 Worker v20 `GET https://kimsojang-api.hesse1025.workers.dev/api/cctv/url?station=dolgorae` 를 `fetch(..., { cache: 'no-store' })` 로 비동기 조회해 **항상 최신 주소**를 가져옵니다. PC 재부팅으로 trycloudflare 주소가 바뀌어도 앱에서 손으로 바꿀 필요가 없습니다.
  - **우선순위**: ① 설정 탭에서 **직접 입력 저장한 주소**(`localStorage` `ksj_cctv_url_dolgorae`) → 그 주소 사용 · ② **자동 연동**(기본값): Worker 응답 `streamUrl`(없으면 `url` + `/stream.html?src=` + `stream`) 사용 · ③ Worker 조회 실패·오프라인·`url: null` 이면 기존 **기본값** `https://fares-reliability-venice-acquire.trycloudflare.com` 으로 폴백.
  - CCTV 탭은 지금 주소로 먼저 띄우고, Worker 응답 주소가 다를 때만 iframe 을 다시 띄웁니다(같으면 재로드 없음). 직접 입력 모드에서는 Worker 조회 없이 바로 로드. 탭을 떠나면 이전처럼 `about:blank` 로 비우고 제거, `gonjiam.html` 은 CCTV 미노출 그대로.
- **설정 탭 `📹 CCTV 주소 설정` 카드**: 안내 `PC 재부팅 후에도 최신 주소를 자동으로 가져와요.` · 모드 뱃지 `자동 연동 중` / `직접 입력` · **현재 적용 주소**(`#cctvCurrentUrl`) 표시 · 직접 입력칸(자동 연동 중에는 비워 둠) · `저장` · **`자동 연동`** 버튼(`기본값 복원` 에서 변경 — 직접 입력 저장을 지우고 Worker 최신 주소를 바로 받아 적용).
- 캐시 · 버전: `APP_VERSION='v0.1.91'` · `CACHE_NAME='kimsojang-pwa-v0.1.91'` · `styles.css?v=75` · `app.js?v=104` · Worker · `data/live.json` 무수정.
- 검증: `work/kimsojang-pwa-v0191-tests/test_cctv_autourl.py` PASS + 기존 v0183~v0190 PASS + 실배포 390×844 스크린샷 `downloads/kimsojang_v0191_dolgorae_settings_auto.png` · `downloads/kimsojang_v0191_dolgorae_cctv_tab.png`.

### v0.1.90 업데이트 (2026-12-29) — 📹 돌고래주유소 실시간 CCTV 전용 탭 (대표님 화면 4번째 탭 `업무지시` → `CCTV` 교체)

- **하단 탭 (index.html 대표님 화면)**: `현황 | 주문·입금 | 손익·지출 | CCTV | 설정` — 4번째 `업무지시` 탭을 `CCTV` 전용 탭으로 교체(사용자 확정: "나는 업무지시 탭은 필요 없으니까 빼버리고 거기다가 CCTV 넣을까"). `업무지시` 패널·JS 로직은 `gonjiam.html` 과 공용인 `app.js` 라 그대로 보존하고 하단 탭에서만 뺐다. **`gonjiam.html`(어머님 화면)은 `현황 | 주문·입금 | 손익·지출 | 업무지시 | 설정` 그대로 유지**, `?mode=ops` 4탭(현황·주문·입금·업무지시·설정)도 그대로 — 곤지암은 CCTV 미노출. 현황 탭에는 별도 CCTV 카드/버튼을 두지 않는다.
- **`CCTV` 탭 패널** `#tab-cctv` — 탭을 누를 때(`data-tab="cctv"`)만 `<iframe src="{baseUrl}/stream.html?src=screen" allow="autoplay; fullscreen" allowfullscreen>` 생성 · 다른 탭으로 옮기면 `src` 를 `about:blank` 로 비우고 제거해 스트림 즉시 종료(데이터·배터리 0) · sessionStorage 탭 기억값에 `cctv` 는 저장하지 않아 앱을 다시 열 때 자동 재생되지 않는다.
  - 상단 미니 바: `돌고래 실시간 CCTV` · `새로고침`(iframe 재생성) · `전체화면/새 창`(Safari 전체화면용 `<a target="_blank" rel="noopener">`) / 하단 한 줄 안내: `PC 창을 최소화(_)하지 말고 뒤에 띄워 두세요. (주소 변경: 설정 탭)`
  - 실측(사용자 확인 `IMG_6565`, iPhone Safari 5G): `https://fares-reliability-venice-acquire.trycloudflare.com/stream.html?src=screen` MSE 실시간 9채널(CH 01~CH 09) 정상 재생 확인 — 임시 trycloudflare 터널 주소.
- **설정 탭** `📹 CCTV 주소 설정` 카드 — 기본값 `https://fares-reliability-venice-acquire.trycloudflare.com`, `localStorage` `ksj_cctv_url_dolgorae` 에 저장 · `저장` / `기본값 복원` 버튼 · 입력 주소 끝의 `/` 또는 `/stream.html?...` 는 떼고 base origin 으로 자동 정규화(`http://`·`https://` 만 허용) · 기존 `ksj_theme_mode` · `ksj_pnl_pin` 등 무수정 · Worker API · `data/live.json` 무수정.
- `styles.css?v=74` · `app.js?v=103` · `APP_VERSION='v0.1.90'` · `CACHE_NAME='kimsojang-pwa-v0.1.90'` · 검증: `work/kimsojang-pwa-v0190-tests/test_cctv_viewer.py` PASS + 기존 v0181~v0189 PASS + 실배포 390px 스크린샷 `downloads/kimsojang_v0190_dolgorae_cctv_tab.png` · `downloads/kimsojang_v0190_dolgorae_settings_cctv.png` · `downloads/kimsojang_v0190_gonjiam_tabs_unchanged.png`.

### v0.1.89 업데이트 (2026-12-29) — 🟢 상단 헤더 주유소명 캡슐 뱃지(`.brand-station-pill`) 색상 → A안 · S-OIL 에메랄드 그린

- **지시**: 주민호님 확정(시안 `downloads/pill_color_mockups_390.png`에서 **A. S-OIL 에메랄드 그린** 선택) — `styles.css` `.brand-station-pill` 색상만 변경, 크기·패딩·레이아웃은 v0.1.88 그대로.
  - 라이트(초록 헤더 `#006B3F` 위): 배경 `rgba(6, 78, 59, 0.55)` · 테두리 `1px solid rgba(110, 231, 183, 0.55)` · 글씨 `#ecfdf5` (종전 흰 반투명 `rgba(255,255,255,.16)` / `rgba(255,255,255,.34)` / `#f0fdf4`).
  - 다크(슬레이트 헤더 `#0f172a` 위): 배경 `#0f4c36` · 테두리 `1px solid #2dd494` · 글씨 `#d1fae5` (종전 `rgba(224,242,254,.12)` / `.30` / `#e0f2fe`).
- `styles.css?v=73` · `app.js?v=102` · `APP_VERSION='v0.1.89'` · `CACHE_NAME='kimsojang-pwa-v0.1.89'` · 검증: `work/kimsojang-pwa-v0189-tests/test_pill_color.py` PASS + 기존 v0181~v0188 PASS + 실배포 390px 스크린샷 `downloads/kimsojang_v0189_dolgorae_dark.png` · `downloads/kimsojang_v0189_gonjiam_light.png`.

### v0.1.88 업데이트 (2026-12-28) — ✨ 상단 헤더 주유소명 캡슐 뱃지(`.brand-station-pill`) 한 단계 확대

- **지시**: 주민호님 지시("조금 더 키워 주면 좋을 거 같은 데 각자의 주유소 명의 너무 작은 거 보다는") — `styles.css` `.brand-station-pill` 기본 `font-size: 14px; font-weight: 700; padding: 4px 12px` · 곤지암(`gonjiam.html` — 우측 지점 토글 없음) `14.5px / 4.5px 12px` · `html.font-large` `15.5px / 4.5px 12px` · `≤420px` 모바일 `.brand-station-pill` `13px / 3.5px 10px` · `html.font-large .has-station-switch .brand-station-pill` `13px / 3.5px 10px`, `styles.css?v=72` · `app.js?v=101` · `APP_VERSION='v0.1.88'` · `CACHE_NAME='kimsojang-pwa-v0.1.88'` · 검증: `work/kimsojang-pwa-v0188-tests/test_pill_scale.py` PASS + 기존 v0181~v0187 PASS + 실배포 390/375px 겹침·넘침 0건 · 스크린샷 `downloads/kimsojang_v0188_dolgorae_dark.png` · `downloads/kimsojang_v0188_gonjiam_light.png`.

### v0.1.87 업데이트 (2026-12-28) — ✨ 상단 헤더 `● 온라인` 뱃지 제거 · `김소장 AI` 오른쪽 같은 줄 지점명 캡슐 뱃지(B안) (`돌고래주유소` / `곤지암셀프`)

- **지시**: 주민호님 확정("너무 주유소 이름이 너무 작아서 우측에 온라인이라는 거 없애도 되잖아 온라인 필요 없잖아" + "B안") — `index.html`·`gonjiam.html` 헤더 `.net-pill`(`#netPill`·`#netText` `● 온라인`) 삭제 · `.brand-text` 안 `<h1>김소장 AI</h1>` 바로 오른쪽 `<span class="brand-station-pill" id="brandStoreName">` 캡슐 뱃지(돌고래 `돌고래주유소` / 곤지암 `곤지암셀프`, 헤더 `[돌고래 | 곤지암]` 토글 시 실시간 전환) · `app.js` `updateNet()`·online/offline 리스너 삭제(탱크별 재고 카드 `실시간 연동됨` 배지는 유지) · `styles.css` `.brand-text` flex row · `.brand-station-pill`(12px·700·3px 10px·999px·반투명 배경+얇은 테두리+밝은 글씨, 다크 `#e0f2fe`, ≤420px 11px·2px 8px, 큰 글씨 13px, 375px+큰 글씨+지점 토글 22px·12px) · `.net-pill` 계열 삭제 · `styles.css?v=71` · `app.js?v=100` · `APP_VERSION='v0.1.87'` · `CACHE_NAME='kimsojang-pwa-v0.1.87'` · 검증: `work/kimsojang-pwa-v0187-tests/test_header_pill.py` PASS + 기존 v0181/v0183/v0184/v0185/v0186 PASS + 실배포 390px 스크린샷 `downloads/kimsojang_v0187_dolgorae_dark.png` · `downloads/kimsojang_v0187_gonjiam_light.png`.

### v0.1.86 업데이트 (2026-12-28) — 🏷️ 본문 업장 배너 제거 · 헤더 `김소장 AI` 아래 작은 지점명 부제(`돌고래주유소` / `곤지암셀프`) 표시 (v0.1.86)

- **지시**: 주민호님 지시 "배너 아예 없애고 위에 김 소장 AI 밑에 쪼꼬맣게 돌고래 주유소 라고 쓸래 차라리 곤지암은 곤지암 셀프 라고 쓰고" — `index.html`·`gonjiam.html`의 `<div class="store-banner" id="storeBanner">` 삭제 · 헤더 `<h1>김소장 AI</h1>` 바로 아래 `<p class="brand-sub" id="brandStoreName">` 추가(`app.js` `stationSubtitle()` — 곤지암 `곤지암셀프`, 돌고래 `돌고래주유소`, 새 업장은 업장명) · `styles.css` `.store-banner`/`.store-badge`/`.store-name` 삭제 · `styles.css?v=70` · `app.js?v=99` · `APP_VERSION='v0.1.86'` · `CACHE_NAME='kimsojang-pwa-v0.1.86'` · 검증: `work/kimsojang-pwa-v0186-tests/test_header_subtitle.py` PASS + 기존 v0181/v0183/v0184/v0185 PASS + 실배포 모바일 폭 스크린샷 `downloads/kimsojang_v0186_dolgorae_dark.png` · `downloads/kimsojang_v0186_gonjiam_light.png`.

### v0.1.85 업데이트 (2026-12-28) — 🧹 상단 업장 배너 정리 — `현재 업장`·`실측 데이터` 배지·`업장 전환 ›` 제거 (v0.1.85)

- **지시**: 주민호님 지시(IMG_6556 빨간 동그라미 2곳 — `현재 업장 실측 데이터` · `업장 전환 ›`) "현재 업장 실측 데이터 우측에 전환 버튼도 빼버려 위에 오른쪽 상단에 버튼으로 있잖아 어차피 업장 전환 하는 거" — 상단 헤더 `[돌고래 | 곤지암]` 토글이 이미 업장 전환을 담당하므로 배너 안 중복 문구·버튼을 제거.
- **`index.html` · `gonjiam.html`**: 업장 배너를 `<button class="store-banner" …>` → 정적 `<div class="store-banner" id="storeBanner">`로 바꾸고 `⛽ + 업장명(#storeName)` 한 줄만 남김. `.store-eyebrow`(`현재 업장`), `#storeTag`(`실측 데이터` 배지), `.store-switch`(`업장 전환 ›`) 삭제. 상단 헤더 `#stationSwitch`(`[돌고래 | 곤지암]`)는 무수정. `styles.css?v=69` · `app.js?v=98` · `appVersion` v0.1.85.
- **`app.js`**: `renderStoreBanner()` 는 `storeName`(및 `brandStoreName`)만 반영 — `#storeTag`·`#storeMeta` 갱신 코드 삭제 · 배너 클릭 리스너(`#storeSheet` 열기) 삭제 — `applyGonjiamUi()` 의 `.store-switch` 숨김 코드 삭제. `setActiveStation` · `switchStore` · 상단 스위처 클릭 핸들러는 그대로.
- **`styles.css`**: `.store-banner` 를 `justify-content: center` 한 줄 정적 배너로 정리(커서·`:active` 눌림 효과 제거) — `.store-info` · `.store-eyebrow` · `.store-switch` · `.store-meta` 및 `body.gonjiam-mode` 전용 숨김 규칙 삭제. `.store-tag` 은 업장 목록(`#storeList`)에서 계속 사용.
- **버전**: `APP_VERSION = 'v0.1.85'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.85'`, `styles.css?v=69` · `app.js?v=98` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker 무수정.
- **검증**: `work/kimsojang-pwa-v0185-tests/test_banner_clean.py` PASS · `v0184` · `v0183` · `v0181` 테스트 PASS · 실배포 `index.html`(돌고래) · `gonjiam.html`(곤지암 · `?mode=ops`) 다크/라이트 화면에서 `현재 업장` · `실측 데이터` · `업장 전환` 0건, `⛽ + 업장명` 한 줄 가운데 정렬 확인(스크린샷 `downloads/kimsojang_v0185_header_clean.png`).

### v0.1.84 업데이트 (2026-12-28) — 🧹 설정 탭 `테스트 데이터 초기화` 버튼 제거 (v0.1.84)

- **지시**: 주민호님 지시("초기화 버튼 없애는 게 나을 거 같은 데 초기화 시킬 일이 없잖아") — 설정 탭 `화면 · 앱 정보` 카드의 `#resetDataBtn`(`테스트 데이터 초기화` / 곤지암 `이 기기 데이터 초기화`) 버튼 삭제 · `app.js?v=97`. `index.html` · `gonjiam.html` · `app.js`(클릭 리스너 · `applyGonjiamUi` 텍스트 덮어쓰기 · 잠금 화면 초기화 안내문) · `manual.html` FAQ 2곳 정리, `APP_VERSION='v0.1.84'`, `CACHE_NAME='kimsojang-pwa-v0.1.84'`, `styles.css?v=68` 유지. 손익 비밀번호 · Face ID · 푸시 · 화면 테마 · 글자 크기 · 튜토리얼은 무변경. 검증: `work/kimsojang-pwa-v0184-tests/test_reset_removed.py` PASS · 실배포 설정 탭 3개 주소에서 `#resetDataBtn` 0건(스크린샷 `downloads/kimsojang_v0184_settings_clean.png`).

### v0.1.83 업데이트 (2026-12-28) — 🌙 설정 탭 화면 테마 `[라이트 | 밤낮 자동 | 다크]` + 딥 슬레이트 다크 모드

- **지시**: 설정 탭에 `화면 테마` 3단 세그먼트 버튼 추가 — 기기별로 라이트 고정 · 밤낮 자동(한국 시각 06:00~18:00 라이트, 18:00~06:00 다크) · 다크 고정을 고른다.
- **`index.html` · `gonjiam.html`**: 설정 탭 `화면 · 앱 정보` 카드의 기존 `<select id="themeSelect">` 를 **`#themeSeg` 3버튼**(`data-theme-mode="light|auto|dark"` · `라이트 / 밤낮 자동 / 다크` · `aria-pressed`)으로 교체. `<head>` 맨 위에 **FOUC 방지 인라인 스크립트**를 넣어 첫 페인트 전에 `html[data-theme]` 와 `meta[name=theme-color]` 를 즉시 적용한다.
- **`app.js` (v0.1.83)**:
  - `ksjThemeModeNormalize()` · `ksjSeoulHour()`(UTC+9 고정) · `ksjResolveTheme()` · `ksjThemeModeRead/Write()` · `applyTheme()` · `initTheme()` 신설.
  - 저장 키는 기기별 `localStorage['ksj_theme_mode']` (**기본값 `'light'`** — 어머님·가족의 기존 라이트 화면 그대로). v0.1.42~82 저장본에서 다크를 골라 둔 기기(`state.theme === 'dark'`)만 `ksj_theme_mode` 가 없을 때 다크를 이어 받는다.
  - `'auto'` 는 한국 시각 `06:00 <= 시 < 18:00` 이면 라이트, `18:00~06:00` 이면 다크. 앱을 열 때 · 화면 복귀 시 · **1분마다(`setInterval` 60초)** 재점검해 06:00/18:00 경계에서 실시간 전환한다.
  - 버튼을 누르면 즉시 저장·적용하고 `다크 화면으로 바꿨어요` · `밤낮 자동으로 바꿨어요` · `라이트 화면으로 바꿨어요` 토스트를 띄운다.
- **`styles.css` (`styles.css?v=67` → `styles.css?v=68`)**:

  - **라이트 `:root` 스타일은 100% 무변경**. `:root[data-theme="dark"]` 변수만 딥 슬레이트 팔레트로 정리 — 배경 `#0f172a` · 카드 `#1e293b` · 보조면 `#273449` · 글씨 `#f1f5f9` · 보조글씨 `#94a3b8` · 선 `rgba(148,163,184,.18)` · 브랜드 강조 `#34d399`.
  - 다크 보정: 헤더 `#0f172a`, 하단탭·시트·입력창·표·배너·초록/빨강 배지, 버튼(`btn-primary` · `orders-send` · `price-advice-open` · `gt-kakao-btn` · `sales-filter active`) 어두운 초록 `#15803d`, 토스트, 카톡/삼성 인터넷 노란 안내박스, `intraday-chip.is-reset`, `.seg` 활성 버튼.
  - `@media (prefers-color-scheme: dark)` 규칙은 없다(OS 다크 설정을 따라가지 않음) — 모든 다크는 `html[data-theme="dark"]` 기준으로 통일.
  - 설정 탭 테마 세그먼트 스타일 `.theme-setting` · `.seg-3` · `.theme-seg` 추가.
- **버전**: `APP_VERSION = 'v0.1.83'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.83'`, `app.js?v=96`, `styles.css?v=68` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker 무수정.
- **검증**: `work/kimsojang-pwa-v0183-tests/test_theme.py` 78/78 PASS(테마 로직 · auto 경계 05:59/06:00/17:59/18:00 · `<head>` 인라인 스크립트 · 버전 참조) · `work/kimsojang-pwa-v0181-tests/test_auto_receive.py` 47/47 PASS · 실배포본 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` 설정 탭에서 `라이트`/`밤낮 자동`/`다크` 클릭 전환 확인(스크린샷 `downloads/kimsojang_v0183_dark_preview.png`).

### v0.1.82 업데이트 (2026-12-28) — ✏️ 입고확인 문구 단순화 (`탱크 입고 확인 (실출하 확인 전)`)

- **지시**: 자동 입고확인 행의 `탱크 약 +27,674 L 반영 (실출하 확인 전)` 문구가 주문 제목의 주문량(`28,000L`)과 부딪혀 "왜 덜 들어왔지?" 헷갈린다는 피드백 → 숫자 없이 직관적인 문구로 단순화.
- **`app.js` (v0.1.82)**: `autoReceiveDesc()` 반환 문구를 **`탱크 입고 확인 (실출하 확인 전)`** 으로 변경(함수 시그니처·호출부 유지). 배지 `입고확인`(초록 `tag-ok`) · `autoReceiveMatch()` 매칭 로직 · Worker v18 `autoDeliveries` · `data/live.json` 무수정.
- **무수정**: `styles.css`(`styles.css?v=67`), `data/live.json`, `manifest.json`, Worker.
- **버전**: `APP_VERSION = 'v0.1.82'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.82'`, `app.js?v=95` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).
- **검증**: 단위 테스트(`work/kimsojang-pwa-v0181-tests/test_auto_receive.py`) 기대 문구 갱신 후 전체 PASS · 실배포본 곤지암 `주문·입금` 탭에서 `입고확인` 행 설명이 `탱크 입고 확인 (실출하 확인 전)` 으로 표시(스크린샷 `downloads/kimsojang_v0182_auto_receive.png`).

### v0.1.81 업데이트 (2026-12-28) — ⚡ 10분 자동 입고확인 배지 (`hilevel:latest.autoDeliveries` · Worker v18)

- **배경**: 하이레벨 탱크는 Worker 가 10분마다 자동 조회(`syncHilevel`)하는데도 `주문·입금` 탭 **최근 주문 · 입고 대조** 카드의 `배차대기`/`출하대기` 배지는 07:00·10:00·13:00·14:00 AI 회차 때까지 바뀌지 않았다. 입고 직후(10분 이내, AI 사용량 0)에 자동으로 `입고확인` 으로 보여 준다.
- **Worker v18**: `syncHilevel` 이 직전 정상값(`lastNormal`) 대비 **+5,000 L 이상 급증**한 탱크를 유종별로 묶어 `hilevel:latest.autoDeliveries` 에 `{ station, fuel, date, detectedAt, deltaLiters, tanks:[{id, deltaLiters, before, after}] }` 로 기록(최신순 · 최근 7일 · 최대 80건). 별도 KV 키·추가 `kvPut` 없음 = 평상시 KV 쓰기 0건 증가. 10분 사이 -5,000 L 이상 급락(센서 글리치, 예: 곤지암 T5 337·373 L)은 기준선을 유지해 복구분을 입고로 잘못 세지 않는다. 0 L/통신끊김 · 수분감지 센서(T4·T2) 글리치 후 복구도 미감지.
- **`app.js` (v0.1.81)**:
  - `normalizeAutoDeliveries()` · `autoOrderFuels()` · `autoOrderMonthDay()` · `autoReceiveMatch()` · `autoReceiveDesc()` · `applyHilevelAutoDeliveries()` 신설. `applyHilevelLatest()` 가 `GET /api/hilevel/latest` 의 `autoDeliveries` 를 지점별 `store.autoDeliveries` 에 반영(재고 `syncedAt` 비교와 무관).
  - `renderRecentOrders()`: 상태가 **`배차대기`/`출하대기`** 이고 **같은 날짜(M/D)·같은 유종**의 `autoDeliveries` 기록이 있으면 배지를 **`입고확인`**(초록 `tag-ok`)으로, 설명 줄을 **`탱크 약 +27,700 L 반영 (실출하 확인 전)`** 으로 바꿔 표시한다. 같은 날짜·유종에 부분 충전 기록이 여러 건이면 합산.
  - `data/live.json` 이 그 주문을 **`입고완료` + 정확한 실출하량**으로 갱신하면 자동 전환 대상에서 빠져 기존 표시(`입고완료 · 실출하량 28,196L`)가 그대로 우선한다.
  - `defaultDolgorae`·`defaultGonjiam`·`loadState` 에 `autoDeliveries: []` 기본값 추가.
- **무수정**: `styles.css`(`tag-ok` 기존 스타일 그대로, `styles.css?v=67`), `data/live.json`, `manifest.json`.
- **버전**: `APP_VERSION = 'v0.1.81'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.81'`, `app.js?v=94` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).
- **검증**: 실배포본 주문·입금 탭 — 곤지암 `12/29(화) 07:00 입고 · 경유 28,000L` 배차대기 주문이 자동 감지 기록 매칭 시 `입고확인` + `탱크 약 +27,674 L 반영 (실출하 확인 전)` 로 표시(스크린샷 `downloads/kimsojang_v0181_auto_receive.png`) · 이미 `입고완료` 인 주문은 실출하량 표시 유지.

### v0.1.80 업데이트 (2026-12-28) — 🧹 설정 탭 → 푸시 알림 카드에서 `테스트 알림 보내기` 버튼 제거 (`켜기 / 끄기`만 유지)

- **지시**: 일반 사용자에게 불필요한 `테스트 알림 보내기` 버튼을 설정 → `푸시 알림` 영역에서 제거하고 `알림 켜기 / 알림 끄기` 토글과 상태 표시만 남긴다.
- **`index.html` · `gonjiam.html`**: `.push-actions` 안의 `<button id="pushTestBtn">테스트 알림 보내기</button>` 삭제 — `#pushEnableBtn`(알림 켜기/끄기) · 상태 문구 `#pushStatus` · 배지 `#pushTag` · `#pushHint` · 삼성 인터넷 안내 `#pushSamsungNote` 는 그대로. 큰 글씨 모드·돌고래·곤지암 공통.
- **`app.js`**: `updatePushUI()` 에서 `pushTestBtn` 참조(필수 요소 검사 · `disabled` 초기화 · 구독 상태별 활성화) 제거, `onPushTestClick()` 핸들러와 `#pushTestBtn` 클릭 리스너 삭제, 구독 성공 toast `알림을 켰어요! 테스트 알림을 눌러 확인해 보세요` → `알림을 켰어요!`. `initPush()` · `onPushEnableClick()` · `registerSubscription()` · `POST /api/push/subscribe` · `POST /api/push/unsubscribe` 로직은 무수정.
- **`manual.html`**: `푸시 알림 켜기` 안내와 `푸시 알림이 안 와요` FAQ 에서 `테스트 알림 보내기` 문구 삭제.
- **`styles.css`**: 주석만 정리(기능 변경 없음, `styles.css?v=67` 유지).
- **무수정**: Worker `/api/admin/push` · `/api/push/test` 엔드포인트, `data/live.json`, `manifest.json`, `gonjiam-manifest.json`.
- **버전**: `APP_VERSION = 'v0.1.80'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.80'`, `app.js?v=93` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).
- **검증**: 실배포본 `https://hesse1025-dotcom.github.io/kimsojang-pwa/` 돌고래 `설정` 탭 푸시 알림 영역 스크린샷 `downloads/kimsojang_v0180_settings_push_clean.png` — `테스트 알림 보내기` 버튼 없음 · `알림 켜기` 버튼과 상태 표시 정상 표시.

### v0.1.79 업데이트 (2026-12-28) — ⛽ 현황 카드 `금일 판매량` 목표 · `일일 판매량 추이` 비교 기준을 `전주 같은 요일` → `4주 같은 요일 평균` 자동 전환으로 통일

- **지시**: 2026-12-28 사용자 확정 “그런 게 맞는 거 같애” — 현황 탭 두 카드에 남아 있던 `7일 평균` 기준을 v0.1.77과 같은 요일 기준으로 통일.
- **`app.js` `intradayCloseDateKey()` · `intradaySameWeekdayTarget()` · `renderIntradaySales()` (v0.1.79)**:
  - 진행 중인 영업일의 마감 예정일(`baseAt` + 1일 · 돌고래 14시 · 곤지암 13시 마감) 요일과 같은 과거 마감 일자를 최신순 최대 4개 수집 — `salesPrevSameWeekday()` · `salesWeekdayCompare()` 재사용.
  - **0개** → 기존 `intradayAvgInfo()` `7일 일평균` 폴백 · **1~3개** → `목표 170.0 드럼` + 작은 보조 라벨 `전주 월 기준` · **4개 이상** → 최근 4개 평균 `4주 월 평균 기준`. `%`·진행률 바·aria-label 도 같은 목표 기준.
  - 현재 돌고래: 오늘 `12/28 월` → `12/21 월` `33,990 L = 170.0 드럼` → `목표 170.0 드럼` / `전주 월 기준`. 곤지암: 마감 기록 2일(12/26 토 · 12/27 일)뿐이라 같은 요일(월) 0개 → 기존 `51주차 일평균 64.7 드럼` 폴백.
- **`app.js` `renderSales()` (v0.1.79)**: 히어로 오른쪽 박스 `7일 평균 대비` → `salesWeekdayCompare()` 기준으로 변경.
  - **0개** → `비교 기준 없음` / `—` · **1~3개** → `전주 일 대비` / `−31.7 드럼` · `−17.9%` (그 날짜 `12/27` 의 요일 자동) · **4개 이상** → `4주 일 평균` / `±X.X 드럼` · `±X.X%`. 툴팁에 비교 대상(`전주 같은 요일 12/20 (일) 176.7 드럼 대비`) 표시.
- **`index.html` · `gonjiam.html`**: `#salesHeroDeltaLabel` id 추가 · `#intradayAvgSub` 작은 보조 라벨 추가 · `styles.css?v=67` · `app.js?v=92`.
- **`styles.css`**: `.intraday-avg-sub`(9.5px · `var(--faint)`).
- **버전**: `APP_VERSION = 'v0.1.79'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.79'`, `app.js?v=92` · `styles.css?v=67` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker 무수정.

### v0.1.78 업데이트 (2026-12-28) — 📊 주간 수급보고 완료 팝업·이력 모달에 `판매량 분석 요약` 3줄 박스 추가

- **지시**: 주간 유류 수급보고 완료 팝업·이력 모달 아래에 `insights` 배열 전용 **`📊 판매량 분석 요약`** 박스를 추가하고, 오늘 `52주차`(`oilreport-w52-20261228`) 보고에 실제 분석 요약 3줄을 반영.
- **`index.html` · `gonjiam.html`**: `#rnKpis` 아래 · `#rnSubmitted` 위에 `<div id="rnInsights" class="rn-insights" hidden></div>` 추가.
- **`app.js` `openReportNoticeModal()` (v0.1.78)**:
  - `n.insights`가 문자열 배열이고 빈 줄을 뺀 항목이 1개 이상일 때만 표시 — 없거나 빈 배열이면 `hidden` + `innerHTML` 비움 · 최대 4줄.
  - 헤더 `📊 판매량 분석 요약` + 불릿 리스트. 전용 보기(`?mode=s`) 금지 단어는 `reportSimpleTxt`로 거르고, 유종 이름은 `shortFuelLabel`로 2글자(`경유 · 무연 · 고급 · 등유`) 통일.
  - v0.1.75 원칙 유지: `※ … 요약으로 정리했어요.` note 계속 숨김 · 사업자번호 괄호 제거 · `제출 2026-12-28 11:02 KST` 유지. 히어로·유종별 표·기초/총 입하/기말 3칸·이력 모달 그대로.
- **`styles.css`**: 라이트 모드 차분한 연한 카드 `.rn-insights`(연한 그린 톤 `#F2F8F5` · 1px 테두리 · 13px 라운드) · `.rn-insights-head`(브랜드 그린 작은 헤더) · `.rn-insights-list`(불릿 리스트, 진한 글씨 `var(--text)` · `word-break: keep-all`). 큰 글씨 모드 오버라이드 포함.
- **`data/live.json` 무수정**. **Worker v15**: `normalizeReportNotice()`에 `insights` 배열(최대 6개×220자) 저장 추가 — `POST /api/admin/set-report-notice`로 52주차 `reportNotice`·`reportHistory[0]`에 3줄 반영(기존 필드 전체 유지, `pendingOrder`·`unpaidAlert` 무변경).
- **버전**: `APP_VERSION = 'v0.1.78'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.78'`, `app.js?v=91` · `styles.css?v=66` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.77 업데이트 (2026-12-28) — 📊 일일 판매량 전체 내역 `7일 평균 대비` → `전주 같은 요일` · 4주 쌓이면 `4주 요일 평균` 자동 전환

- **지시**: 2026-12-28 사용자(IMG_6460 캡처) “7일 평균 대비는 그닥 도움이 안 되는 거 같애… 주말에 많이 팔리고 월요일엔 적게 팔리고… 지난주에 같은 날 대비 +-가 오히려 의미 있는 수치… 나중에 4주 쌓이면 앞으로 4주치 평균으로만”.
- **`app.js` `renderSalesAll()` · `salesPrevSameWeekday()` · `salesWeekdayCompare()` · `salesAllRowHtml()` (v0.1.77)**:
  - 해당 날짜 `D`보다 **이전 날짜 중 요일(`getDay()`)이 같은 기록**을 최신순 최대 4개 수집(전체 · 경유/무연/고급/등유 유종 필터 모두 같은 방식).
  - **0개** → `—` · **1~3개** → `전주 같은 요일`(가장 최근 1개와 비교) · **4개 이상** → `최근 4주 같은 요일 평균`(`avg4 = 최근 4개 평균`)과 비교.
  - 표시 형식은 기존 그대로 `+N.N 드럼 / +X.X%`(빨강) · `−N.N 드럼 / −X.X%`(파랑). 행마다 작은 서브 라벨 `전주 대비` / `4주 평균` + 툴팁(`전주 같은 요일 12/20 (일) 176.7 드럼 대비` / `최근 4주 일요일 평균 … 드럼 대비`).
  - 예: `12/27(일)` 145.0 드럼 vs `12/20(일)` 176.7 드럼 → `−31.7 드럼 / −17.9%`, `12/26(토)` 164.8 vs `12/19(토)` 203.2 → `−38.4 드럼 / −18.9%`, 비교 대상 없는 12/20 이전은 `—`.
- **컬럼 헤더 자동 전환**: `index.html` · `gonjiam.html` 모달 헤더 `#salesAllHeadDelta` — 표시 행 중 하나라도 4주 평균을 쓰면 `4주 요일 평균`, 아니면 `전주 같은 요일`(현재 12일치 돌고래는 `전주 같은 요일`).
- **`styles.css`**: `.sales-row-delta-src` 작은 회색 서브 라벨 스타일 추가.
- **버전**: `APP_VERSION = 'v0.1.77'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.77'`, `app.js?v=90` · `styles.css?v=65` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker · 현황 카드 히어로(`7일 평균 대비`) 무수정.

### v0.1.76 업데이트 (2026-12-28) — 🎩 사용자 호칭 `사장님` 통일 (김소장 AI — 모든 사용자 예외 없이 `사장님`)

- **지시**: 2026-12-28 사용자 “호칭은 다 사장님으로 바꿔 … 어머님 것도 사장님으로 내 동생도 사장님으로 … 김소장에서 쓰는 유저는 사장이라고 전체를 하는 거야 무조건”. 김소장 페르소나: 30대 후반 젊은 소장(38세 김성호 소장 · 현장 12년 차 실무형 에이스).
- **`app.js` `chatSenderLabel()` 신설 · `ordersRender()`**: 업무지시 탭 카드의 발신자 표시를 모든 화면 모드에서 **`사장님`**으로 통일(`m.sender`가 있으면 `chatSenderLabel()` = `사장님`). 서버로 보내고 Worker가 저장하는 발신자 식별자(`chatSender()` 반환값 `대표님` · `안소현님` · `어머님(곤지암)` · `아버님(곤지암)` · `주시현님(곤지암)`)은 Worker `CHAT_SENDERS` 허용 목록·관리 구분용이므로 그대로 유지(실제 로직·모드 키 `owner`/`ops`/`s` 무수정).
- **`manual.html`**: `(어머니께 받으신 링크를 누르면 바로 열려요.)` → `(받으신 링크를 누르면 바로 열려요.)`, `실제 입금은 어머니께서 직접 하세요.` → `실제 입금은 사장님이 직접 하세요.`
- **그대로 유지**: `index.html`·`gonjiam.html`의 `실제 주문·입금은 사장님 승인 후 진행돼요.`, `대표자 성함` 입력칸(사업자 등록 용어), `큰 글씨 (어르신용)` 글자 크기 라벨, 코드 주석·권한 설명의 역할 표기(어머님·아버님·동생분·대표님), `data/live.json` · Worker 무수정.
- **버전**: `APP_VERSION = 'v0.1.76'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.76'`, `app.js?v=89` · `styles.css?v=64` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.75 업데이트 (2026-12-28) — 📊 주간 수급보고 팝업 헤더 중복 문구 정리 · 요약 사업자번호 괄호 제거 · note 삭제

- **지시**: 2026-12-28 사용자(IMG_6459 캡처) — 팝업 상단에 같은 말이 3줄 중복(배지 `📊 주간 유류 수급보고 완료` · 제목 `52주차 유류 수급보고 완료` · 부제 `52주차 · 2026-12-21 ~ 12-27`). 추가 지시 — 요약 박스 `(사업자번호 610-85-02516 통일)` 제거, 하단 `※ 52주차 실제 보고 내용 · 날짜별 입고 내역은 요약으로 정리했어요.` 삭제(`제출 2026-12-28 11:02 KST` 줄은 유지).
- **`index.html` · `gonjiam.html`**: 모달 배지 `📊 주간 유류 수급보고 완료` → `📊 <span id="rnBadge">돌고래</span>`(지점명), `<p class="rn-note" id="rnNote" hidden></p>` 삭제, `app.js?v=88`.
- **`app.js` `openReportNoticeModal()` (v0.1.75)**:
  - 배지 `#rnBadge` = 현재 지점명(`돌고래` / `곤지암`).
  - 제목 = `{week}주차 유류 수급보고 완료`(예: `52주차 유류 수급보고 완료`) — `reportModalTitle()`.
  - 부제 `#rnPeriod` = `{period}`만(예: `2026-12-21 ~ 12-27`) — 앞의 `52주차 · ` 중복 제거(`reportModalPeriod()`).
  - 요약 `#rnSummary` = `reportCleanSummary()`로 `(사업자번호 610-85-02516 통일)` 같은 사업자번호 괄호·문구 제거 → `oilreport.or.kr 제출·상세 검증 완료`. Worker 기존 데이터는 그대로 두고 렌더링 단계에서 정리.
  - `note`(`※ ...`) 라인은 표시하지 않음 · `submittedAt`(`제출 2026-12-28 11:02 KST`)은 그대로 유지. 히어로·유종별 표·기초/총 입하/기말 3칸·`확인 (닫기)` 버튼·이력 모달 그대로.
- **버전**: `APP_VERSION = 'v0.1.75'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.75'`, `app.js?v=88` · `styles.css?v=64` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker 무수정.

### v0.1.74 업데이트 (2026-12-28) — 💰 보류주문 0건이면 빨간 `입금 필요` 경고 대신 차분한 초록 톤 `입금할 금액 없음`

- **지시**: 2026-12-28 사용자 “그리고 주문 안했으면 입금 필요는 마침 입금 해야 되는 것처럼 보이니까 빨간색을 지워 버리는 게 나을 거 같은 데 … 입금 필요한 게 없다는 거를 알려줘야지 오히려 주문 안했으면”.
- **원인**: 상단 미입금 배너가 `필요 입금액(채권잔액 + max(0, 출하대기 − 여신한도)) > 0` 이면 무조건 빨간 `⚠️ 입금 필요: XX,XXX,XXX원 · 18:00 전` 을 띄워, 12/29 경유 주문을 취소해 보류주문이 0건인 12/28 10:55 상태에서도 채권잔액 ○○○원 때문에 빨간 경고가 남아 있었다.
- **`app.js` `renderServerBanners()` (v0.1.74)**: 돌고래·곤지암 공통으로 `store.recentOrders`(live.json `orders`)에서 상태가 `보류`·`입금대기`인 **실제 보류주문만 집계**(`취소됨`·`입고완료`·`출하완료` 제외, `heldOrderList()`). 돌고래는 Worker `pendingOrder.status === 'held'`·`unpaidAlert`(활성)도 보류/미입금 신호로 본다(곤지암에는 섞지 않음).
  - **보류주문 1건 이상 또는 unpaidAlert 활성** → 기존 그대로 빨간 배너 `⚠️ 입금 필요: {amount}원 · {due} 전` (금액 = 계산기 값·서버 알림·보류주문 desc 의 `입금 …원` 중 큰 값, `heldOrderAmount()`).
  - **보류주문 0건** → `.alert-banner.is-calm`(초록 톤 `--good-bg`/`--good`, 빨간 배경·⚠️ 제거) · 메인 `✓ 입금할 금액 없음` + 작은 부제 `보류주문 0건 · 기존 채권잔액 {arBalance}원`.
  - `pendingOrderBanner`(오늘 주문 확인 대기)·주문 확인 팝업은 돌고래 전용 유지. 손익 비밀번호·`?mode=s` / `?mode=ops` 권한 숨김 규칙은 그대로.
- **`styles.css`**: `.alert-banner.is-calm` · `.banner-sub` 스타일 추가.
- **버전**: `APP_VERSION = 'v0.1.74'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.74'`, `app.js?v=87` · `styles.css?v=64` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `data/live.json` · Worker 무수정.

### v0.1.73 업데이트 (2026-12-28) — ✒️ 카드 제목 `⛽ 금일 현재까지 판매량` → `⛽ 금일 판매량`

- **지시**: 2026-12-28 사용자 “금일 현재까지 판매량 워딩을 그냥 금일 판매량으로 쓰면 될 거 같애 현재까지는 빼버려”.
- **`index.html` 117행 · `gonjiam.html` 112행**: `<h2 class="card-title">⛽ 금일 현재까지 판매량</h2>` → `<h2 class="card-title">⛽ 금일 판매량</h2>` (돌고래·곤지암 공통, 카드 안내 문구·수치는 그대로).
- **버전**: `APP_VERSION = 'v0.1.73'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.73'`, `app.js?v=86` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `styles.css` · `data/live.json` · Worker 무수정.

### v0.1.72 업데이트 (2026-12-28) — 🔔 푸시 알림 클릭 시 가격 제안 팝업 열림 (iOS Safari PWA)

- **증상**: 유가 모니터링 09:12 푸시(`./?action=price-advice` · `./gonjiam.html?action=price-advice`)를 눌러도 `💡 오늘의 가격 제안` 팝업 없이 앱만 열렸다. 원인은 `sw.js` `notificationclick` 이 열린 창에 `client.focus()` 후 `focused.navigate(targetUrl)` 만 호출한 것 — iOS 홈 화면 PWA(Safari)는 `WindowClient.navigate()` 가 지원되지 않거나 조용히 실패한다.
- **`sw.js` `notificationclick`**: 같은 페이지가 열려 있으면 그 창에 **`client.postMessage({ type: 'kimsojang-open-url', url: targetUrl })` 를 먼저 보내고** `client.focus()`. `navigate(targetUrl)` 는 페이지 자체가 다를 때(`index.html` ↔ `gonjiam.html`)만 시도한다. 여러 창이 있으면 같은 페이지 창을 우선, 열린 창이 없으면 기존대로 `openWindow(targetUrl)`.
- **`app.js`**: `navigator.serviceWorker` `message` 리스너에 `kimsojang-open-url` 분기 추가(`handleServiceWorkerOpenUrl`) — `action=price-advice` → `priceAdviceDeepLinkPending = true` 후 `syncPriceAdviceModal()` (오늘 이미 본 `ksj_price_advice_seen_date_*` 무시 · `data/live.json` 로드 전이면 로드 후 열림) · `action=order-confirm` → 곤지암이 아니면 주문 탭 전환 + 대기 주문 있으면 주문 확인 팝업 · `chat=1` → 업무지시 탭 전환. 다른 페이지로 가야 하면 350ms 뒤 `location.assign(url)` 로 직접 이동한다.
- **버전**: `APP_VERSION = 'v0.1.72'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.72'`, `app.js?v=85` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `styles.css` · `data/live.json` · Worker 무수정.

### v0.1.71 업데이트 (2026-12-28) — 🔄 무인 자동 업데이트 (앱을 껐다 켜지 않아도 새 배포 자동 반영)

- **무인 자동 업데이트**: `sw.js` — `install` 시 `skipWaiting()` · `activate` 시 옛 캐시 삭제 + `clients.claim()`, HTML(navigation)·`app.js`·`styles.css`·`data/live.json` 은 network-first(`cache: 'no-store'`, 오프라인일 때만 캐시 폴백), 아이콘 등 정적 이미지·매니페스트는 cache-first 유지, `SKIP_WAITING` 메시지 리스너 추가. `app.js` — `register('./sw.js', { updateViaCache: 'none' })`, 앱 시작·`visibilitychange`(포그라운드 복귀)·30분 주기 `reg.update()`, `reg.waiting` 에 `SKIP_WAITING` 전송, `controllerchange` 시 첫 설치(이전 컨트롤러 없음)는 새로고침 금지 · 입력 중 `input`/`textarea` 값이 있으면 blur 후 · `sessionStorage` 10초 가드 후 자동 `location.reload()`(팝업·배너 없음). **캐시**: `APP_VERSION = 'v0.1.71'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.71'`, `app.js?v=84`, `styles.css?v=63` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.70 업데이트 (2026-12-27) — 💰 실시간 추정 마진 카드 · 무인 가격 학습(백엔드)

- **지시**: `"자꾸 사람이 무언가를 하는 거는 맘에 안 들어 자동화가 핵심이야 이건"` → `"그렇게 하자"`.
- **`data/live.json` `dolgorae.liveMargin` · `gonjiam.liveMargin`**: 판매가(오피넷 실시간) − 최근 사입가(S-OIL 최고가격제 13·14차 공급단가 · e-Biz/매입원장 실측 무연 1,724 · 경유 1,713원/L) − 판매가 × 1.4593%. 돌고래 무연 `+15.2` · 경유 `+16.4` · 가중 `15.9원/L` · 일 추정 수익 `○○○원`(최근 7일 평균 33,481 L). `basis`·`priceRef`·`autoLearnCount` 포함.
- **현황 탭 `💰 실시간 추정 마진` 카드**(`#liveMarginCard` · 대표 모드 · PIN 해제 전용): 큰 숫자 2개(평균 추정 순마진 원/L · 일 추정 수익 원) + 무연·경유 칩 + `카드수수료 1.46% 반영 · 사입가 기준` 한 줄. 버튼·수동 입력·자동 학습 문구 없음. `?mode=s` · `?mode=ops` · 곤지암(`gonjiam.html`·`station-gonjiam`) · PIN 잠금 상태에서는 카드를 숨기고 내용도 비운다(손익 정보 보호).
- **무인 가격 학습(백엔드)**: `tools/price_learn.py` — 돌고래·곤지암 가격이 직전 대비 1원 이상 변동하면 `work/price-learning/price_events.json`에 자동 기록(중복 없음), 일별 판매량 7일이 쌓이면 7일 전후 판매량 반응(`pre7dAvgL`·`post7dAvgL`·`estMarginDeltaPerDay`)을 자동 계산. `scheduled-actions/⛽-돌고래주유소-유가-모니터링/action.md` 09:12·18:12 회차 스냅샷 저장 직후 실행. `tools/price_optimizer.py`는 완료 이벤트 요약(`learning`)을 함께 출력(47주 회귀 모델은 그대로).
- **캐시**: `APP_VERSION = 'v0.1.70'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.70'`, `app.js?v=83`, `styles.css?v=63` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.69 업데이트 (2026-12-27) — ✨ '💡 오늘의 가격 제안 보기' 버튼 시인성 강화

- **지시**: 현황 탭 `오피넷 주변 유가` 카드 맨 아래 `💡 오늘의 가격 제안 보기` 버튼을 빨간 동그라미로 표시하며 `"좀더 잘보이게"`.
- **`styles.css` `.price-advice-open` (돌고래 `index.html` · 곤지암 `gonjiam.html` 공통)**: 연한 회록색 배경에 초록 글씨 → **진한 브랜드 그린 그라데이션(`#0B7A4F → #006B3F → #00522F`) + 흰색 굵은 글씨(15px, 800)** + 둥근 모서리 14px · 여백 `13px 16px` · 최소 높이 52px + `box-shadow` + 누를 때 `scale(.98)`·어둡게 피드백. 우측 날짜(`12/27`)는 **골드 배지(`#F5B800`·짙은 초록 글씨)**, 화살표 `›`는 선명한 흰색. 다크 테마는 밝은 그린 그라데이션, 곤지암 큰 글씨 모드(`html.font-large`)는 16.5px로 키우되 1줄 유지.
- **캐시**: `APP_VERSION = 'v0.1.69'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.69'`, `app.js?v=82`, `styles.css?v=62` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.68 업데이트 (2026-12-27) — 🌍 국제유가 · 가격 신호 카드 핵심 3줄로 간결화

- **지시**: `"너무 글씨가 복잡해 포인트만 딱딱 찍어서 요약해서 알려줘야지"` (현황 탭 `국제유가 · 가격 신호` 카드의 긴 요약 문단·긴 불릿 3개).
- **`data/live.json` `marketSignal` 문구만**: `summary` `""`(상단에 이미 있는 총점·배지·목표 재고·4개 지표 숫자와 중복이라 제거), `drivers` 정확히 3줄 — `중동 유조선·드론 공격으로 지정학 리스크↑` · `OPEC+ 감산 유지 · 2027 공급과잉 전망` · `국내 기름값 하락세로 상쇄돼 보합 유지`. **점수·가격·축별 점수·`history` 등 숫자 무수정.**
- **`styles.css`**: `.ms-drivers` 간격 4→7px · 글씨 12.5→13.5px · 글자색 muted→본문색(굵게) · `html.font-large` 14→15.5px — 390px에서 3줄이 한 줄씩 읽히게. `app.js` `renderMarketSignal()` 은 `summary` 가 빈 문자열이면 `#msSummary` 를 `hidden`(빈 `<p>` 여백 없음, 기존 조건부 숨김 그대로).
- **캐시**: `APP_VERSION = 'v0.1.68'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.68'`, `app.js?v=81`, `styles.css?v=61` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.67 업데이트 (2026-12-27) — 🗑️ 보관증 앱에서 제거 (서버·Worker·데이터는 보존)

- **지시**: `"지금 보관증 땜에 앱이 좀 무거워졌으면 보관증은 아예 앱에서 삭제해버려 나중에 쓸 수 있을 수도 있으니까 니가 서버에만 보관해놔"`.
- **삭제한 파일 13개**: `coupon.html` · `coupon.js` · `wallet.html` · `wallet.js` · `staff.html` · `staff.css` · `staff.js` · `staff-manifest.json` · `qrcode.js` + `icons/staff-*.png` 4개. 백업(사전 백업 9개 + 아이콘 4개)은 `work/archive/voucher-backup-20261227/`, 복원 방법과 직전 커밋 **`9b109b3`**(v0.1.66)은 같은 폴더 `RESTORE.md`에 기록.
- **`index.html` · `gonjiam.html`**: 하단 탭바 `보관증` 버튼, `#tab-voucher` 패널(잠금·현황·마감 정산·마감 이력·발급 내역·취소 요청 배지), 보관증 결제 영수증·마감 확인 모달, 설정 탭 `직원 · PIN 관리`(`#voucherStaffCard`) 카드 삭제. 하단 탭은 **5탭**(현황 · 주문·입금 · 손익·지출 · 업무지시 · 설정).
- **`app.js`**: 보관증 관리(잠금 해제·현황·발급 내역·취소/복구·영수증 사진·마감 정산·직원 PIN 초기화) 코드와 `VOUCHER_TAB_ENABLED` · `applyVoucherUiFlag()` 삭제. `?tab=voucher`는 `현황`(status) 탭으로 안전하게 폴백. **`손익 비밀번호`(4자리 PIN · Face ID/지문) 잠금 로직은 그대로 유지.**
- **`styles.css`**: 보관증 전용 CSS 블록(`.voucher-*` · `.vf-chip` · `.closing-*` · `.pin-lock-box`)과 `#tab-voucher` 미디어쿼리만 삭제. 공용 `.btn` · `.card` · `.modal` 등은 유지.
- **`sw.js`**: `APP_SHELL`에서 삭제 파일 9개 제거, 오프라인 폴백의 coupon/wallet 분기 제거, `CACHE_NAME = 'kimsojang-pwa-v0.1.67'`.
- **무수정**: `data/live.json` · `data/pnl_history_2026.json` · `kimsojang-api` Worker(v10) · KV · DO(`VoucherMutex`) · 보관증 데이터 · `priceAdvice` · `marketSignal`.
- **캐시**: `APP_VERSION = 'v0.1.67'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.67'`, `app.js?v=80`, `styles.css?v=60` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.66 업데이트 (2026-12-27) — 🔔 가격 제안 푸시 딥링크 (`?action=price-advice`)

- **딥링크**: 유가 모니터링 09:12 푸시(돌고래 `./?action=price-advice` · 곤지암 `./gonjiam.html?action=price-advice`)를 누르면 `app.js` `syncPriceAdviceModal()` 이 `?action=price-advice` 를 읽어 **오늘 이미 팝업을 닫았어도(`ksj_price_advice_seen_date_*` 무시)** 현재 지점의 `openPriceAdviceModal({ auto: false })` 로 💡 오늘의 가격 제안 팝업을 바로 연다(돌고래·곤지암 공통, live.json 로드 후 · 오프라인이면 저장된 제안으로).
- **URL 정리**: 팝업을 연 뒤 `history.replaceState` 로 `action=price-advice` 만 제거(`mode`·`u`·`station`·`tab` 등 다른 쿼리 보존) → 새로고침해도 다시 뜨지 않는다.
- **캐시**: `APP_VERSION = 'v0.1.66'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.66'`, `app.js?v=79`, `styles.css?v=59` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.65 업데이트 (2026-12-27) — 🧹 현황 탭 '일자별 판매량 최근 7일' 표 제거

- **제거 (`index.html` · `gonjiam.html` 양쪽 현황 탭 `일일 판매량 추이` 카드 안)** — 막대 그래프 바로 아래에 있던 `일자별 판매량 · 최근 7일 · 1드럼 = 200L` 표(`h3.sub-title` + `.sales-list` · `#salesHeadQty` · `#salesRows`). 사용자 지시 `"이 부분은 삭제 해도 될 거 같애 일 일 판매량 추위 들어가서 보면 되잖아"`.
- **유지**: `일일 판매량 추이` 막대 그래프(`#salesChart` · 7일 일평균 점선) · 히어로(최근 일일 판매량 · 7일 평균 대비) · 3칸 요약(7일 누적 · 7일 일평균 · 최고 판매일) · 유종 필터 · **`전체 보기 ›` 모달(`#salesAllModal` — 전체 기간 일자별 표)**. 카드가 막대 그래프로 끝나 아래쪽 빈 공백·구분선은 남지 않는다.
- **`app.js`**: `renderSales()`에서 `#salesRows` · `#salesHeadQty` 갱신을 없애고(요소가 있으면만 갱신), 과거 캐시 HTML 에 남아 있는 `일자별 판매량` h3 + `.sales-list` 는 만나면 제거한다. `salesRowHtml` · `renderSalesAll` 은 모달용으로 그대로.
- **무수정**: `data/live.json` · Worker · KV · `priceAdvice` · `monthlyPnL` · `styles.css`(표 스타일은 모달에서 계속 사용).
- **캐시**: `APP_VERSION = 'v0.1.65'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.65'`, `app.js?v=78`, `styles.css?v=59` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.64 업데이트 (2026-12-26) — 🧹 설정 탭 내부 항목 제거 (계정 연결 상태 · 주문 규칙 · 시간 · 자동주문 규칙)

- **제거 (`index.html` · `gonjiam.html` 양쪽 설정 탭에서 카드·마크업 삭제)** — 사용자(유저)가 볼 필요 없는 백엔드/운영용 항목:
  - `계정 연결 상태` 카드(탱크몬 · S-OIL e-Biz · oilreport 수급보고 · 오피넷 API + `실시간 연동됨` 시각) — `#connList` · `#syncTime` 삭제
  - `주문 규칙 · 시간` 그룹 헤더 + `매일 자동 스케줄` 카드 — `#timelineDaily` · `#timelinePeriodic` 삭제
  - `업장 시간 설정` 카드(주문 마감 시간 · 입고 시간 · 재고 확인 시각 · 오전/오후 유가 확인) — `#setCutoff` · `#setArrival` · `#setChecks` · `#setPriceAm` · `#setPricePm` 삭제
  - `자동주문 규칙` 카드(주 탱크 하한 · 기본 주문량 · 고급/등유 하한 · 주말 미리 주문 · 최고가격제 인하 국면) — `#ruleMainMin` · `#ruleBaseDiesel` · `#ruleBaseGasoline` · `#rulePremiumMin` · `#rulePremiumDrums` · `#ruleKeroseneMin` · `#ruleKeroseneSet` · `#ruleWeekendPre` · `#ruleDropMode` 삭제
  - `자동화 연동 안내` 카드(`승인 후 실행` · 안전 규칙 안내 — 카드 4종과 같은 백엔드 운영 안내라 함께 제거)
- **유지 (유저 필수 설정만)**: `사용 설명서`(곤지암) · `화면 글자 크기`(곤지암) · `손익 비밀번호`(PIN · Face ID/지문) · `푸시 알림` · `직원 · PIN 관리` · `화면 · 앱 정보`(테마 · `v0.1.64` · 테스트 데이터 초기화).
- **`app.js` null-safe 가드**: 제거한 DOM을 참조하던 `renderConnections`(`#connList`·`#syncTime`) · `populateRules` · `populateSettings` · `renderTimeline` · `bindRule` · `bindSetting` · `#ruleWeekendPre` 바인딩은 요소가 없으면 조용히 건너뛴다. `store.rules` · `store.settings` 기본값(주문 판단·타임라인 계산용)과 `localStorage` 저장·동기화 로직은 그대로 — 화면만 빠지고 내부 계산·데이터는 깨지지 않는다.
- **무수정**: `data/live.json` · `data/pnl_history_2026.json` · Worker · KV · `scheduled-actions/`.
- **캐시**: `APP_VERSION = 'v0.1.64'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.64'`, `app.js?v=77`, `styles.css?v=59` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.63 업데이트 (2026-12-26) — 💡 가격 제안 팝업 다듬기 (한 줄 가격 · 2~3줄 핵심 팩트 · 돌고래/곤지암 분리 · 전체 공개)
- **한 줄 가격 카드**: 무연·경유를 2칸 가로 배치에서 **한 줄씩 가로 카드**로 바꿔 390px 모바일·큰 글씨 모드에서도 `1,765` 같은 가격이 절대 줄바꿈되지 않는다(`white-space: nowrap` · `tabular-nums`): `● 무연  1,765 → 1,765원  [유지]` / `● 경유  1,755 → 1,755원  [유지]`. 배지는 `유지` · `인상 +10원` · `인하 −5원`.
- **공식·자잘한 글씨 제거 → `facts` 2~3줄**: `카드수수료 후 15.5원/L`, `1.4428%`, `(+145~174% 판매량 필요)`, `5원 단위 판단` 같은 수식·긴 문단(`summary` · `reason`)은 팝업에서 모두 뺐다. 대신 `facts` 배열(짧은 한 문장 2~3개)을 강조 박스로 보여 준다. 경쟁사·사입가 박스와 `2026-12-26 22:20 기준`은 유지.
- **돌고래 / 곤지암 분리**: `data/live.json` `gonjiam.priceAdvice` 신규 추가(현재가 1,774/1,763 · 주변 5곳 기준 · 5원 단위 · `무연 −5원 인하 · 경유 유지` · `facts` 3줄, 곤지암 사입가 무연 1,724 · 경유 1,713 반영). `dolgorae.priceAdvice`는 전쟁지원금 등 금칙어 없이 `facts` 3줄로 정리(`현재가 유지 (1/1 +10원 검토)`). 팝업은 지금 보고 있는 지점의 제안만 보여 준다(돌고래면 돌고래 것, 곤지암이면 곤지암 것).
- **전체 공개**: `canShowPriceAdvice()` 를 모든 사용자에게 열었다 — 대표님 · `?mode=s`(안소현님) · `gonjiam.html`(어머님) · `?mode=ops`(아버님·주시현님). 버튼·모달의 `.dolgorae-only` 제거, `gonjiam.html`에도 `#priceAdviceOpenBtn`·`#priceAdviceModal` 마크업 추가.
- **지점별 하루 1번**: 본 날짜 키를 `ksj_price_advice_seen_date_dolgorae` / `ksj_price_advice_seen_date_gonjiam` 으로 분리 — 돌고래 팝업을 닫아도 곤지암으로 전환하면 곤지암 팝업이 하루 1번 뜬다.
- **스케줄**: `scheduled-actions/⛽-돌고래주유소-유가-모니터링/action.md` — 오전 `09:12` 회차에 `dolgorae.priceAdvice`·`gonjiam.priceAdvice` 둘 다 5원 단위 + `facts` 2~3줄 형식으로 갱신(공식·수수료율·긴 문단 금지, 두 지점 모두 전쟁지원금·지원금·장려금 단어 미사용).
- **캐시**: `APP_VERSION = 'v0.1.63'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.63'`, `app.js?v=76`, `styles.css?v=59` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).

### v0.1.62 업데이트 (2026-12-26) — 💡 오늘의 가격 제안 팝업 (돌고래주유소 전용 · 하루 1번)
- **새 데이터**: `data/live.json` → `dolgorae.priceAdvice` — 매일 `09:12` 유가 모니터링 스케줄이 갱신한다.
  - `date`(`YYYY-MM-DD` KST) · `updatedAt` · `headline`(한 줄 결론) · `summary` · `gasoline`/`diesel`(`action` 유지/인상/인하 · `delta` 5원 단위 · `current` · `target` · `marginAfterFee` 카드수수료 `1.4428%` 차감 후 순마진) · `competitors`(탄벌 · 행정타운) · `purchaseCost`(무연/경유 사입가) · `reason`.
  - 제안 단위는 **5원 단위**(유지 · ±5원 · ±10원 · ±15원 · ±20원 …) — `+8원` 같은 예외 표기는 쓰지 않는다.
- **하루 1번 팝업** `#priceAdviceModal`: 앱을 열었을 때 `priceAdvice.date`를 아직 안 봤으면( `localStorage` `ksj_price_advice_seen_date` ) 모달을 자동으로 한 번 띄운다.
  - 헤더 `💡 오늘의 가격 제안` + 날짜 · 큰 한 줄 결론(`headline`) + `summary` · **무연 / 경유 2칸 비교 박스**(현재가 → 제안가, `유지` 회색 / `인상` 빨강 / `인하` 파랑 배지 + `+10원`·`−5원` 표기 + 카드수수료 후 순마진) · 경쟁사(탄벌 · 행정타운) 현재가 · 사입가 · 한 줄 근거(`reason`) · `확인` 버튼.
  - 어떤 방식으로 닫든(확인 · `다시 보기 닫기` · ✕ · 배경 · Escape) 오늘 날짜를 `ksj_price_advice_seen_date`에 기록해 그날은 다시 자동으로 뜨지 않는다. 주간 수급보고·주문 확인 등 다른 팝업이 열려 있으면 닫힌 뒤에 이어서 띄운다.
  - **표시 대상**: 돌고래 업장 + 대표님 전체 보기(`!isSimpleView`)에서만. 곤지암(`gonjiam.html` · 헤더 스위처의 곤지암) · `?mode=ops` · `?mode=s`(안소현님 보기) 에서는 버튼과 팝업 모두 표시하지 않는다.
  - **다시 보기**: 현황 탭 `오피넷 주변 유가` 카드 아래 `💡 오늘의 가격 제안 보기` 버튼(표시 대상에서만 노출) → 팝업을 다시 연다(이때 버튼 라벨은 `다시 보기 닫기`).
- **유지**: 2글자 유종(`경유` · `무연` · `고급` · `등유`) 표기, 라이트 모드, 큰 글씨 모드 CSS. `data/live.json`의 다른 필드 · Worker · KV 무수정.
- **스케줄 연동**: `scheduled-actions/⛽-돌고래주유소-유가-모니터링/action.md` — 오전 `09:12` 회차에 `dolgorae.priceAdvice`를 갱신·커밋·푸시(갱신 재료: 오피넷 가격 · e-Biz 사입가 · 최근 판매량 · `12/31` 전쟁지원금 종료 · `marketSignal` · 카드수수료 `1.4428%`), 오후 `18:12` 회차는 가격 급변 시에만.
- **캐시**: `APP_VERSION = 'v0.1.62'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.62'`, `app.js?v=75`, `styles.css?v=58` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).
- **검증**: 실배포본(빌드 `built`)에서 돌고래 전체 보기(`?mode=full&v=62`) 자동 팝업 → `확인` 후 새로고침 시 미표시(하루 1회 가드) → `💡 오늘의 가격 제안 보기` 재열람 확인, `?mode=s` · `gonjiam.html` 숨김 확인 — `downloads/kimsojang_v0162_price_advice_popup.png`.

### v0.1.61 업데이트 (2026-12-26) — 📊 월별 손익 카드 1장 통합 (중복 카드 제거)
- **중복 제거**: v0.1.60에서 `📊 2026년 월별 손익` 카드(`#pnlHistCard`)를 넣으면서 아래에 남아 있던 11월 단일 손익 카드(`#profitCard` 돌고래 · `#gonjiamMonthlyPnlCard` 곤지암)가 함께 보여 두 장으로 보이던 것을 정리했다. 두 카드는 `hidden`(기존 `#gonjiamMonthlyPnlCard`는 항상 숨김, `#profitCard`는 HTML `hidden` + 곤지암 모드 CSS 숨김 유지)으로 내리고, `손익·지출` 탭의 월별 손익 요약은 **`📊 2026년 월별 손익` 한 장**만 보인다(넓은 화면에서 전체 폭).
- **기존 11월 카드의 고유 항목을 통합 카드로 흡수**:
  - `판매량 · 일평균 드럼 · 리터당 차익` 줄 추가(모든 달, 예: 돌고래 11월 `○○○ L · 일평균 155.8 드럼(31,169 L/일) · 리터당 차익 49.34원`).
  - `유종별 차익 (VAT 포함)` — `fuels`가 있는 달(돌고래 1~10월 · 곤지암 1~11월)에 2글자 유종(`경유 · 무연 · 고급 · 등유`) 카드로 표시.
  - 곤지암 11월: `장려금 합계 (별도)` 줄 추가, 지원장려금 줄 이름을 곤지암 화면에서는 `지원장려금 (별도)`로 표시(전쟁지원금 표기는 돌고래 화면에만).
  - 돌고래 11월: 다음 달 `12월 예정지출` 상자를 카드 안에 표시(`data/live.json` dolgorae `monthlyPnL`의 2026-12 `pendingExpenses` — 동양서비스 세차기 수선비 `○○○원`). 돌고래 11월 최종 순이익에 포함된 판매장려금은 `판매장려금 (순이익에 포함)`으로 라벨 표기.
  - 돌고래 `?mode=s`(안소현님 보기)에서는 예전 카드처럼 장려금·지원금 줄과 문구를 숨김(v0.1.60에서 새 카드에 이 처리가 빠져 있던 것도 함께 보완).
- **유지**: `#gonjiamPnlCard`(곤지암 이번 달 간이 손익)와 `월 고정지출` 편집 카드는 그대로. `?mode=ops` 운영자 화면에서는 `#pnlHistCard` 숨김 유지, `data/pnl_history_2026.json` · `data/live.json` · Worker · KV 무수정.
- **캐시**: `APP_VERSION = 'v0.1.61'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.61'`, `app.js?v=74`, `styles.css?v=57` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `manual.html` 곤지암 손익 설명도 `📊 2026년 월별 손익` 카드 기준으로 수정.
- **검증**: 실배포본(빌드 `built`)에서 돌고래 11월(전체 보기)·10월, 곤지암 11월·10월(`index.html` 지점 전환 + `gonjiam.html`), `?mode=s`, `gonjiam.html?mode=ops`(손익 탭 숨김) 확인 — `downloads/kimsojang_v0161_dolgorae_single.png` · `downloads/kimsojang_v0161_gonjiam_single.png`.

### v0.1.60 업데이트 (2026-12-26) — 📊 2026년 1~11월 월별 손익 추이 (손익·지출 탭 상단)
- **새 데이터 파일** `data/pnl_history_2026.json`: 돌고래·곤지암 2026-01~2026-11 월별 손익(판매량·매출·e-Biz 매입·재고보정·재고보정 원가·유류 차익·카드수수료·지출 전 순이익 VAT 포함/공급가·판매장려금·전쟁지원금·유종별). 산출 근거는 `downloads/돌고래_곤지암_2026년_1_11월_월별손익.md`.
  - 1~10월: 수급보고 주간 실적(출하 일할·기초/기말 재고보정) × 오피넷 일별가 월평균 + e-Biz 매입원장 원가.
  - 11월: 기존 정밀 자료 유지 — 돌고래 POS 실측 정밀(`−○○○원`, 고정지출 반영 최종 순이익) · 곤지암 수급보고 재고보정 정밀(`지출 전 순이익 ○○○원`).
  - 카드수수료: 돌고래 `매출 × 96.18% × 1.5%`(실효 1.4428%) · 곤지암 `매출 × 98.5% × 1.5%`(실효 1.4775%) — 11월은 기존 방식 유지.
- **손익·지출 탭 최상단 카드** `#pnlHistCard`: 2026년 1월~11월 월 선택(드롭다운 + ◀▶) · 월별 막대 추이(탭하면 그 달로 이동) · 그 달의 매출·e-Biz 매입·재고보정·유류 차익·카드수수료·지출 전 순이익(VAT 포함/공급가)·판매장려금(별도)·전쟁지원금(별도, 있는 달만)·산정 기준 배지(`POS 정밀` / `수급 정밀`). 11월 돌고래는 최종 순이익과 고정지출 차감을 함께 표시. `?mode=ops` 운영자 화면에서는 숨김. 기존 `data/live.json`·`monthlyPnL`·Worker·KV는 건드리지 않는다.
- **캐시**: `APP_VERSION = 'v0.1.60'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.60'`, `app.js?v=73`, `styles.css?v=56` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL).
- **검증**: 실배포본(빌드 `built`)에서 돌고래 10월/11월 · 곤지암 10월/11월 화면 확인 — `downloads/kimsojang_v0160_dolgorae_10.png` · `dolgorae_11.png` · `gonjiam_10.png` · `gonjiam_11.png`. `sw.js`는 `data/pnl_history_2026.json`도 network-only로 처리.

### v0.1.59 업데이트 (2026-12-26) — ⚡ 하이레벨 재고·금일 판매량 10분 자동 조회 (Worker v9)

- **`kimsojang-api` Worker v9**: Cron Trigger `*/10 * * * *` 추가 — 10분마다 하이레벨(탱크몬)에서 돌고래주유소(`gasStation=50`)·곤지암셀프(`gasStation=45`) 7개 탱크 현재 잔량과 `/api/v1.0/tanks/history/{stationId}/{1~7}/?limit=30` 시간별 기록을 조회해 KV `hilevel:latest` 에 저장한다(기존 오피넷 크론 `0 * * * *` 은 그대로).
  - `GET /api/hilevel/latest` — 공개 조회(CORS 허용). `POST /api/admin/hilevel/sync` — 즉시 동기화(`ADMIN_SECRET` Bearer). `/api/health` `v: 9`.
  - 곤지암 `T5` 통신 간헐 0 L 방어 — 직전 정상값(`hilevel:lastNormal:gonjiam:T5`)으로 보정하고 `alerts` 에 표시.
  - `intradaySales` — 곤지암 `13:0x` · 돌고래 `14:0x` KST 마감 스냅샷 기준 누적 순출고(현재가 마감보다 500 L 넘게 많으면 입고 가능성 → `deliveryAdjusted:true`·해당 탱크 0 처리, 음수 0).
  - `alerts` — 수분감지(`water_exist > 0`), `remain_liter === 0`·센서 상태이상 자동 생성.
- **앱**: `data/live.json` 로드 후 `GET https://kimsojang-api.hesse1025.workers.dev/api/hilevel/latest` 를 병렬(돌고래)/이어서(곤지암) 호출 — 응답의 `dolgorae.syncedAt` / `gonjiam.syncedAt` 이 live.json 보다 **더 최신일 때만** `updated` · `tanks`(vol만) · `intradaySales` · `alerts` 만 덮어쓴다. `orders` · `dailySalesHistory` · `dailyAvg` · `prices` · `marketSignal` · `netProfit` · `reportHistory` 등 다른 필드는 건드리지 않는다(곤지암 `manualAt` 수동 입력 재고는 유지). 화면이 보일 때 10분마다 자동으로 한 번 더 동기화한다.
- **문구 정리**: 구 주기 문구(`하루 9회`·`하루 5회`·`07·11·14·18·22시`) 잔존 0건 확인(v0.1.58 삭제 이후) — 새로 넣지 않았다. 2글자 유종(`경유·무연·고급·등유`) 유지.
- **캐시**: `APP_VERSION = 'v0.1.59'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.59'`, `app.js?v=71` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `styles.css?v=55` 그대로.
- **검증**: QuickJS 문법 검사 + `applyHilevelLatest` 단위 테스트(최신일 때만 덮어쓰기 · vol만 갱신 · 다른 필드 무변경 · 곤지암 manualAt 보존) + 실배포본 화면 스크린샷 `downloads/kimsojang_v0159_dolgorae_live.png` · `downloads/kimsojang_v0159_gonjiam_live.png`(실시간 연동됨 · `12/26 20:53 기준` · 금일 판매량 돌고래 `58.6 드럼 (11,717 L)` · 곤지암 `20.8 드럼 (4,155 L)`).
- **무변경**: `data/live.json` · manifest · `scheduled-actions`.

### v0.1.58 업데이트 (2026-12-26) — 🧽 오피넷 주변 유가 주소 부제 삭제 + `무연` 표기 확인

- **오피넷 주변 유가 카드 부제(주유소·주소 줄) 제거** — `곤지암Self주유소 · 경기 광주시 곤지암읍 광여로 100` / 돌고래 주유소 주소 줄을 `index.html` · `gonjiam.html` 에서 삭제하고, `renderPrices()` 는 `priceStation` 요소가 남아 있어도 조용히 정리(null 안전)하도록 변경. 카드 제목 `오피넷 주변 유가` · 우측 `12/25 09:31 · 원/L` · 표만 남는다.
- **금일 현재까지 판매량 카드 맨 아래 각주 줄 삭제** — `직전 13시/14시 마감 이후 · … 시간별 표 실측 차감(…)` 로 시작하는 `#intradayNote` 줄을 돌고래·곤지암 모두 제거(과거 캐시 HTML 에 남아 있으면 `renderIntradaySales()` 가 제거 · null 안전).
- **일일 판매량 추이 제목 밑 `13시/14시 기준 · 드럼` 삭제** — `#salesBasisNote` 제거(돌고래·곤지암 공통, null 안전).
- **일일 판매량 추이 오른쪽 위 `12/26 13:09 기준` / `12/26 14:05 기준` 삭제** — `#salesUpdated` 제거(바로 아래 히어로 박스에 이미 구간 시각 `12/25 13:09 → 12/26 13:09` 표시, null 안전).
- **유종 표기 확인·잔여 정리**: 표 헤더는 v0.1.57 배포본에서 이미 `주유소 | 무연 | 경유 | 고급` (대표님 사진의 `휘발유` 는 v0.1.56 캐시 화면). 앱 전체 화면 문구 잔여분 정리 — 설정 탱크 템플릿 `7탱크 (경유 3 · 무연 2 · 고급 · 등유)`, `manual.html` `7개 탱크(경유 3 · 무연 2 · 고급 1 · 등유 1)` · 업무지시 예시 `무연 자가사용 50L`. 데이터(`data/live.json`)의 `휘발유` 문자열은 그대로 두고 화면 출력에서만 `shortFuelLabel()` 로 치환.
- **캐시**: `APP_VERSION = 'v0.1.58'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.58'`, `app.js?v=70` (`index.html` · `gonjiam.html` · `sw.js` APP_SHELL). `styles.css?v=55` 그대로.
- **검증**: QuickJS 문법 검사 + 실배포본 390×844 `gonjiam.html` 오피넷 카드 스크린샷 `downloads/kimsojang_v0158_opinet_clean.png`, 렌더 화면 전체에 `휘발유`·`경유주`·`경유보`·`고급휘발유` 잔존 0건 확인.
- **무변경**: `data/live.json` · Worker · KV · `scheduled-actions` · manifest.

### v0.1.57 업데이트 (2026-12-26) — 🧹 현황·주문·손익·설정 전체 텍스트 다이어트 + `고급휘발유` → `고급` 통일

- **현황 탭**: 상단 헤더 둘째 줄(업장명 서브타이틀) 제거, `현재 업장` 배너 셋째 줄(`지역 · 탱크 7개 · 기준`) 제거, `탱크별 재고` 카드의 `재고 입력` 버튼 제거(실시간 자동 연동), 탱크 7열 막대 아래 4칸 유종 요약 그리드 제거. `탱크별 재고` 메타 한 줄(`12/26 14:05 기준 · 단위 L` + ↻ + `실시간 연동됨`)과 막대 아래 리터 숫자는 유지.
- **일일 판매량 추이**: 차트 위 범례의 `7일 일평균 ○드럼` 항목 제거(요약 카드에 이미 표시 · 차트 점선은 유지), `일자별 판매량` 부제는 `최근 7일 · 1드럼 = 200L`로 축약.
- **금일 현재까지 판매량**: 아래 각주를 `직전 14시(곤지암 13시) 마감 이후 누적` + 실시간 메모만 남김.
- **주문·입금**: `필요 입금액 · 계산기`의 부제·수식 줄(`채권잔액 + max(0, …)`), 하단 각주 제거 → 큰 숫자·입력칸 3개만. `최근 주문 · 입고 대조`는 배차대기 항목 설명을 `성남 · S-OIL수송 · 주문번호`로 정리(`e-Biz 배차대기`, `당초 … 변경` 제거 — `cleanOrderDesc()`, `data/live.json` 무변경). 주문 확인 모달의 수식 줄(`ocDepositDetail`)·장황한 각주도 정리.
- **손익·지출**: 곤지암 월 유류 손익의 `gmpGuide`·`gmpFootnote`·장려금 수식 줄·중복 괄호 문구 제거, 간이 손익의 부제·수식·각주 제거, 월별 손익 히어로 중복 부제(`profitSub`)·`profitFootnote`·`expenseFootnote`·`warNote` 축약, 빈 상태 문구 축약.
- **설정**: 설명·각주 문구 정리(사용 설명서·글자 크기·손익 비밀번호·푸시 알림·자동 스케줄·화면 정보), `자동화 연동 안내` 4단계 목록 제거 후 `안전 규칙` 한 줄 유지. 삼성 인터넷 Chrome 안내는 유지.
- **표기 통일 (4대 유종 두 글자)**: 화면 표시 이름을 `경유주`·`경유보` → `경유`, `휘발유`·`휘발주`·`휘발` → `무연`, `고급휘발유` → `고급`, `등유` 그대로 — 탱크 라벨·유종 칩·표·주문·수급보고·경고 문구 전체에 적용(`shortFuelLabel()`/`tankLabelShort()`, 데이터 키·enum·`data/live.json` 무변경).
- **안전 처리**: 제거한 요소(`brandStoreName`·`storeMeta`·`openTankEditBtn`·`fuelSummary`·`salesLegendAvg`·`depFormula`·`ocDepositDetail`·`gmpGuide`·`gmpCombinedFormula`·`gmpFootnote`·`profitFootnote`·`expenseFootnote`·`pnlPinGateFoot`) 참조는 모두 null 가드.
- **캐시**: `APP_VERSION = 'v0.1.57'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.57'`, `app.js?v=69`, `styles.css?v=55`.
- **검증**: QuickJS 단위 테스트(`cleanOrderDesc` → `성남 · S-OIL수송 · 21434897`, `shortFuelLabel('고급휘발유')` → `고급`) + 실배포본 390×844 스크린샷 3장(`downloads/kimsojang_v0157_clean_dolgorae.png` · `clean_sales.png` · `clean_orders.png`), 콘솔 에러 0건.
- **무변경**: `data/live.json` · Worker · KV · `scheduled-actions` · manifest.

### v0.1.56 업데이트 (2026-12-26) — 📉 곤지암 일일 판매량 추이 연결 (`gonjiam.dailySalesHistory`)

- **원인**: `applyLiveGonjiam()`이 `data/live.json` 의 `gonjiam.dailySalesHistory` 를 읽지 않아, 곤지암 업장의 `store.salesHistory` 가 늘 비어 있어 `gonjiam.html` 현황 탭 `일일 판매량 추이` 카드가 빈 상태(기록 없음)로만 보였다. (돌고래는 v0.1.17부터 `applyLiveDolgorae()`에서 연결돼 있었고, 12/26 13:00 첫 항목이 `8d81d7c` 으로 `live.json` 에 추가됨)
- **수정 (`app.js`)**
  - `defaultGonjiam()` 에 `salesHistory: []` 기본값 추가. 기존 기기 저장본에도 `loadState()` 가 `salesHistory` 배열이 없으면 `[]` 로 채운다(곤지암 단독 진입 `gonjiam.html` 경로 포함).
  - `applyLiveGonjiam()` 에서 `Array.isArray(live.dailySalesHistory)` 이면 `applyLiveDolgorae()` 와 같은 규칙으로 파싱해 `store.salesHistory` 에 반영 — `date`(YYYY-MM-DD)만 통과, 경유·휘발유·고급·등유 0 이상 반올림, `total` 은 값이 있으면 사용(없으면 합계), 날짜 오름차순 정렬, `period` 문자열 유지. 필드가 없으면 기존 `salesHistory` 유지(돌고래 데이터와 완전 분리).
  - `gonjiam.dailyAvg` 는 기존 그대로 객체일 때만 반영 — 현재 `null` 이면 기존 fallback(주간 수급보고 일평균, `intradayAvgInfo`) 유지.
- **캐시**: `APP_VERSION = 'v0.1.56'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.56'`, `app.js?v=68`(`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `styles.css?v=54` 그대로.
- **검증**: QuickJS 격리 테스트 — `applyLiveGonjiam()` 이 실 `live.json` `gonjiam.dailySalesHistory` 1건(2026-12-26 · 9,573 L)을 `salesHistory` 로 반영하고, `renderSales()` 가 `47.9 드럼 (9,573 L)` · `12/26` 막대·목록을 그림. + 실브라우저 `gonjiam.html` 현황 탭 확인 스크린샷 `downloads/kimsojang_v0156_gonjiam_daily_sales.png`.
- **무변경**: `data/live.json` · Worker · KV · `scheduled-actions` · manifest.

### v0.1.55 업데이트 (2026-12-26) — 🚀 카톡 인앱(안드로이드) → Chrome 자동 전환 · 튜토리얼/푸시/매뉴얼 Chrome 필수 안내

- **확인된 원인 (2026-12-26 14:00)**: 삼성 갤럭시에서 **삼성 인터넷으로 열면 Web Push 알림 권한(`Notification.requestPermission`)이 멈추고, Chrome으로 열면 즉시 정상 등록**됨 → 앱 전체 안내를 **Chrome 필수**로 통일했다.
- **카톡 인앱(안드로이드) → Chrome 자동 전환** (`index.html`·`gonjiam.html` `<head>` 인라인 스크립트):
  - UA가 `KAKAOTALK` + `Android`이고 URL에 `ext=1`이 없고 `sessionStorage['ksj_chrome_intent_v1']` 시도 기록도 없으면, `intent://<host><pathname>?<search(ext=1 포함)>#Intent;scheme=https;package=com.android.chrome;end` 로 **1회 자동 이동**(기본 브라우저가 삼성 인터넷이어도 `package=com.android.chrome`으로 Chrome이 열림). 이동 전에 시도 기록을 남겨 무한 루프를 막는다. `?mode=ops`·`?chat=1` 등 기존 파라미터는 그대로 보존된다.
  - **iOS 카톡은 자동 전환하지 않는다**(무한 루프·막힘 방지) — 튜토리얼 노란 박스의 원터치 버튼만 둔다.
- **튜토리얼 노란 카톡 안내 박스** (`app.js` `initGonjiamTutorial`):
  - 안드로이드 카톡 → `💬 지금 카카오톡 안에서 열렸어요!` + `삼성 인터넷 대신 Chrome으로 열어야 푸시 알림과 홈 화면 앱이 정상 작동해요!` + 큼직한 **`🚀 Chrome으로 바로 열기`** 버튼(`#gtKakaoOpenBtn`, 같은 `intent://` 링크 — 자동 전환이 취소·차단됐을 때용).
  - iOS 카톡 → **`🚀 사파리로 바로 열기`** 버튼(`kakaotalk://web/openExternal?url=<현재 주소>`) + `⋮ → 다른 브라우저로 열기` 안내.
- **삼성 인터넷 감지** (`isSamsungBrowser = /SamsungBrowser/i.test(UA)`):
  - 설정 탭 `#pushCard`의 `#pushHint`에 강조 한 줄 `⚠️ 삼성 인터넷에서는 알림이 안 될 수 있어요. Chrome 앱에서 이 주소를 열어 추가해 주세요!` + 그 아래 `#pushSamsungNote` 박스·원터치 **`🚀 Chrome으로 열기`** 버튼(`#pushChromeBtn` → `intent://…package=com.android.chrome`).
  - 튜토리얼 1단계에 `⚠️ 지금 삼성 인터넷으로 열렸어요` 박스 + `🚀 Chrome으로 바로 열기` 버튼, 삼성 인터넷에서는 `📲 홈 화면에 바로 설치하기` 버튼을 숨긴다.
- **튜토리얼 1단계 · 매뉴얼 문구**: `GT_OWNER_STEPS`·`GT_OPS_STEPS` 1단계와 `manual.html`의 "크롬 또는 삼성 인터넷"을 **Chrome 권장(삼성 인터넷은 푸시 알림 미작동 주의)**으로 수정. 푸시 권한 안내(`갤럭시 설정 → 앱 → Chrome → 알림`)도 Chrome 기준으로 통일. `GT_OPS_STEPS` 금칙어(손익·비밀번호·장려금·잠금) 0건 유지.
- **금일 현재까지 판매량 카드 마감 직후 숨김 버그 수정 (같은 날 14:15 추가 반영)**: 돌고래 `14:05` 마감 직후 `intradaySales.total === 0`이 되자 `renderIntradaySales()`의 `if (!data || !(Number(data.total) > 0)) { card.hidden = true; return; }` 때문에 카드가 통째로 사라졌다. 조건을 `if (!data || !data.baseAt) { card.hidden = true; return; }`로 바꿔 **`total === 0`이어도 카드를 숨기지 않고 `0.0 드럼` `(0 L)` + 칩 `마감 직후 · 새 하루 집계 중`(`.intraday-chip.is-reset`)**으로 표시한다. 갱신 스케줄 안내는 대표님 최종 확정에 따라 기존 **`하루 5회 07·11·14·18·22시 갱신` 그대로 유지** `data/live.json`은 건드리지 않음.
- **캐시**: `APP_VERSION = 'v0.1.55'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.55'`, `app.js?v=67`(`index.html`·`gonjiam.html`·`sw.js`), `styles.css?v=54`(새 버튼·경고 박스·마감 직후 칩 CSS — `sw.js` APP_SHELL 포함).
- **검증**: QuickJS 격리 테스트 57/57 PASS — head 스크립트 자동 전환(안드로이드 카톡 1회·세션 가드·`ext=1` 스킵·iOS/Chrome/삼성 인터넷 미동작·`?chat=1` 보존), UA 4종 튜토리얼 HTML, 삼성 인터넷 푸시 카드 노트·버튼 href, `GT_OPS_STEPS` 금칙어. + 마감 직후 카드 테스트(`test_intraday_v0155.py`) — `total=0`·`baseAt` 있음 → 카드 표시·`0.0 드럼`·`(0 L)`·칩 `마감 직후 · 새 하루 집계 중`·안내문 `하루 5회 07·11·14·18·22시 갱신` 유지, `baseAt` 없음 → 숨김, `total=305` → 칩 `진행 중`.
- **무변경**: `data/live.json` · `scheduled-actions` · Worker·KV(`chat:*`·`push:subs` 등 쓰기·삭제 없음) · manifest.

### v0.1.54 업데이트 (2026-12-26) — 🔔 갤럭시 푸시 알림 '알림 켜기' 무반응 수정 (권한 요청 호환 · 9초 타임아웃 · 상태 표시)

- **증상**: 어머님 삼성 갤럭시 Z폴드에서 `설정 → 푸시 알림` 배지가 `꺼짐`인 채 `알림 켜기` 버튼을 누르면 버튼만 흐릿하게(`disabled`, `.push-actions .btn:disabled { opacity:.45 }`) 멈추고 아무 반응이 없었음 — `onPushEnableClick()`이 `btn.disabled = true` 후 `Notification.requestPermission()`(callback만 받고 promise를 안 돌려주거나 응답이 없는 WebView/삼성 인터넷)에 `.then`으로 붙거나 무응답으로 hang된 것으로 추정. `gonjiam-mode`에서 버튼을 막는 별도 CSS/JS는 없었음(`btn-primary` solid green, 다른 초록 버튼 정상).
- **클릭 즉시 피드백**: `btn.textContent = '알림 요청 중…'` + `btn.disabled = true` + `#pushStatus`에 `권한 확인 중…` → `알림 등록 중…` → `서버에 저장하는 중…`. 알림 끄기는 `알림 끄는 중…`.
- **`Notification.requestPermission()` 양방향 호환**: `requestNotificationPermissionCompat()` — callback과 promise를 모두 받고(먼저 도착한 결과 사용), 동기 throw도 `Promise` reject로 감싼다.
- **9초 타임아웃(`PUSH_TIMEOUT_MS = 9000`)**: 단계별로 걸어 hang되면 버튼을 자동 복구(`updatePushUI()`)하고 `#pushStatus`에 안내:
  - 권한 단계 → `브라우저 알림 창이 뜨지 않아요. 갤럭시 설정 → 앱 → (크롬 또는 삼성 인터넷) → 알림을 허용해 주세요` (이후 늦게 허용돼도 이어서 구독 완료)
  - 구독 단계 → `알림 등록 실패 (TimeoutError: 9초 응답 없음 · 권한 <상태>): 다시 눌러 주세요`
  - 서버 저장 단계 → `서버 저장 실패 (TimeoutError: 9초 응답 없음): 인터넷 연결을 확인하고 다시 눌러 주세요`
- **결과·에러 표시**: `denied` → `권한 꺼짐` 배지 + 갤럭시 설정 안내 + toast(버튼도 다시 누를 수 있게 활성화) · `default` → `알림 허용 창을 닫으셨어요. 다시 '알림 켜기'를 눌러 허용해 주세요` + 버튼 복구 · `pushManager.subscribe()` 실패 → `알림 등록 실패 (err.name: err.message): 브라우저 설정에서 알림 허용을 확인해 주세요` · Worker 저장 실패 → `서버 저장 실패: 인터넷 연결을 확인하고 다시 눌러 주세요` · 성공 → `켜짐` + toast `알림을 켰어요!` (v0.1.80).
- **권한 재확인**: 앱으로 돌아올 때(`visibilitychange`) `refreshPushPermission()`이 `Notification.permission` 변경을 반영해 배지·버튼을 갱신한다.
- **확인**: `VAPID_PUBLIC_KEY` 유효(87자 base64url → 65바이트 uncompressed P-256, 선두 `0x04`). `GET /api/admin/subscriptions`(읽기 전용): `byStation = { dolgorae: 2, gonjiam: 0 }` — 곤지암 구독은 아직 없음(iPhone 구독 2건 모두 `web.push.apple.com`, `dolgorae`). QuickJS 격리 테스트 12/12 PASS.
- **캐시**: `APP_VERSION = 'v0.1.54'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.54'`, `app.js?v=65` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `styles.css?v=52` 그대로.
- **무변경**: `data/live.json` · `scheduled-actions` · manifest · Worker·KV(구독 저장 없음).

### v0.1.53 업데이트 (2026-12-26) — ✏️ 곤지암 운영(동생분) 발신자 이름 `주시현님(곤지암)`

- **발신자 이름**: `chatSender()`의 곤지암 운영 모드(`gonjiam.html?mode=ops`, 아버님 아닌 경우) 반환값을 `동생분(곤지암)` → **`주시현님(곤지암)`**으로 바꿨다. 업무지시 탭 카드·채팅 창구 말풍선에 `주시현님(곤지암)`으로 표시된다. 아버님(`?mode=ops&u=dad`)은 `아버님(곤지암)` 그대로.
- **Worker (v: 8)**: `CHAT_SENDERS`에 `주시현님(곤지암)` 추가 — 구버전 캐시 앱이 보내는 `동생분(곤지암)`도 허용 목록에 유지.
- **캐시**: `APP_VERSION = 'v0.1.53'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.53'`, `app.js?v=64` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `styles.css?v=52` 그대로.
- **무변경**: `data/live.json` · `scheduled-actions` · manifest · KV.

### v0.1.52 업데이트 (2026-12-26) — ✏️ 곤지암 튜토리얼 알림 안내 한 줄 · 일일 판매량 카드 13시 문구 통일

- **튜토리얼 푸시 알림 안내**: `GT_OWNER_STEPS`(어머님 4단계 `손익 비밀번호 설정`)·`GT_OPS_STEPS`(동생분·아버님 3단계 `주문 · 입금 계산`)에 `note` 한 줄 추가 — `🔔 알림을 받으시려면 설정 → 푸시 알림 → 알림 켜기를 한 번 눌러 주세요.` + `(주문·입금·유가·수급보고·업무지시 답변)`. `initGonjiamTutorial` 렌더에 `gt-note` 문단(`<p class="gt-desc gt-note">`) 추가(CSS 무수정). `GT_OPS_STEPS` 금칙어(`손익`·`비밀번호`·`장려금`·`잠금`·`지문`·`Face ID`) 0건 유지.
- **일일 판매량 추이 카드 13시 문구**: `renderSales(store)`가 `#salesBasisNote`(`13시 기준 · 드럼` / 돌고래 `14시 기준 · 드럼`)와 `#salesEmptyNote`(`13시 재고 실측이 쌓이면 여기에 표시돼요.` / 돌고래 `14시 …`)를 `intradayCloseHour(store)` 기준으로 분기. `gonjiam.html` 기본값은 `13시`, `index.html` 기본값은 `14시`(대표님·안소현님 스위처로 곤지암 선택 시 JS가 13시로 바꿈).
- **캐시**: `APP_VERSION = 'v0.1.52'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.52'`, `app.js?v=63` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `styles.css?v=52` 그대로.
- **무변경**: `data/live.json` · `scheduled-actions` · manifest · Worker·KV.

### v0.1.51 업데이트 (2026-12-26) — 🔔 푸시 알림 개방 (제목 통일 · 곤지암 지점 구독/발송 · 안드로이드 안내)

- **제목·문구 통일**: 설정 탭 카드 제목 `아이폰 푸시 알림` → **`푸시 알림`**. `#pushHint`는 지점별로 — 곤지암 `홈 화면에 추가한 김소장 AI 곤지암 앱에서 알림 켜기를 누르면 주문·미입금·유가 변동·수급보고·업무지시 답변 알림을 모두 받을 수 있어요.`, 돌고래 `홈 화면에 추가한 김소장 AI 앱에서 알림 켜기를 누르면 주문·미입금·유가 변동·수급보고·업무지시 답변 알림을 모두 받을 수 있어요.`
- **곤지암 푸시 알림 개방**: `applyGonjiamUi()`의 `곤지암 전용 푸시 알림은 준비 중이에요` 비활성화 제거 + `styles.css`의 `body.gonjiam-mode .push-actions { display: none; }`(버튼 숨김) 규칙 삭제 — `gonjiam.html` · `?mode=ops` · `?mode=ops&u=dad` 에서도 `initPush()` 실행. 구독은 `POST /api/push/subscribe { station: 'gonjiam' | 'dolgorae', subscription }`로 저장(`isGonjiamMode()` 기준 — index.html의 돌고래↔곤지암 스위처는 `dolgorae` 유지). 알림 끄기는 `POST /api/push/unsubscribe`.
- **권한 안내 문구 분기**: iOS(`아이폰 설정 → 김소장 AI(곤지암) → 알림에서 켜 주세요`) / 안드로이드·기타(`브라우저 설정 → 사이트 알림에서 켜 주세요`). 상태 문구는 `알림이 켜져 있어요 · 주문·입금·유가·수급보고·답변 알림을 받아요` 등 5종 알림 기준으로 통일.
- **테스트 알림(Worker API — v0.1.80 설정 화면 버튼 제거)**: `POST /api/push/test { endpoint }` — 이 기기의 구독 endpoint 한 대에만 서버 푸시(다른 가족 폰이 울리지 않음). 미등록 endpoint는 404. v0.1.80부터 설정 탭 푸시 알림 카드에는 `알림 켜기/끄기`만 표시.
- **Worker (v: 7)**: `push:subs` 레코드에 `station` 태그 저장(구버전 레코드는 `dolgorae`로 취급) · `POST /api/admin/push` `station` 지정 시 그 지점만, 생략/`all`이면 전체 구독자 · `POST /api/admin/chat-reply`는 해당 대화 지점 구독자에게만 · `GET /api/admin/subscriptions`에 `byStation`·`station` 추가.
- **manual.html**: `설정 → 🔔 푸시 알림 켜기` 안내 블록과 `푸시 알림이 안 와요` FAQ 추가.
- **곤지암 마감 기준 `13시` 안내 (v0.1.51 추가 지시)**: 금일 현재까지 판매량 카드의 안내 문구를 지점별로 분기했다 — 곤지암(`gonjiam.html` · 대표님/안소현님 스위처로 곤지암 선택 시) `직전 13시 마감 이후 누적 순출고 (입고 보정 기준 · 하루 5회 07·11·14·18·22시 갱신)`, 돌고래 `직전 14시 마감 이후 누적 순출고 (…)`. (`app.js` `intradayCloseHour`·`intradayNoteFallback`, `gonjiam.html` `#intradayNote` 기본값)
- **캐시**: `APP_VERSION = 'v0.1.51'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.51'`, `styles.css?v=52` · `app.js?v=62`.
- **무변경**: `data/live.json` · `scheduled-actions` · manifest.

### v0.1.50 업데이트 (2026-12-26) — 🎨 새 앱 아이콘 A안 (S-OIL 그린 작업복 + 크림 옐로우 배경) · 헤더 아바타 교체

- **아이콘 교체**: A안 목업(`icon_mockup_a_green_cream.png`, 512×512)에서 `icons/`의 앱 아이콘·헤더 아바타를 모두 새 캐릭터로 바꿨다.
  - `icon-512.png`(512) · `icon-192.png`(192) · `apple-touch-icon.png`(180) · `favicon-32.png`(32) — 원본 그대로 리사이즈(얼굴·모자 정중앙 유지).
  - `icon-maskable-512.png`(512) · `icon-maskable-192.png`(192) — 안드로이드 원형 마스크 안전영역에 맞춰 캐릭터를 82%로 줄여 바닥 정렬하고, 위·좌우 여백은 원본 배경의 크림 옐로우 그라데이션을 다항식으로 이어 자연스럽게 채웠다. 원형(r=66%·80%) 마스크 미리보기에서 모자·얼굴·손가락이 잘리지 않음.
  - `header-avatar.png`(192×192) — 얼굴·모자 중심 정사각 크롭(원 280×280 → 192). 헤더 원형 골드링(`.brand-icon`) 그대로.
  - `staff-*.png`(숨김 상태 보관증 아이콘)는 그대로 둠.
- **옛 `피클` 문구 정리**: `index.html`·`gonjiam.html`에 남아 있던 2곳 — 설정 탭 자동화 연동 안내 `피클이 만든 주문안을…` → `김소장 AI가 만든 주문안을…`, 주문 확인 모달 `#ocHint` `피클이 확인한 뒤…` → `김소장 AI가 확인한 뒤…`. (`app.js`·`manual.html`에는 사용자 노출 `피클`·`해피` 문구 없음)
- **캐시**: `APP_VERSION = 'v0.1.50'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.50'`, 쿼리 버전 `app.js?v=61` · 아이콘 `?v=6` · `header-avatar.png?v=2` · `manifest.json?v=5` · `gonjiam-manifest.json?v=4` · `styles.css?v=50` 그대로.
- **무변경**: `data/live.json` · Worker · `scheduled-actions` · `styles.css`.

### v0.1.49 업데이트 (2026-12-26) — 📋 업무지시 탭 (B안 카드형 · 플로팅 채팅 버튼/모달 제거)

- **제거**: 우하단 플로팅 버튼 `💬 김소장 AI`(`.chat-fab`)와 `#chatModal` 카톡형 모달을 거두고, 페이지 맨 아래 `84px` 여백을 원래(`20px`)로 되돌렸다. `styles.css`의 v0.1.48 채팅 CSS 블록도 삭제.
- **하단 탭에 `업무지시` 추가** (`data-tab="orders"` · `#tab-orders`):
  - 마스터(어머님 `gonjiam.html` · 대표님 `index.html` · 안소현님 `index.html?mode=s`): `현황 · 주문·입금 · 손익·지출 · 업무지시 · 설정` **5탭**
  - 운영(아버님 `gonjiam.html?mode=ops&u=dad` · 동생분 `gonjiam.html?mode=ops`): `현황 · 주문·입금 · 업무지시 · 설정` **4탭** (손익·장려금 숨김 유지)
  - 남은 탭 버튼 수에 맞춰 열 수를 맞추는 `applyNavCols()`(`nav-4`/`nav-5`/`nav-6`)로 교체.
  - **안 읽은 답글 배지**: 업무지시 탭 아이콘 위 빨간 숫자 배지(9+). 마지막으로 탭에서 본 김소장 AI 답글 시각(`ksj_chat_seen_v1`) 이후 답글이 있으면 표시하고, 탭에 들어가면 읽음 처리. 앱 복귀·30초마다·지점 전환 시 갱신.
  - **딥링크 `?chat=1`**: 모달 대신 `업무지시` 탭으로 바로 전환(쿼리 정리). `?tab=chat`도 `orders`로 매핑.
- **`업무지시` 탭 내부 (B안 카드형 · 카테고리 버튼 없음)**:
  - 상단 카드 `📋 김소장 AI에게 업무 지시` — 큼직한 멀티라인 입력창(플레이스홀더 `예) 이번 주 휘발유 자가사용 50L / 경유 1차 주문해 줘 / 글자 조금 키워 줘`) + 꽉 찬 S-OIL 그린(`#006B3F`) **`지시 보내기`** 버튼. 카테고리 버튼 없음.
  - 하단 카드 `최근 업무 지시 · 처리 현황` — 최신순 카드 목록. 각 지시(`role:'user'`)를 한 카드로 묶고 매칭되는 김소장 AI 답글(`replyToId === id` 우선, 없으면 이후 시간순 `role:'assistant'`)을 `김소장 AI` 답글 박스로 표시. 상단 행: 보낸 사람 · 시각 · 상태 배지 `확인 중`(앰버, `handled:false`) / `처리 완료`(그린, `handled:true`). 빈 상태 "아직 보낸 업무 지시가 없어요. 위 칸에 편하게 적어 보내 주세요."
  - 탭에 있는 동안 5초 폴링, 나가면 중지. 전송 실패 시 토스트만 띄우고 입력 내용은 유지.
- **백엔드 무변경**: Worker `GET/POST /api/chat` · 5분 감지 `check.sh` · `data/live.json` · `scheduled-actions` 는 v0.1.48 그대로다.
- **manual.html**: 채팅 창구 안내 1블록을 `업무지시 탭` 기준으로 교체.
- **캐시**: `APP_VERSION = 'v0.1.49'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.49'`, 쿼리 버전 `styles.css?v=50` · `app.js?v=60`.

### v0.1.48 업데이트 (2026-12-26) — 💬 김소장 AI 브랜드 통일 · 단독 카톡형 채팅 창구

- **이름 통일 (`김소장 AI`)**: 앱 이름·헤더 전부를 `김소장 AI`로 바꿨다 — `index.html`·`manifest.json`(`<title>`, `apple-mobile-web-app-title`, `name`, `short_name`, 좌측 상단 헤더 `<h1>`), `gonjiam.html`·`gonjiam-manifest.json`은 **`김소장 AI 곤지암`**(헤더 `김소장 AI` + 둘째 줄 업장명), `manual.html` · `staff.html` · `staff-manifest.json` · `sw.js` 알림 기본 제목 · 푸시/생체인증 안내 문구 · 문서 제목(`document.title`)까지 `김소장 AI`. 기존 `localStorage` 키(`kimsojang.pwa.v1`·`kimsojang.gonjiam.v1`·`ksj_*`)·Worker URL·GitHub 저장소 이름은 그대로다.
- **💬 김소장 AI 단독 채팅 창구 (A안 · 카테고리 없음)** — 어느 화면에서나(대표님 `index.html` · 안소현님 `?mode=s` · 어머님 `gonjiam.html` · 아버님 `gonjiam.html?mode=ops&u=dad` · 동생분 `gonjiam.html?mode=ops`) 우하단의 초록 **`💬 김소장 AI`** 플로팅 버튼으로 열린다.
  - 카테고리 버튼(`자가사용 · 주문 지시 · 화면 수정` 등) 없이 **채팅창 하나** — 앱·주유소 업무 요청과 질문을 받고 처리 결과만 `김소장 AI` 이름으로 답한다. ("확인 중" 같은 문구 없음 · 정체성은 오직 `김소장 AI`)
  - **오른쪽 초록 말풍선** = 사용자가 보낸 말 + 작은 회색 `전달됨` / `확인됨`(김소장 AI가 답하면 `확인됨`), **왼쪽 흰색 말풍선** = `김소장 AI` 답글(보낸 시각 포함)
  - 하단: 둥근 입력창(플레이스홀더 `김소장 AI에게 지시·질문하기`) + 초록 **`보내기`** 버튼. 빈 화면 안내 "지시하실 내용이나 궁금한 점을 편하게 적어 주세요."
  - **안 읽은 답글 배지**: 마지막으로 채팅방에서 본 김소장 AI 답글 이후 새 답글이 있으면 버튼 위에 빨간 숫자 배지(9+), 채팅방을 열면 사라진다.
  - **발신자 자동 구분**: `index.html` → `대표님`, `index.html?mode=s` → `안소현님`, `gonjiam.html` → `어머님(곤지암)`, `gonjiam.html?mode=ops&u=dad` → `아버님(곤지암)`, `gonjiam.html?mode=ops` → **`주시현님(곤지암)`** (v0.1.53 · 구버전 캐시 앱은 `동생분(곤지암)`). 대표님·안소현님이 헤더 스위처로 곤지암을 보고 있을 때도 발신자 이름은 그대로(대화 지점만 `gonjiam`).
  - **지점**: 보고 있는 지점의 대화를 보여 준다(`chat:dolgorae` / `chat:gonjiam`). 5초마다 새 메시지 확인, 앱을 다시 열면 30초마다 배지 갱신.
  - **아버님용 링크**: `gonjiam.html?mode=ops&u=dad` — 동생분과 같은 3탭 운영 모드(손익·비밀번호·장려금 숨김)에 `localStorage ksj_gonjiam_ops_who_v1='dad'`만 구분 저장, **큰 글씨(large) 기본**(어머님과 동일 · 설정 탭에서 보통/큰 글씨 전환 가능). `gonjiam.html?mode=ops`(동생분)는 보통 글씨 기본.
  - **푸시**: Worker가 답글을 저장할 때 기존 구독자에게 `💬 김소장 AI 답글 도착` Web Push 발송 → 누르면 `./?chat=1`(돌고래) · `./gonjiam.html?chat=1`(곤지암)로 열려 채팅방이 바로 뜬다.
- **Worker (`work/kimsojang-api-worker`, v0.1.48)**: `GET/POST /api/chat`, `POST /api/admin/chat-reply`, `GET /api/admin/chat-unread`, `POST /api/admin/chat-mark-handled` 추가 — 자세한 스펙은 Worker README. 기존 `order:*`·`alert:unpaid`·`report:*`·`voucher:*`·`opinet:*` 라우트는 변경 없음. `/api/health` `v:6`.
- **5분 자동 감지**: `scheduled-actions/🔔-김소장-앱-주문-응답-감지/check.sh`가 기존 주문 응답(`pending`)에 더해 두 지점의 미처리 `김소장 AI` 채팅(`pendingChat`)도 감지한다(공개 `GET /api/chat`의 `handled:false` 사용 — 비밀값 불필요). 처리 절차는 `action.md` 참고.
- **캐시**: `APP_VERSION = 'v0.1.48'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.48'`, 쿼리 버전 `styles.css?v=49` · `app.js?v=58` · `manifest.json?v=4` · `gonjiam-manifest.json?v=3`. `data/live.json`(`dolgorae`·`gonjiam`·`marketSignal`) 무수정.

### v0.1.47 업데이트 (2026-12-26) — 💰 곤지암 11월 유류 손익 (유류 차익 − 카드수수료 = 지출 전 순이익 · 고정지출 미반영)

- **지시**: 2026-12-26 사용자 — 곤지암 11월 손익에 돌고래와 같은 **카드수수료**를 반영하되, 인건비(1,000만 원)·임대료 등 고정지출은 앱에 넣지 않고 **"오피넷 일별 판매가 기준 유류 차익 − 카드수수료"만 깔끔하게** 보여 준다. 지출 쪽(이번 달 간이 손익·월 고정지출 입력)은 그대로 둔다.
- **확정 수치 (`data/live.json` `gonjiam.monthlyPnL[0]`, 2026-11)**:
  - 유류 차익(VAT 포함, 오피넷 일별가 · 수급보고 재고보정 정밀) `○○○원` (유지 · 평균 77.63원/L)
  - 카드수수료 **`○○○원`** — 매출 `○○○원` 기준 `현금 1.5% · 카드 98.5% × 수수료 1.5%` 추정 (`cardFeeNote`)
  - 카드수수료 차감 후(VAT 포함) `○○○원` → 부가세 환산(÷1.1) **지출 전 순이익 `○○○원`** (`netProfit` · `netProfitVatIncluded: 13715499`)
  - 임대료·인건비: **`rent: null`, `labor: null`** — 고정지출 차감 후 숫자(○○○원·인건비 10,000,000원 등)는 데이터·화면 어디에도 없다. 안내 문구(`fixedCostNote`) "임대료 · 인건비 등 고정지출은 빼지 않은 숫자예요. 고정지출을 빼면 최종 순이익이에요."만 표시.
  - e-Biz 입금 장려금 `○○○원`(판매장려금 ○○○ + 경쟁력강화 지원장려금 ○○○)은 **별도 참고 · 위 손익에 미포함**으로 유지. 판매장려금까지 더하면 공급가 참고 `○○○원`(`netProfitWithSalesIncentive`), 전체 장려금 포함 공급가 참고 `○○○원`(`netProfitWithAllIncentives`).
- **UI (`#gonjiamMonthlyPnlCard` · `renderGonjiamMonthlyPnl`)**: 히어로 `지출 전 순이익 (공급가 기준)` **`+○○○원`** (부제 `카드수수료 차감 후 · VAT 포함 +○○○원`), 아래 `.pnl-row` 내역 — `유류 차익 (VAT 포함) +○○○원` / `카드수수료 (1.5% 추정) −○○○원` + 추정 근거 소액줄 / `카드수수료 차감 후 (VAT 포함) +○○○원` / `부가세 환산 (÷ 1.1) +○○○원`. 고정지출 안내 박스(`#gmpGuide`) 추가. 통계 4번째 칸은 `공급가 기준 차익` → `평균 유류 차익 (VAT 포함) 77.63원/L`로 교체. 장려금 섹션 제목 `e‑Biz 입금 장려금 (별도 참고 · 위 손익에 미포함)`, 참고 박스 `판매장려금까지 더하면 (공급가 참고 · 위 순이익에 미포함)`.
- **적용 확인 대상**: `gonjiam.html`(어머님 큰 글씨·보통) · `index.html` 지점 전환(대표님·안소현님 `?mode=s`) 모두 동일. `?mode=ops`는 손익 탭 미노출 유지, `전쟁지원금` 문구 0건.
- **캐시**: `APP_VERSION = 'v0.1.47'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.47'`, 쿼리 버전 `styles.css?v=47` · `app.js?v=56`. `dolgorae`·`marketSignal` 무수정.

### v0.1.46 업데이트 (2026-12-25) — ⛽ 금일 현재까지 판매량 카드 곤지암셀프 확대 (지점별 데이터 분리)

- **지시**: 2026-12-25 사용자 “곤지암도 똑같이 해” — v0.1.45의 `⛽ 금일 현재까지 판매량` 카드를 곤지암셀프 화면(`gonjiam.html`·`?mode=ops`·대표님 앱/`?mode=s` 지점 전환)에도 동일하게 지원한다.
- **데이터 분리**: `data/live.json`에 **`gonjiam.intradaySales`**를 신설해 `dolgorae.intradaySales`와 완전히 분리했다. 유종 합계는 곤지암 탱크 구성 기준 — 경유 `T1+T2+T3` · 휘발유 `T5+T6` · 고급 `T4` · 등유 `T7`. `gonjiam.intradaySales`가 없으면 곤지암 화면에서는 카드를 숨기고 돌고래 숫자를 대신 보여 주지 않는다.
- **첫 실측 (2026-12-25)**: 하이레벨 곤지암셀프 14:09 시간별 표 → 22:28 대시보드 실측(입고 없음) 누적 — 경유 `13.1 드럼`(`2,614 L`: T1 1,783 + T2 146 + T3 685) · 휘발유 `6.5 드럼`(`1,300 L`: T5 969 + T6 331) · 고급 `1.6 드럼`(`328 L`) · 등유 `1.3 드럼`(`262 L`) · 합계 **`22.5 드럼`(`4,504 L`)**. 기준 시각 표기 `12/25 14:09 마감 이후 · 22:28 기준`.
- **곤지암 탱크 최신화**: T1 16,093 · T2 4,127 · T3 7,929 · T4 10,882 · T5 19,904 · T6 8,296 · T7 1,080 L (`gonjiam.updated` 12/25 22:28 · `syncedAt` 2026-12-25T22:28:00+09:00). T2 수분감지 상태이상 지속 · T5 통신 상태이상 간헐(13·15·19·20시 0 L 표시, 22:28 실측 정상) → 알림·note에 명시.
- **UI**: `#intradaySalesCard`에서 `.dolgorae-only`를 제거하고 `renderIntradaySales(store)`가 `store.id === 'dolgorae'`이면 `dolgorae.intradaySales`, `store.id === 'gonjiam'`이면 `gonjiam.intradaySales`를 각각 렌더한다. 일평균은 `store.dailyAvg` 우선 — 곤지암은 `gonjiam.dailyAvg`가 `null`이라 `gonjiam.reportHistory[0]`(51주차 주간 일평균 `12,938 L` / `64.7 드럼`)을 참고해 `51주차 일평균 64.7 드럼` 대비 **`34.8%`** 진행 바로 표시하고, 일평균이 전혀 없으면 일평균 박스·진행 바를 생략한다.
- **적용 확인 대상**: `index.html`(돌고래↔곤지암 전환) · `index.html?mode=s` · `gonjiam.html`(어머님 큰 글씨 모드) · `gonjiam.html?mode=ops`(동생분 3탭) 모두 자기 지점 데이터만 표시.
- **캐시**: `APP_VERSION = 'v0.1.46'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.46'`, 쿼리 버전 `styles.css?v=46` · `app.js?v=54` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `dolgorae`·`marketSignal` 무수정.

### v0.1.45 업데이트 (2026-12-25) — ⛽ 금일 현재까지 판매량 카드 (돌고래주유소 전용 · 직전 14시 마감 이후 누적 순출고)

- **위치**: 현황 탭 **탱크별 재고 카드 바로 아래 · 일일 판매량 추이 카드 바로 위**에 컴팩트 카드 `#intradaySalesCard`(`⛽ 금일 현재까지 판매량`).
- **정의**: 직전 `14:00` 회차 마감(`baseAt`, 예: `12/25 14:13`) 이후 현재(`asOf`, 예: `12/25 22:12`)까지의 **누적 순출고**를 `data/live.json` `dolgorae.intradaySales`로 받아 표시한다. 유종 분리는 경유 = `T1+T4+T6`, 휘발유 = `T2+T5`, 고급 = `T3`, 등유 = `T7` (`live.json` 값은 리터 정수).
- **표시**: 제목 아래 부제 `12/25 14:13 마감 이후 · 22:12 기준` + 우측 `진행 중` 칩. 히어로는 **드럼 우선 크게**(`77.7 드럼`) + 옆에 `(15,533 L)` 보조, 우측에 **7일 일평균(`188.0 드럼`) 대비 `41.3%`** 와 진행 바. 아래 **2×2 4유종 그리드** — 경유 `33.9 드럼`(`6,784 L`) · 휘발유 `37.9 드럼`(`7,574 L`) · 고급 `4.7 드럼`(`937 L`) · 등유 `1.2 드럼`(`238 L`). 맨 아래 작은 회색 안내 `직전 14시 마감 이후 누적 순출고 · 입고 없음 · 14:13 마감 이후 실측 차감 (입고 보정 기준 · 하루 5회 07·11·14·18·22시 갱신)`.
- **돌고래 전용**: 카드에 `.dolgorae-only`를 달아 **`gonjiam.html`·`?mode=ops`(곤지암 전용 진입)에서는 DOM에서 제거**되고, 대표님 앱·`?mode=s`에서 헤더 스위처로 **곤지암을 선택하면 `body.station-gonjiam`으로 숨겨진다**. `renderIntradaySales`도 `store.id === 'dolgorae'`이고 `isGonjiamStation()`이 아닐 때만 값을 그린다 → 곤지암 화면에 돌고래 수치가 섞이지 않는다.
- **데이터**: `data/live.json` `dolgorae.intradaySales` (`baseAt`, `asOf`, `diesel`, `gasoline`, `premium`, `kerosene`, `total`, `deliveryAdjusted`, `note`) — 12/25 14:13 → 22:12 실측 차감값 (`입고 없음`, 22:12 하이레벨 스냅샷 − 14:13 스냅샷). `gonjiam`·`marketSignal` 무수정.
- **캐시**: `APP_VERSION = 'v0.1.45'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.45'`, 쿼리 버전 `styles.css?v=46` · `app.js?v=53` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL).

### v0.1.44 업데이트 (2026-12-25) — 👆 손익·지출 생체인증(Face ID · 지문) 자동 호출

- **적용 대상**: `index.html`, `index.html?mode=s`, `gonjiam.html` 공통(`?mode=ops`는 손익 탭 자체가 없어 변경 없음).
- **동작**: 손익·지출 생체인증을 한 번 등록해 둔 기기에서는 이제 `손익·지출` 탭을 누르기만 하면 **별도 버튼 클릭 없이 WebAuthn(Face ID · 지문) 프롬프트가 자동으로 1회** 뜬다. 확인되면 즉시 잠금이 풀리고 손익 화면이 열린다.
- **구현**: 하단 탭 버튼(`.nav-btn[data-tab="profit"]`) 클릭 핸들러 안에서 `activateTab('profit')`(잠금 게이트 `#pnlPinGate` 표시)에 이어 **같은 사용자 제스처 안에서 동기적으로** `pnlBioAutoUnlock()` → `pnlBioUnlock({ auto: true })` → `navigator.credentials.get(...)`를 호출한다(iOS Safari/PWA·Android Chrome의 user gesture 제한 회피). `pnlBioAutoInFlight` 플래그 + `pnlBio.busy`로 **탭 클릭 한 번에 최대 1회**만 호출하며, 렌더·프라미스 콜백에서 재호출하지 않아 무한 루프가 없다.
- **호출 조건**: PIN 설정(`ksj_pnl_pin_v1` / `ksj_gonjiam_pnl_pin_v1`) + 생체인증 등록(`ksj_pnl_bio_v1` / `ksj_gonjiam_pnl_bio_v1`) + 플랫폼 인증 지원(`pnlBio.supported === true`) + 잠금 상태(`pnlGate.step === 'lock'`)일 때만. 미등록 기기에서는 자동 호출이 없다.
- **조용한 폴백**: 자동 호출이 취소·실패(`NotAllowedError` · `AbortError` · `TimeoutError` · 검증 불일치 · 미지원)하면 에러 문구를 띄우지 않고 기존 **「Face ID · 지문으로 열기」 버튼(`#pnlPinBioBtn`) + 4자리 PIN 숫자 패드**를 그대로 남겨 언제든 재시도·PIN 해제가 가능하다. 「Face ID · 지문으로 열기」 버튼을 직접 누를 때는 기존처럼 한 줄 안내 후 PIN 폴백.
- **탭 재클릭·지점 전환·앱 복귀**: 다른 탭으로 나갔다가 `손익·지출` 탭을 다시 누를 때, 지점 전환(`돌고래` ↔ `곤지암`)으로 재잠금된 뒤 `손익·지출` 탭을 다시 누를 때 자동 호출이 1회 시도된다. `visibilitychange`로 앱에 복귀하면 기존대로 자동 재잠금되고(게이트 표시) **제스처가 없으므로 자동 호출하지 않는다** — 복귀 후 사용자가 `손익·지출` 탭(또는 열기 버튼)을 누르면 자동 실행.
- **캐시**: `APP_VERSION = 'v0.1.44'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.44'`, 쿼리 버전 `app.js?v=51` (`index.html`·`gonjiam.html`·`sw.js` APP_SHELL). `styles.css?v=45` · `data/live.json` 무수정.

### v0.1.43 업데이트 (2026-12-25) — 🔄 돌고래 ↔ 곤지암 전환 (대표님 앱 · 안소현님 보기 헤더 오른쪽 스위처)

- **위치·대상**: `index.html`(대표님 본 앱)과 `index.html?mode=s`(안소현님 보기)의 상단 딥그린 헤더 **오른쪽 위**(온라인 표시 옆)에 컴팩트한 2버튼 세그먼트 스위처 `돌고래 | 곤지암`(`#stationSwitch`)을 두었다. 선택된 지점은 S-OIL 노란색(`#F5B800`)으로 강조된다. `gonjiam.html`·`gonjiam.html?mode=ops`에는 스위처 마크업 자체가 없어 기존 곤지암 단일 전용 동작이 그대로다(어머님·동생분 화면 무영향).
- **390px 밸런스**: `.app-header-inner.has-station-switch`에서만 왼쪽 골드링 아바타·제목 영역을 유연 축소(긴 업장명은 말줄임)하고, 420px 이하에서는 아바타 40px · 제목 20px · 스위처 11.5px · 온라인 칩 12px로 줄여 한 줄에 겹침·줄바꿈 없이 들어간다. `gonjiam.html` 헤더 CSS는 바뀌지 않는다.
- **저장**: 선택한 지점은 `localStorage['ksj_owner_active_station_v1']`(값 `dolgorae` | `gonjiam`, 기본 `dolgorae`)에 기억돼 새로고침·재실행 후에도 유지된다. 업장 선택 시트(`#storeSheet`)의 전환도 이 값을 함께 갱신한다.
- **곤지암 선택 시**(대표님 앱 · `?mode=s` 공통): `state.activeStoreId`가 곤지암 업장(`gonjiam`)으로 바뀌고 `body.station-gonjiam`이 붙는다.
  - `data/live.json` `gonjiam` 섹션 그대로 렌더: 하이레벨 7탱크 실측·센서 알림, 곤지암Self주유소 오피넷 주변 유가, e-Biz 여신 1.5억 · 채권잔액 −○○○원 · 출하대기 ○○○원과 배차대기 주문, 2026년 11월 수급보고 재고보정 정밀 유류 차익 ○○○원 · e-Biz 입금 장려금 ○○○원, 51주차 수급보고(일평균 64.7드럼) 이력 카드.
  - 돌고래 POS 손익 카드(`#profitCard`, 전쟁지원금 포함)와 `주문 규칙 · 시간` 등 `.dolgorae-only` 설정 카드는 숨긴다 → 곤지암 화면에 `전쟁지원금` 문구가 보이지 않는다. 손익 탭에는 곤지암 유류 차익 카드(`#gonjiamMonthlyPnlCard`)와 이번 달 간이 손익(`#gonjiamPnlCard`)만 표시.
  - `🌍 국제유가 · 가격 신호`는 공통 표시(곤지암은 `참고 지표 · …`).
  - 돌고래 미입금 경고 배너·주문 확인 팝업·주간 수급보고 완료 팝업은 곤지암 선택 중 띄우지 않는다(돌고래로 돌아오면 그대로). *(v0.1.74부터 입금 배너는 돌고래·곤지암 공통으로 각 지점 orders·ebiz 기준으로 표시 — 곤지암은 보류주문 0건이면 초록 `입금할 금액 없음`, 주문 확인 배너·팝업은 계속 돌고래 전용)*
  - **튜토리얼(어머님/동생용 설치 안내)은 띄우지 않는다.** 글씨 크기·테마는 대표님 앱 기존 설정(보통 글씨·라이트/다크 선택) 그대로.
  - **PIN·생체인증 잠금**: 대표님 앱의 기존 `손익·지출` 4자리 PIN(`ksj_pnl_pin_v1`)·생체인증(`ksj_pnl_bio_v1`) 잠금이 지점 전환 후에도 그대로 적용되고, 전환 시 자동 재잠금된다.
  - 곤지암 데이터는 돌고래와 분리된 별도 업장 객체(`state.stores`의 `gonjiam`)로 유지되고, `gonjiam.html` 전용 저장 키(`kimsojang.gonjiam.v1`)·PIN 키(`ksj_gonjiam_pnl_pin_v1`)도 그대로다.
- **캐시**: `APP_VERSION = 'v0.1.43'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.43'`, 쿼리 버전 `styles.css?v=45` · `app.js?v=50`. 고정: `data/live.json` 무수정.

### v0.1.42 업데이트 (2026-12-25) — ✏️ 곤지암 튜토리얼 「자동 연동」 문구 · 카톡 인앱 안내 · 기본 라이트 모드 고정

- **튜토리얼 문구(`GT_OWNER_STEPS` 3·4단계, `GT_OPS_STEPS` 2·3단계)**: 3단계 `주문 · 입금 계산` — `S-OIL e-Biz`의 여신 한도·채권잔액·출하대기가 자동으로 채워져 있고 `입금할 금액`만 확인하면 된다는 문구로 정리. 어머님 4단계 — `설정`에서 `지문 · Face ID`도 켤 수 있다는 문구로 변경. 동생분 `?mode=ops` 2단계 — `하이레벨` 탱크별 잔량·오피넷 주변 유가. `GT_OPS_STEPS` 금칙어(`손익`·`비밀번호`·`장려금`·`잠금`·`지문`·`Face ID`) 0건.
- **카카오톡 인앱 브라우저 안내(`isKakaoInApp = /KAKAOTALK/i.test(navigator.userAgent)`)** — 튜토리얼 1단계: 카톡 안에서 열렸으면 맨 위 노란 박스 `💬 지금 카카오톡 안에서 열렸어요!` → `1️⃣ 오른쪽 아래(또는 위) ⋮ → 「다른 브라우저로 열기」` → `2️⃣ 새 브라우저가 열리면 홈 화면에 추가하세요`(크롬 `⋮ → 홈 화면에 추가` · 삼성 인터넷 `≡ → 현재 페이지 추가 → 홈 화면`). 일반 브라우저에는 `💬 카톡으로 받으셨다면 ⋮ → 「다른 브라우저로 열기」 먼저` 1줄 작은 안내만 추가하고 기존 크롬·삼성 인터넷 안내·`beforeinstallprompt` 원터치 버튼 유지. `manual.html` ① 처음 설치 맨 위에 `💬 카카오톡에서 링크를 눌렀다면?` 노란 박스 추가.
- **기본 라이트 모드 고정**: `index.html`·`gonjiam.html`·`manual.html`에 `<meta name="color-scheme" content="light only">`, `styles.css`·`manual.html` `:root { color-scheme: light; color-scheme: light only; }` — 삼성 인터넷·크롬 강제 다크 방지. `app.js` 기본 테마 `'light'`, 저장본의 `'system'`도 라이트로 이전, `applyTheme()`은 `state.theme === 'dark'`일 때만 다크(OS 다크 설정 추종 제거). 설정의 화면 테마 선택은 `라이트`·`다크` 2개. 다크 스타일은 `:root[data-theme="dark"]` 명시 시에만 동작하며 딥그린 헤더 유지. `theme-color` 메타는 `#006B3F` 하나만 유지.
- **캐시**: `APP_VERSION = 'v0.1.42'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.42'`, 쿼리 버전 `styles.css?v=44` · `app.js?v=49`. 고정: `data/live.json` 무수정.

### v0.1.41 업데이트 (2026-12-25) — 📱 곤지암 삼성 갤럭시(안드로이드) 설치 안내 · 주간 수급보고 카드 확대

- **첫 실행 튜토리얼 1단계 (`GT_OWNER_STEPS`·`GT_OPS_STEPS` in `app.js`) — 삼성 갤럭시(안드로이드) 기준**: 아이폰 사파리 문구를 갤럭시 기준으로 교체 — **크롬** 오른쪽 위 `⋮` → **`홈 화면에 추가`**(또는 **`앱 설치`**), **삼성 인터넷** 오른쪽 아래 `≡` → **`현재 페이지 추가`** → **`홈 화면`**. 어머님(4단계)·동생분 `?mode=ops`(3단계) 모두 동일하게 적용, ops 문구에 `손익`·`비밀번호`·`장려금`·`잠금` 0건 유지.
- **`beforeinstallprompt` 원터치 설치 버튼**: 안드로이드 크롬 등에서 `beforeinstallprompt` 이벤트가 잡히면 1단계 안에 큼직한 **`📲 홈 화면에 바로 설치하기`** 버튼(`#gtInstallBtn`, 노란색 60px+ · 큰 글씨 모드 21.5px)이 나타나고, 누르면 `prompt()`로 바로 설치 창을 띄운다. 이벤트가 없는 브라우저·이미 설치된(standalone) 기기에서는 버튼 없이 위 2가지 방법 안내만 표시. `appinstalled` 시 버튼을 숨기고 `홈 화면에 설치했어요` 토스트.
- **`manual.html` ① 처음 설치 — 갤럭시(크롬 · 삼성 인터넷) 우선으로 전면 교체**: 방법 1 크롬(5단계) · 방법 2 삼성 인터넷(5단계) 큰 글씨(18.5px) 카드형 블록, 크롬 바로 설치 버튼 팁 추가. 아이폰(사파리) 안내는 하단 작은 한 줄(`.iphone-note`) 참고로 축소. `이 아이폰` 문구 → `이 휴대폰`, ⑤ 바로 열기 `크롬이나 삼성 인터넷에서 열어 홈 화면에 추가해 주세요`로 수정. `ops` 모드(`ksj_gonjiam_ops_mode`) 금칙어 0건 유지. 매뉴얼 ③ 글자 크기 안내도 `탱크 재고 막대 7개는 한 줄 그대로`로 수정(4열 문구 제거).
- **`gonjiam-manifest.json` 안드로이드 호환 점검**: `display: "standalone"` · `start_url: "./gonjiam.html"` · `scope: "./"` · `id` 유지 확인, `prefer_related_applications: false` 추가, **maskable 192 아이콘(`icons/icon-maskable-192.png`) 신설** — icons = any 192·512 + maskable 192·512. 쿼리 `gonjiam-manifest.json?v=2`.
- **현황 탭 맨 아래 `주간 수급보고` 카드(`#reportHistCard`) 확대** (돌고래·`?mode=s`·곤지암 공통, 위치는 그대로): 납작한 한 줄 배너 → **2줄 카드형**(패딩 `16px 16px` · 큰 글씨 `18px 14px`, 라운드 18px, 그림자 강화, border-left 5px 유지). 왼쪽 `📊` 25px(48px 사각), 제목 `주간 수급보고` 16px 굵게, 아래 줄 `51주차 · 일평균 64.7드럼` 14px 굵게(브랜드 색), 오른쪽 **`지난 보고 ›`** 칩(40px 터치 영역). `font-large` 모드에서는 제목 18px · 수치 16px(`letter-spacing -0.02em`) · 칩 15px(44px)로 한 번 더 확대. 390px 폭에서 `51주차 · 일평균 64.7드럼`(14px·16px)이 한 줄에 들어가도록 간격·패딩 조정.
- **`font-large`(큰 글씨) 모드 탱크 재고 7열 한 줄 복원**: v0.1.39에서 4열로 바꿨던 `.font-large .tank-grid`를 원래대로 **`grid-template-columns: repeat(7, minmax(0, 1fr))`** 7열 한 줄로 되돌렸다. 탱크번호 12.5px · 라벨 `clamp(10.5px, 3vw, 13px)` · `%` 12.5px · 리터 `clamp(11px, 3.1vw, 13px)` · 막대 max-width 36px(높이 104px)로 390px 한 줄 안에서 깨지지 않게 보통 모드와 같거나 살짝 여유 있게 조정. 막대 그래픽 이외의 상단 유종 합계 칩 · 오피넷 주변 유가 · 국제유가 신호 · 주간 수급보고 카드 · 주문·입금 계산기 · 손익·지출 · PIN 패드 · 하단 탭 · 튜토리얼 큰 글씨는 그대로 유지.
- **캐시**: `APP_VERSION = 'v0.1.41'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.41'`, 쿼리 버전 `styles.css?v=43` · `app.js?v=48` (`index.html`·`gonjiam.html`), `sw.js` APP_SHELL에 maskable 192 아이콘 추가.
- **고정**: `data/live.json` 무수정.

### v0.1.41 추가 — 🔐 손익·지출 생체인증(Face ID · 지문, WebAuthn) 잠금 해제

- **적용 범위**: 돌고래(`index.html`) · 안소현님 전용(`?mode=s`) · 곤지암 어머님용(`gonjiam.html`) 공통. 동생분 `?mode=ops` 제외(손익 탭·비밀번호 카드 자체가 없음 — 관련 카드/문구 0건).
- **기본 백업 = 기존 4자리 PIN 그대로** (`ksj_pnl_pin_v1` / `ksj_gonjiam_pnl_pin_v1` 분리 유지, PIN 해시 저장 방식 무변경).
- **지원 여부 감지**: `window.isSecureContext` + `window.PublicKeyCredential` + `navigator.credentials.create/get` + `PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()` — 결과를 `pnlBio.supported`에 캐시. 미지원 기기에서는 설정 카드의 생체인증 블록과 잠금 화면 버튼을 **아예 숨김**(기존 PIN UI만).
- **등록(설정 탭 `🔒 손익 비밀번호` 카드 안, PIN이 설정된 상태일 때만)**: `Face ID · 지문 잠금 해제` 블록(`#pnlBioRow`) — 상태 태그 `미등록`/`등록됨`, 버튼 `등록하기`/`해제`(`#pnlBioActionBtn`). `navigator.credentials.create({ publicKey: { challenge(32B 랜덤), rp:{name}, user:{id(16B 랜덤), name:'pnl-unlock', displayName:'손익 잠금 해제'}, pubKeyCredParams:[-7(ES256), -257(RS256)], authenticatorSelection:{ authenticatorAttachment:'platform', userVerification:'required', residentKey:'discouraged' }, attestation:'none', timeout:60000 } })` → **credential ID(rawId, base64url)만** 해당 기기 `localStorage`에 저장 — **키 이름 분리**: 돌고래·`?mode=s` → `ksj_pnl_bio_v1` / 곤지암 → `ksj_gonjiam_pnl_bio_v1` (`{v:1, credId, at}`). 서버 전송 없음 · 공개키/패스키 원격 저장 없음.
- **잠금 해제 패드(`#pnlPinGate`)**: PIN이 있고 생체인증이 등록된 기기에서 `1 / 4` 잠금 단계일 때만 큼직한 **`Face ID · 지문으로 열기`** 버튼(`#pnlPinBioBtn`, 56px·18px — 큰 글씨 64px·20px)이 도트 위에 나타난다(부제도 `4자리 숫자를 입력하거나 아래 Face ID · 지문으로 열어요`). 누르면 `navigator.credentials.get({ publicKey: { challenge, allowCredentials:[{ id, type:'public-key', transports:['internal'] }], userVerification:'required', timeout:60000 } })` → 반환된 `rawId`가 저장된 credential ID와 일치하면 즉시 잠금 해제. **실패·취소·미지원 시 한 줄 안내** 후 아래 4자리 PIN 숫자 패드로 그대로 입력 가능(폴백, 오입력 횟수·잠금 잠금 규칙은 PIN 그대로).
- **정합성**: `데이터 초기화`(`#resetDataBtn`) 시 PIN과 함께 `pnlBioRemove()`로 생체인증 키도 제거. `비밀번호 변경` 후에는 등록 상태 유지·`pnlPinRenderCard`/`pnlGateRender`로 UI 재동기화. PIN이 없거나 미지원이면 `pnlBioRender`가 블록·버튼을 숨긴다.
- **캐시**: `APP_VERSION = 'v0.1.41'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.41'`, 쿼리 버전 `styles.css?v=43` · `app.js?v=48`.

### v0.1.40 업데이트 (2026-12-25) — 📊 곤지암 11월 수급보고 재고보정 정밀 손익 · 51주차 수급보고 연동

- **`gonjiam.monthlyPnL[2026-11]` 약식 → 수급보고 재고보정 정밀 수치로 교체** (`data/live.json` · 출처 `downloads/곤지암셀프_2026년11월_수급보고_정밀손익_20261225.md`): 부제 `오피넷 일별가 · 수급보고 재고보정 정밀`, 태그 `수급보고 정밀`, 판매량 `○○○ L`(입하 ○○○ L e-Biz 일치), 매출 `○○○원`, 재고보정 원가 `○○○원`(매입 ○○○ + 재고보정 −○○○), **순수 유류 차익(VAT 포함) `○○○원`(평균 77.63원/L)**, 공급가 기준 `○○○원`. 유종별 차익 — 경유 ○○○ L `○○○` · 고급 20,762 L `○○○` · 휘발유 94,130 L `○○○` · 등유 5,089 L `○○○`. e-Biz 입금 장려금 `○○○원`(판매장려금 ○○○ + 경쟁력강화 지원장려금 ○○○) 유지, 합계(고정지출 미반영 · 참고) `○○○원`(○○○ + ○○○). 각주 `수급보고 44~49주(경계일 일할) × 오피넷 일별가 · 입하 ○○○L(e-Biz 일치) · 재고보정 완료 · 고정지출 미반영 · 자가사용 748L 원가 포함 · 장려금 VAT 별도 확인 필요`. 카드 `#gonjiamMonthlyPnlCard` 라벨을 `매출 (오피넷 일별가 · VAT 포함)` · `재고보정 원가 (VAT 포함)` · `판매량 (수급보고)` 로 바꾸고 소액 보조줄(`매입 ○○○원 + 재고보정 −○○○원` · `입하 ○○○ L · e‑Biz 일치`)과 유종별 `판매 ○○○ L · 54.39원/L` 을 추가했다(`.gmp-stat-sub`).
- **`gonjiam.connections` `oilreport 수급보고` → `연결됨`**(ok true, 설명 `곤지암셀프 계정 연결됨 · 주간 보고 44~51주 제출 확인`). `defaultGonjiam()` 기본값도 동일하게 수정.
- **`gonjiam.reportHistory` 신설 — 51주차(2026-12-14 ~ 12-20)**: 총 판매 `90,566 L` · 일평균 `12,938 L / 64.7드럼` · 입하 `96,356 L (4차)` · 기초 `91,208 L` · 기말 `96,837 L` · 유종별 판매 휘발유 `30,024` · 고급 `3,382` · 등유 `1,371` · 경유 `55,789 L` (유종별 입하·일평균 드럼·L 포함, 자가사용 161 L 별도, 제출 2026-12-21). `applyLiveGonjiam()` 이 `store.reportHistory` 로 반영하고, 곤지암 모드의 `reportHistoryList()` 가 이를 읽는다 → 현황 탭 `📊 주간 수급보고` 카드가 `51주차 · 일평균 64.7 드럼 · 지난 보고 보기 ›` 로 표시되고, 이력 모달 → 주차 상세(`#reportNoticeModal`)까지 그대로 열린다. 이력이 없을 때는 기존 빈 상태 문구.
- **`renderReportNoticeModal` 유종별 행**: 이력 데이터에 `sales` 가 있으면 `일평균 L` 아래에 `· 판매 30,024 L` 를 함께 표시(돌고래 기존 행은 변화 없음).
- **고정**: `dolgorae` · `marketSignal` 섹션 무수정(diff 확인). 곤지암 화면 금칙어(`전쟁지원금`·`숨김`·`제외`) 0건.
- **첫 실행 튜토리얼 최신화(`#gonjiamTutorialModal`, `initGonjiamTutorial`)**: 단계별 문구를 JS(`GT_OWNER_STEPS`·`GT_OPS_STEPS`)에서 렌더한다. **어머님용 4단계** — ① 홈 화면에 추가 ② 글자 크기 · 탱크 재고(큰 글씨 기본 · 설정에서 보통 전환 · 하이레벨 · 주간 수급보고) ③ 주문 · 입금 계산 ④ 손익 비밀번호 설정(4자리 비밀번호, 기기에만 저장). 4단계 하단 버튼은 **`사용 설명서 보기`(`manual.html` 링크) + `시작하기`**. **동생분용 `?mode=ops` 3단계** — ① 홈 화면에 추가 ② 탱크 재고 · 오피넷 유가 ③ 주문 · 입금 계산. 동생분용 튜토리얼·세팅 문구에 `손익`·`비밀번호`·`장려금`·`잠금` 0건(문구 콘솔 검증). 저장 키는 기존 `ksj_gonjiam_tutorial_v1` 유지(신규 기기 첫 진입 시 자동 표시), 설정 탭 `처음 설정 다시 보기`로 재오픈. 데이터 초기화(`#resetDataBtn`) 시 튜토리얼 키도 지워 다음에 열 때 다시 자동 표시(동생분용 초기화 확인 문구에는 손익 언급 없음).
- **사용 매뉴얼(`manual.html`) 최신화 · 동생분 모드 대응**: 글자 크기(`설정 → 화면 글자 크기`) · 주간 수급보고 51주차 · 하이레벨 실측 · 오피넷 유가 · e-Biz 자동 채움 입금 계산기 · 수급보고 재고보정 정밀 유류 차익(○○○ L · ○○○원 · ○○○원 · ○○○원 · ○○○원) · 손익 비밀번호(FAQ 포함) 안내 추가. 페이지가 `ksj_gonjiam_ops_mode`를 읽어 동생분 보기에서는 손익 관련 항목(`.owner-only`)을 숨기고 3단계 안내·운영용 링크(`gonjiam.html?mode=ops`)를 보여 준다.
- **캐시**: `APP_VERSION = 'v0.1.40'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.40b'(2차 배포 — 튜토리얼·매뉴얼 반영)`, 쿼리 버전 `styles.css?v=39` · `app.js?v=45`.

### v0.1.39 업데이트 (2026-12-25) — 🔒 손익·지출 탭 4자리 PIN 잠금 (돌고래 · ?mode=s · 곤지암)

- **적용 범위**: 돌고래(`index.html`) · 안소현님 전용(`?mode=s`) · 곤지암(`gonjiam.html`) 모두 `손익·지출` 탭(`#tab-profit`)에 적용. 각자 기기에서 최초 직접 설정하며 PIN은 서버·외부로 전송하지 않는다.
- **최초 설정**: PIN이 없는 기기에서 `손익·지출` 탭을 열면 손익·매출·지출 숫자를 숨긴 채(`#tab-profit.pnl-locked`) `🔒 손익 비밀번호 설정` 게이트(큰 숫자 패드 `0~9` · `⌫` · 4칸 도트)가 뜬다. 4자리 입력 → `한 번 더 입력해 주세요` 재입력 → 일치하면 **랜덤 솔트 + SHA-256(salt + pin)** 해시만 `localStorage`에 저장하고 바로 잠금 해제. (평문 PIN 저장 없음 · 순수 JS SHA-256 사용)
- **저장 키 분리**: 돌고래·`?mode=s` → `ksj_pnl_pin_v1` / 곤지암 → `ksj_gonjiam_pnl_pin_v1` (값은 `{v:1, salt, hash, at}`).
- **잠금 동작**: PIN이 설정된 기기에서 `손익·지출` 탭을 열 때마다 숫자 패드가 먼저 뜨고 4자리가 일치해야 내용이 보인다. **다른 탭으로 이동하거나 `visibilitychange`(백그라운드)·`pagehide` 시 자동 재잠금**(`pnlPinUnlocked = false`). 오입력 시 흔들림(`.pnl-shake`) + `비밀번호가 맞지 않아요` + 도트 초기화, 연속 5회 오입력 시 30초 대기(카운트다운).
- **설정 탭 `🔒 손익 비밀번호` 카드 (`#pnlPinCard`)**: 미설정 `아직 설정되지 않았어요` + `설정하기`(손익 탭 설정 게이트로 이동) / 설정됨 `설정됨` + `비밀번호 변경`(현재 4자리 확인 → 새 4자리 2회 입력 모달 `#pnlPinModal`). 안내 문구 `비밀번호는 이 기기에만 저장되며 본인만 알 수 있어요. 잊어버리면 앱 데이터 초기화 후 다시 설정할 수 있어요.`
- **초기화 경로**: 설정 탭 데이터 초기화 버튼(`#resetDataBtn`)을 누르면 손익 비밀번호도 함께 지워 처음 설정 상태로 돌아간다.
- **🎨 곤지암 화면 글자 크기 2모드**: `gonjiam.html` 은 **큰 글씨(`large`)가 기본** (돌고래·`?mode=s` 는 보통). 설정 탭 `🔤 화면 글자 크기` 카드(`#fontSizeCard`)에서 `큰 글씨 (어르신용)` / `보통 (기본)` 을 고르고, 선택값은 곤지암 전용 키 `ksj_gonjiam_font_mode_v1` 에 저장한다. 큰 글씨는 `html.font-large` / `body.font-large` 로 본문·탭·버튼·탱크(7열→4열 재배치)·주문 계산기·손익 숫자·PIN 패드·튜토리얼을 키운다.
- **📊 곤지암 2026년 11월 오피넷 약식 유류 차익**: `data/live.json` `gonjiam.monthlyPnL[2026-11]` — e-Biz 11월 출하 ○○○L × 오피넷 월평균가(경유 1,825 · 휘발유 1,845 · 고급 2,335 · 등유 1,475원/L), 추정매출 `○○○원`, 매입 `○○○원`, 순수 유류 차익(VAT 포함) `○○○원`(평균 71.00원/L) · 공급가 기준 `○○○원`. 아래 `e-Biz 입금 장려금` 별도 항목 — 판매장려금(10월분) `○○○원` + 경쟁력강화 지원장려금 `○○○원` = `○○○원`, 합계(고정지출 미반영·참고) = ○○○ + ○○○ = `○○○원`. 카드 `#gonjiamMonthlyPnlCard` 는 `손익·지출` 탭 안(PIN 잠금 해제 후에만 표시).
- **⚙️ 곤지암 동생분 전용 보기 (`gonjiam.html?mode=ops`)**: 한 번 열면 `ksj_gonjiam_ops_mode='1'` 저장(재실행 유지, `?mode=owner` 해제). 하단 탭이 **3탭**(`현황 · 주문·입금 · 설정`, `.bottom-nav.nav-3`)으로 줄고 `손익·지출` 탭(`#tab-profit`)·설정의 `손익 비밀번호` 카드를 숨긴다(`?tab=profit` → `현황` 폴백). 글자 크기 기본값은 `보통`(설정에서 전환 가능).
- **캐시**: `APP_VERSION = 'v0.1.39'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.39'`, 쿼리 버전 `styles.css?v=37` · `app.js?v=43`.

### v0.1.38 업데이트 (2026-12-25) — ⛽ 곤지암셀프 e-Biz 연동 (여신·채권·출하대기·최근 주문)

- **곤지암 e-Biz(읽기 전용 조회값)**: `data/live.json` `gonjiam.ebiz`(`updated`·`creditLimit`·`arBalance`·`waitAmount`)와 `gonjiam.orders`(최근 주문/배차대기/출하완료 요약 3~5건, 주문번호·배차번호·차량번호 등 민감 식별자 제외)를 추가했다. 2026-12-25 11:06 KST 조회: 채권잔액 `-○○○원` · 출하대기주문 `○○○원`(배차대기 4건·84,000L) · 여신한도는 e-Biz 화면에 표기가 없어 `null`(확인 후 입력 필요).
- **`applyLiveGonjiam()` 확장**: `live.ebiz` → 곤지암 업장 `deposit`(여신한도·채권잔액·출하대기 → 「주문·입금」 입금액 계산기) · `live.orders` → `recentOrders`(「주문·입금」 최근 주문 목록). `creditLimit`이 `null`이면 사용자가 직접 입력한 한도를 덮어쓰지 않는다. 돌고래(`dolgorae`) 섹션·`marketSignal`은 그대로.
- **설정 탭 연결 상태**: 곤지암 `S-OIL e-Biz`를 `연결됨`으로 갱신(`gonjiam.connections`·기본값). `oilreport 수급보고`는 아직 `미연결`.
- **캐시**: `APP_VERSION = 'v0.1.38'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.38'`, 쿼리 버전 `app.js?v=40`.

### v0.1.37 업데이트 (2026-12-25) — 🌍 국제유가 · 가격 신호 카드 (`marketSignal`)

- **현황 탭 `🌍 국제유가 · 가격 신호` 카드 (`#marketSignalCard`)**: `오피넷 주변 유가` 아래·`주간 수급보고` 위에 배치. `data/live.json` 최상위 `marketSignal`을 읽어 ① 헤더 `국제유가 · 가격 신호` + 우측 신호 배지(`▲ 상승 · 확대` 빨강 / `─ 보합 · 유지` 노랑 ・ 회색 / `▼ 하락 · 축소` 파랑) + 부제(`note`, 없으면 `시범 표시 · 1/9 주평 전환 대비`) ② 핵심 숫자 4칸(`WTI` · `브렌트` · `두바이` · `원/달러`, 등락은 한국 주식 색 `+` 빨강 / `−` 파랑, 값이 없으면 `—`) ③ 5축 점수 요약(`총점 −1점` · `유가 0 · 환율 0 · 지정학 +1 · 수급 −1 · 국내 −1` · `목표 재고 2.5~3.0일분`) ④ 한 줄 요약(`summary`) + 주요 근거(`drivers` 최대 3줄) ⑤ 하단 `업데이트 12/25 09:55 · 참고 지표 …`.
- **표시 범위**: 돌고래·안소현(`?mode=s`)·곤지암(`gonjiam.html`) 모두 같은 공통 `marketSignal`을 보여 준다. 곤지암은 부제가 `참고 지표 · …`로 바뀌고 `목표 재고` 칩을 숨긴 참고 지표 전용 표시. `marketSignal`이 없거나 비어 있으면 카드를 통째로 숨긴다(`syncMarketSignal`·`renderMarketSignal`).
- **초기 실데이터(2026-12-25 09:55 KST · 12/24 종가 기준)**: WTI `$80.93`(−0.44%) · 브렌트 `$90.80`(+0.17%) · 두바이 `$81.80`(−3.21%) · 원/달러 `1,335.4원`(−3.5원) → 총점 `−1점`, 신호 `─ 보합 · 유지`, 목표 `2.5~3.0일분`.
- **캐시**: `APP_VERSION = 'v0.1.37'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.37'`, 쿼리 버전 `styles.css?v=34` · `app.js?v=39`.

### v0.1.36 업데이트 (2026-12-25) — 곤지암셀프 전용 진입(`gonjiam.html`·`manual.html`) · 첫 실행 튜토리얼 · 간이 손익

- **곤지암셀프 전용 진입 링크**: `gonjiam.html` (+ `gonjiam-manifest.json` — `short_name` 「김소장 곤지암」, `start_url ./gonjiam.html`, `apple-mobile-web-app-title` 「김소장 곤지암」). 사파리 공유 → 홈 화면에 추가하면 아이콘 이름이 **김소장 곤지암**이고, 열면 항상 **곤지암셀프 업장 + 전쟁지원금 제외 모드(`viewMode='s'`)** 로 바로 열린다. `index.html?station=gonjiam` 도 같다.
- **데이터 완전 분리**: 곤지암 전용 진입은 별도 `localStorage` 키(`kimsojang.gonjiam.v1`)만 쓰고, `data/live.json` 의 **`gonjiam` 섹션**만 읽는다. 돌고래 Worker(`/api/state`·주문 확인·미입금 경고·수급보고 팝업·푸시 구독)는 호출하지 않는다. 기존 `kimsojang.pwa.v1`·`?mode=s`·돌고래 화면은 그대로.
- **실측 반영**: `data/live.json` 에 `gonjiam` 섹션(하이레벨 탱크몬 7탱크 실측·센서 알림 `alerts`·오피넷 유가 `prices`·`connections`)을 추가 — 경유 T1·T2·T3(각 50,000L), 고급 T4(50,000L), 휘발유 T5·T6(각 50,000L), 등유 T7(10,000L). `applyLiveGonjiam()` 이 곤지암 업장에 반영하고, 「재고 입력」으로 직접 수정(`manualAt`)하면 이후 동기화가 덮어쓰지 않는다.
- **탭별 차이**: `현황`(탱크 실측·센서 알림·오피넷 주변 유가, `주간 수급보고` 카드는 「아직 등록된 수급보고가 없어요」 빈 상태), `주문·입금`(미입금 배너·주문 확인 팝업 차단, 계산기는 0원에서 시작하는 곤지암 자체 값), `손익·지출`(돌고래 POS 손익 카드는 DOM에서 제거 — 11월 POS·12월 예정지출 숫자 0건. **이번 달 간이 손익** 카드: 유류 차익·카드수수료·기타 수익 → 예상 순이익, 월 고정지출 기본값 임대료·인건비·기타), `설정`(📘 사용 설명서 — 처음 설정 다시 보기/사용 매뉴얼, 푸시는 준비 중 안내, 곤지암 기준 연결 상태, 화면 테마·앱 정보·데이터 초기화. 돌고래 전용 주문 규칙·시간 카드는 제거).
- **첫 실행 튜토리얼(4단계)**: `gonjiamTutorialModal` — `1/4` 홈 화면에 추가 → `2/4` 탱크 재고 → `3/4` 입금 계산 → `4/4` 지출·손익. 큰 글씨·`건너뛰기`/`다음`/`시작하기`·스와이프, 완료 시 `ksj_gonjiam_tutorial_v1` 저장. 설정 → `처음 설정 다시 보기`로 재오픈.
- **사용 매뉴얼 `manual.html`**: 390px 모바일용 한 페이지 — ① 처음 설치 ② 최초 3분 세팅 체크리스트(여신한도·고정지출·주변 유가) ③ 매일 쓰는 3가지(재고·입금 계산·월 지출) ④ 자주 묻는 질문 ⑤ `gonjiam.html` 바로 열기 버튼.
- **캐시**: `APP_VERSION = 'v0.1.36'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.36'`, 쿼리 버전 `styles.css?v=32` · `app.js?v=38`, `APP_SHELL` 에 `gonjiam.html`·`gonjiam-manifest.json`·`manual.html` 추가.

### v0.1.35 업데이트 (2026-12-25) — 주간 수급보고 요약(일평균 드럼 히어로) · 현황 탭 수급보고 카드 · 주차별 이력 모달

- **`#reportNoticeModal` 재구성**: 상단 배지 `📊 주간 유류 수급보고 완료` + 제목/기간 아래에 **히어로 강조 박스** — `일평균 판매` **`208.6 드럼`**(35px · 굵은 초록), 그 밑에 `41,717 L/일 · 주간 총 입하 10차 (○○○ L)` · `주간 총 판매 ○○○ L (1,460.1 드럼)`. 이어서 **유종별 1주일 요약 표** (`유종 | 입하 (차수·L) | 일평균 드럼` — 경유 `5차 · ○○○ L` / `112.1 Dr`, 휘발유 `4차 · ○○○ L` / `87.2 Dr`, 고급 `1차 · 16,000 L` / `7.4 Dr`, 등유 `0차 · 0 L` / `1.9 Dr`, 각 행 아래 일평균 리터 `22,422 L` 등 보조), 하단 작은 3칸 요약(`기초 91,222 L` · `총 입하 ○○○ L` · `기말 56,218 L`), 메모, `확인 (닫기)` 버튼. 새 필드 `avgDrums`·`avgLiters`·`totalInbound`·`totalSales`·`rows[{fuel,inbound,avg,avgL}]`를 쓰고 v0.1.34 이전 형식(`inbound`, `rows[{fuel,avg}]`)도 그대로 렌더된다.
- **현황 탭 맨 아래 `📊 주간 수급보고` 카드 (`#reportHistCard`)**: 1줄 카드 — `주간 수급보고` / `51주차 · 일평균 208.6 드럼 · 지난 보고 보기 ›`. 탭하면 **`#reportHistoryModal`**(주차별 수급보고 이력, 최신순)이 열리고, 주차를 누르면 그 주의 상세 팝업이 `#reportNoticeModal` 그대로 다시 열린다. 이력에서 다시 연 주차는 닫아도 `ksj_report_dismissed`를 덮어쓰지 않는다.
- **이력 누적 (Worker, 최대 20주)**: KV `report:history` 신설 — `POST /api/admin/set-report-notice` 호출 때마다 같은 `id`면 덮어쓰고(맨 앞으로) 새 `id`면 맨 앞에 추가해 최신순 최대 20건 보관. `null`/`{active:false}`는 팝업(`report:notice`)만 닫고 이력은 유지. `GET /api/state` 응답에 `reportHistory` 배열 추가 + 공개 `GET /api/report-history`.
- **유지**: 4탭(`VOUCHER_TAB_ENABLED = false`), `+빨강/−파랑` 판매량 증감색, `data/live.json`, Worker 시크릿·기존 키·보관증.
- **캐시**: `APP_VERSION = 'v0.1.35'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.35'`, 쿼리 버전 `styles.css?v=30` · `app.js?v=36`, 아이콘 `?v=5`.

### v0.1.34 업데이트 (2026-12-25) — 주간 유류 수급보고 완료 팝업 · 보관증 UI 숨김(4탭) · 판매량 증감색(+빨강/−파랑)

- **주간 유류 수급보고 완료 팝업 (`#reportNoticeModal`)**: Worker `/api/state`의 `reportNotice` (KV `report:notice`)가 있으면 앱을 여는 즉시 모달이 뜬다. 상단 배지 `📊 주간 유류 수급보고 완료`, 제목과 `51주차 · 2026-12-14 ~ 12-20` 기간 줄, 요약(oilreport 제출·검증), 핵심 숫자 3칸(`기초` · `입하` · `기말`), `유종별 일평균 판매` 표, 메모, `확인 (닫기)` 버튼. 닫으면 `localStorage['ksj_report_dismissed']`에 해당 `id`를 저장해 같은 주차는 다시 뜨지 않고, 새 주차 `id`가 오면 다시 자동으로 열린다. `?mode=s`(안소현님 전용 보기)에서도 뜨되 금지 단어(전쟁지원금·지원금 등)는 걸러낸다.
- **보관증 UI 숨김 (코드·API·직원/손님 페이지는 그대로 보존)**: `app.js`의 `var VOUCHER_TAB_ENABLED = false;` 한 줄로 게이팅. 하단 탭바에서 `보관증` 버튼을 제거해 **4탭**(`현황 · 주문·입금 · 손익·지출 · 설정`)으로 균등 정렬(`.bottom-nav.nav-4`)하고, `#tab-voucher` 패널과 설정 탭의 `직원 · PIN 관리`(`#voucherStaffCard`) 카드를 숨긴다. `?tab=voucher`는 `현황` 탭으로 폴백. Worker 보관증 API, `staff.html/js/css`, `coupon.html/js`, `wallet.html/js`, `app.js` 내 보관증 로직은 삭제하지 않았다 — `true`로 바꾸면 즉시 복구된다.
- **일일 판매량 증감색 (한국 주식 관례)**: `일일 판매량 추이` 카드의 `7일 평균 대비` 증감과 `전체 보기 ›` 모달·목록 행의 증감을 **`+` 빨간색 / `−` 파란색**으로 바꿨다(`--market-up: #EF4444` 라이트·`#F87171` 다크, `--market-down: #3B82F6` 라이트·`#60A5FA` 다크).
- **캐시**: `APP_VERSION = 'v0.1.34'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.34'`, 쿼리 버전 `styles.css?v=28` · `app.js?v=35`, 아이콘 `?v=5`.
- **Worker (별도 배포)**: `POST /api/admin/set-report-notice` (`Authorization: Bearer <ADMIN_SECRET>`) 추가 — `null` 또는 `{active:false}`면 삭제, `{id,title,subtitle,period,submittedAt,summary,startStock,inbound,endStock,rows,note}` 저장. `GET /api/state` 응답에 `reportNotice` 필드 추가(없으면 `null`).

### v0.1.33 업데이트 (2026-12-24) — 직원 보관증 발급 완료 화면 공유·저장 버튼 전면 제거

- **단일(1장) 발급 완료 (`staff.html` · `staff.js` · `staff.css`)**: `쿠폰 이미지 공유` · `이미지 저장` · `쿠폰 링크 문자` · `링크 복사` 버튼과 `.issued-actions`·`.issued-sub-row` 마크업/스타일을 삭제했다. 티켓(금액·QR·6자리 코드)과 `직원 확인용` 안내만 남는다.
- **다중(2~9장) 그리드 카드**: 각 카드의 `쿠폰 이미지 공유` · `이미지 저장` 버튼(`.cq-actions`·`data-cq-share`·`data-cq-save`)을 삭제 — 카드에는 금액 · `1/5` 순번 · QR · 6자리 코드만 깔끔하게 표시된다. 그리드 클릭 리스너도 제거.
- **대량(10장+) 묶음 보관증**: `지갑 링크 공유` · `링크 복사` · `링크 문자` 버튼, `wallet.html?batch=` 링크 표시(`#walletLink`·`.wallet-link-url`), `walletLink`/`walletShareText` 로직을 삭제했다. 이제 `보관증 N장 · 총 금액 (단가 × N장)` 요약 + QR·6자리 코드 안내 + 각 보관증의 QR·6자리 코드 그리드만 보여 준다.
- **알림톡 안내 문구**: `pending_approval` 배너를 `알림톡 승인·충전 후 손님 번호로 자동 발송돼요. 번호가 없는 손님께는 위 화면의 QR·6자리 코드를 안내해 주세요.`로 교체하고, `failed` 배너·손님 번호 힌트의 `링크·이미지` 문구도 QR·6자리 코드 안내로 바꿨다.
- **미사용 로직 정리 (`staff.js`)**: `prepareTicketPng` · `makeTicketPng` · `drawTicketCanvas` · `rrPath` · `downloadBlob` · `isMobileDevice` · `canShareFiles` · `shareTicketText` · `shareTicketFiles` · `shareTicketPngFor` · `shareTicketPng` · `saveTicketPngFor` · `saveTicketPng` · `copyText` · `shareText` · `couponLink` · `findIssuedByCode`, PNG 캐시(`pngCacheMap`·`pngCacheKey`·`clearTicketPng`·`cachedTicketPng`), `walletUrl`·`issuedBatchId` 상태와 관련 리스너를 모두 삭제했다.
- **유지**: 금액 3버튼(`30,000원`·`50,000원`·`○○○원`), 장수(매수), `영수증 사진 찍기`(카메라 전용), `손님 휴대폰 번호(선택)`, 상단 `닫기 ✕`, `발급` 탭 재클릭 초기화, `사용`·`관리자 마감` 탭, 손님 전용 `coupon.html`·`wallet.html`, 대표님 앱. Worker·`data/live.json`·기존 보관증·PIN은 변경 없음.
- **캐시**: `APP_VERSION = 'v0.1.33'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.33'`, 쿼리 버전 `staff.css?v=11` · `staff.js?v=15` · `app.js?v=34`, 아이콘 `?v=5`.

### v0.1.32 업데이트 (2026-12-24) — 직원 보관증 결제 금액 3버튼 고정(30,000원 · 50,000원 · ○○○원)

- **금액 3버튼 고정 (`staff.html` · `staff.js` · `staff.css`)**: `1. 결제 금액` 선택을 **`30,000원` · `50,000원` · `○○○원`** 딱 3개 버튼으로 단순화했다. 3열 균등 배치(`grid-template-columns: repeat(3, 1fr)`), 높이 `54px`(`min-height: 54px`), 굵은 글씨(`font-weight: 900` · `16.5px` · `tabular-nums`). 기본 선택값은 기존과 동일하게 **`50,000원`**.
- **직접입력·기타 금액 제거**: `직접입력` 버튼과 `#customAmountWrap` / `#customAmount` 입력칸, `amountCustom` 상태·리스너·CSS(`.custom-amount`, `.custom-amount-inp`)를 완전히 삭제했다. 장수(매수) 스텝퍼(`1장`·`2장`·`5장`·`10장`·`20장`·`직접입력`)와 자동 합계(`50,000원 × 2장 → 총 ○○○원`)는 그대로 유지된다. Worker `POST /api/voucher/issue`, 대표님 앱·지갑(`wallet.html`)·손님 쿠폰(`coupon.html`) 화면은 변경 없음(하위 호환 유지).
- **캐시**: `APP_VERSION = 'v0.1.32'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.32'`, 쿼리 버전 `staff.css?v=10` · `staff.js?v=14` · `app.js?v=33`, 아이콘 `?v=5`.

### v0.1.31 업데이트 (2026-12-24) — 영수증 사진 중복 발행 차단(SHA-256) · 카메라 직찍 1버튼 · 발급 완료 화면 닫기/새 발급 복귀

- **영수증 사진 중복 차단 (Worker v0.1.31)**: `POST /api/voucher/issue`가 업로드된 JPEG 원본 바이트의 **SHA-256(hex)**를 계산해 보관증 레코드에 `receiptHash`로 저장하고, DO `VoucherMutex` 안에서 원자적으로 중복을 검사한다. 이미 다른 보관증(`active`·`used`) 발행에 쓰인 사진이면 **409 `duplicate_receipt`** — 메시지 `이미 다른 보관증 발행에 사용된 영수증 사진이에요. (기존 보관증 123-456 · 2026-12-24 23:40 KST 발행 · 사용 가능)` + `existingVoucher{code, amount, fuel, status, issuedAt, issuedBy, batchId}`를 돌려준다. `cancelled` 보관증은 제외하며, 취소·삭제로 같은 사진의 유효 보관증이 없어지면 해시 인덱스(`rh:<hash>`)가 해제돼 재발행할 수 있다. 다중 발급(`count > 1`)은 한 요청의 모든 코드가 같은 사진을 공유하므로 내부 중복으로 걸리지 않는다. `ocr` 확장 필드(기본 `null`) 자리만 열어 두고 외부 OCR API는 호출하지 않는다. 기존 보관증 데이터는 그대로(신규 발급부터 `receiptHash` 기록).
- **중복 영수증 안내 (`staff.html` · `staff.js` · `staff.css`)**: 409 `duplicate_receipt`를 받으면 사진 카드 안에 빨간 인라인 경고(`이미 사용된 영수증 사진이에요! 방금 찍은 새 영수증으로 다시 올려 주세요. (기존 보관증 000-000 · M/D HH:MM 발행)`)와 토스트를 함께 띄우고, 선택돼 있던 사진을 비워 바로 새 영수증을 찍게 한다.
- **앨범 선택 제거 — 카메라 직찍 1버튼**: `🖼 앨범에서 선택`(`#photoAlbumInput`·`#photoAlbumBtn`·리스너)을 완전히 제거하고 **`📷 영수증 사진 찍기`**(`#photoInput`, `accept="image/*" capture="environment"`, 큰 primary 버튼) 1개만 남겼다. 사진은 직원 폰 앨범에 저장되지 않고 촬영→압축→업로드만 된다.
- **발급 완료 화면 UX**: 발급 완료 영역(1장·2~9장·10장+ 공통) 맨 위 우측에 **`닫기 ✕`**(`#issuedCloseBtn`) 버튼을 추가하고, 맨 아래 `＋ 새 보관증 발급`(`#newIssueBtn`) 버튼은 제거했다. 상단 **`발급` 탭을 다시 누를 때**(이미 발급 탭 + 발급 완료 화면이면)에도 폼을 초기화하고 새 발급 화면으로 바로 돌아간다.
- **캐시**: `APP_VERSION = 'v0.1.31'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.31'`, 쿼리 버전 `staff.css?v=9` · `staff.js?v=13` · `app.js?v=32`, 아이콘 `?v=5`.

### v0.1.30 업데이트 (2026-12-24) — 직원 보관증 2열 그리드 고정 · 헤더 아바타 통일 · 영수증 사진 필수(승인번호 입력 제거)

- **그리드/좌우 토글 제거 (`staff.html` · `staff.js` · `staff.css`)**: 2~9장 발급 완료 화면의 `그리드 | 좌우` 전환 토글(`#issuedLayoutToggle`)과 좌우 슬라이드(carousel) 보기 모드·관련 CSS(`.layout-toggle`, `.issued-grid.row`, `.issued-grid.grid`)를 제거했다. 이제 항상 2열 그리드(`.issued-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }`)로만 내려오고, 요약 배지(`50,000원 × 5장 · 총 ○○○원`) 아래 여백을 12px로 맞췄다. 장별 `쿠폰 이미지 공유`/`이미지 저장`, 1장 단일 발급, 10장+ 묶음 지갑(`wallet.html`), `사용`/`관리자 마감` 기능은 그대로.
- **헤더 아바타 통일 (`staff.html` · `staff.css`)**: 좌측 상단 `S-OIL` 노란 배지를 `icons/header-avatar.png?v=1`(42×42px, 원형·`object-fit: cover`, 골드 테두리 `2px solid #e6c460`, `box-shadow: 0 2px 8px rgba(0,0,0,.22)`)로 교체하고 `.brand` 간격을 `gap: 12px`로 본 앱과 동일하게 맞췄다.
- **`2. 카드 승인번호 뒷 4자리` 입력 제거 → `2. 결제 영수증 사진 (필수)` · `3. 손님 휴대폰 번호 (선택)`**: 승인번호 입력칸·상태·payload를 삭제했다. 영수증 사진은 선택에서 **필수**로 승격 — `📷 영수증 사진 찍기`(`accept="image/*" capture="environment"`)와 `🖼 앨범에서 선택`(`accept="image/*"`) 두 버튼을 제공하고, 사진이 없으면 안내 문구를 띄우고 발급 버튼을 막는다. 서버 오류 `receipt_required`도 토스트로 안내한다.
- **빈 승인 라벨 숨김 (`staff.js` · `app.js`)**: `approvalLast4`가 없으면 `approvalLabel`/`voucherApprovalLabel`이 빈 문자열을 돌려주어 발급 완료 상세·사용 화면·목록·마감 모달에서 `승인 정보 없음`/`정보 없음`을 표시하지 않는다. 값이 있는 옛 보관증은 그대로 `승인 ****1234`로 표시된다.
- **새 홈 화면 아이콘**: `downloads/kimsojang_char_l_megathumb.png`(엄지척을 가장 크게 키운 버전)로 홈 화면 아이콘 9종(`icon-512.png`, `icon-192.png`, `apple-touch-icon.png`, `favicon-32.png`, `icon-maskable-512.png`, `staff-icon-512.png`, `staff-icon-192.png`, `staff-apple-touch-icon.png`, `staff-favicon-32.png`)을 LANCZOS 리사이즈로 교체하고 `scripts/generate_icons.py` 기본 원본도 바꿨다. `icons/header-avatar.png`(원형 얼굴 아바타)는 그대로. 아이콘·`og:image` 캐시버스터를 모두 `?v=5`로 올렸다.
- **캐시**: `APP_VERSION = 'v0.1.30'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.30'`, 쿼리 버전 `staff.css?v=8` · `staff.js?v=12` · `app.js?v=31`, 아이콘 `?v=5`.
- **Worker (v0.1.30)**: `POST /api/voucher/issue`에서 `approvalLast4` 선택화, `photo`/`receiptDataUrl` 필수 검증(400 `receipt_required`). 다중 발급 `receiptRef` 저장 로직은 그대로.

### v0.1.29 업데이트 (2026-12-24) — 헤더 좌측 상단 원형 아바타 + 골드 테두리

- **헤더 아바타 (`index.html` · `styles.css`)**: 좌측 상단 `.brand-icon`을 `icons/header-avatar.png?v=1`로 교체. `downloads/kimsojang_char_l_both.png`에서 얼굴·모자 중심 정사각 크롭(`left=18% · top=6% · right=82% · bottom=70%`, 192×192 LANCZOS)으로 생성한 이미지를 **원형(42×42px, `border-radius: 50%`, `object-fit: cover`)** + **골드 테두리(`border: 2px solid #e6c460`, `box-shadow: 0 2px 8px rgba(0,0,0,.22)`)**로 표시한다. 옆 `김소장`/`돌고래주유소` 텍스트와의 간격은 `gap: 12px`. 기존 앱 아이콘 9종(`icons/icon-*.png`, `apple-touch-icon.png` 등)은 변경 없음.
- **캐시**: `APP_VERSION = 'v0.1.29'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.29'`, 쿼리 버전 `styles.css?v=27` · `app.js?v=30`, `APP_SHELL`에 `icons/header-avatar.png?v=1` 추가.

### v0.1.28 업데이트 (2026-12-24) — 안소현님 전용 보기(`?mode=s`) · 월별 손익 넘겨보기 · 장수(매수)/손님 번호 · 묶음 지갑 · 새 앱 아이콘

- **안소현님 전용 보기 `?mode=s`**: `https://hesse1025-dotcom.github.io/kimsojang-pwa/?mode=s`로 한 번 열면 `localStorage['ksj_view_mode'] = 's'`로 저장돼 **홈 화면 아이콘(기본 URL)으로 다시 열어도 유지**된다(대표님은 `?mode=full`로 해제, 기본값 전체 표시). `mode=s`에서는 `손익·지출` 탭에서 **전쟁지원금·장려금 관련 DOM(통계 카드 `#statWarCard`·`#warRefBox`·판매장려금 행·각주 문구·예정액)을 아예 렌더링하지 않는다**(어느 달을 골라도 동일, 화면·URL에 `숨김`/`전쟁지원금`/`제외` 같은 단어 없음). 순이익 숫자는 그대로이고, 장려금 줄 대신 `유류 차익 · 기타 수익 합계` 한 줄로 합쳐 보여 준다. 다른 탭(현황·주문·입금·보관증·설정)은 동일.
- **`손익·지출` 월별 넘겨보기 (`◀ 2026년 11월 ▶`)**: `data/live.json`의 `dolgorae.monthlyPnL` 배열로 확장(기존 `store.profit` 필드 하위 호환 유지). `2026-11`(확정 — POS 정밀 순이익 `−○○○원`, 전쟁지원금 예상 `○○○원` 그대로), `2026-12`(정산 예정 · 매월 7일 — 확인된 예정 지출 **동양서비스 세차기 수선비 ○○○원 (청구 · 2026-12-24 세금계산서, 공급가 8,097,000 + VAT ○○○)** 반영, 매출·매입·순이익은 `집계 중`으로 표시하고 추정하지 않음). 월을 넘기면 카드 내용·합계·지출 목록이 즉시 전환된다(기본 표시는 최근 확정월 = 2026년 11월).
- **직원 `발급` 화면 (`staff.html`·`staff.js`) — 장수(매수) · 손님 휴대폰 번호(선택)**: `1. 결제 금액` 아래 장수 스텝퍼 `1장(기본)·2장·5장·10장·20장·직접입력(1~50)` + 자동 합계(`50,000원 × 20장 → 총 1,000,000원`). `2. 카드 승인번호 뒷 4자리` → **`3. 손님 휴대폰 번호(선택)`**(010 자동 포맷) → `4. 결제 영수증 사진(선택)` 순서. 발급 완료 화면은 장수에 따라 갈린다 — **1장**: 기존 티켓 그대로, **2~9장**: 기프티콘처럼 개별 초록색 쿠폰 카드(그리드/좌우 전환 + 장별 `쿠폰 이미지 공유`·`이미지 저장`), **10장 이상**: 묶음 지갑 링크(`wallet.html?batch=BATCH_ID`) 표시 + 공유·복사·문자. 손님 번호를 넣으면 발급 후 알림톡 발송 상태(`sent`/`pending_approval`/`failed`)를 한 줄로 안내한다.
- **묶음 지갑 `wallet.html` / `wallet.js` (10장 이상용)**: `wallet.html?batch=BATCH_ID` — PIN 없이 열면 **`보관증 20장 · 남음 20 / 사용 0`** 요약 + 총액·남은 금액, 1장씩 누르면 초록색 쿠폰 + QR 모달(`쿠폰 페이지에서 크게 보기` → `coupon.html?code=…`). 10초 자동 갱신, 공개 API `GET /api/voucher/batch/:batchId`는 공개 필드만 반환.
- **현황 탭 `일일 판매량 추이` — 최근 7일만 + `전체 보기 ›`**: 카드에는 최근 7일치만 표시하고, 카드 오른쪽 `전체 보기 ›` 버튼을 누르면 전체 기간 일일 판매량 모달이 열려 스크롤로 과거 전체 내역을 본다(유종 필터·드럼/리터 기준 그대로).
- **새 앱 아이콘**: `downloads/kimsojang_char_l_both.png`(딥그린 배경 · 아이보리/골드 유니폼 · 모자+가슴 `김소장`)로 `icons/` 9개 파일 전부 교체(LANCZOS, maskable 512 포함) + `scripts/generate_icons.py` 기본 원본 변경. `index.html` 좌측 상단 `S-OIL` 텍스트 배지를 `icons/icon-192.png?v=3`(38px, 둥근 모서리 10px)로 교체하고 두 번째 줄은 현재 업장 이름(`돌고래주유소`)으로 표시. 모든 아이콘 참조 캐시버스터 `?v=3`(staff 아이콘 `?v=2`), `og:image`에도 `?v=3`.
- **캐시**: `APP_VERSION = 'v0.1.28'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.28'`, 쿼리 버전 `styles.css?v=26` · `app.js?v=29` · `staff.css?v=7` · `staff.js?v=11` · `wallet.js?v=1`, `APP_SHELL`에 `wallet.html`·`wallet.js?v=1` 추가(오프라인 폴백도 wallet.html 분기).
- **Worker API (v0.1.28)**: `POST /api/voucher/issue`에 `count`(1~50)·`customerPhone`(선택) 추가, `GET /api/voucher/batch/:batchId` 공개 조회 추가, `SOLAPI_API_KEY`/`SOLAPI_API_SECRET` Worker Secret + `SOLAPI_PFID`·`SOLAPI_TEMPLATE_ID`·`SOLAPI_ENABLED=false` vars. 실제 알림톡 발송·충전은 하지 않음(코드만 준비).

### v0.1.27 업데이트 (2026-12-24) — 보관증 화면 유종 UI 제거

- **직원 화면 (`staff.html` · `staff.js`)**: `발급` 화면의 `2. 유종` 카드(경유·휘발유·금액권 버튼)를 제거하고 `2. 카드 승인번호 뒷 4자리`·`3. 결제 영수증 사진`으로 번호를 다시 매겼다. 발급 완료·사용 조회 티켓(HTML)과 PNG 캔버스 티켓에서 유종 배지를 빼고 금액을 정확히 중앙 정렬(캔버스 높이 512/532 → 488/508), `shareText(v)`는 `○○○원`만( `· 경유` 제거), `오늘 내 내역`·`취소 요청` 요약·`마감 확인` 발급 목록에서도 유종 표시를 뺐다.
- **손님 쿠폰 페이지 (`coupon.html` · `coupon.js`)**: 초록 쿠폰 티켓에서 유종 배지를 제거(금액 아래 바로 QR). QR·금액·6자리 번호·상태 배지·`사용 완료` 도장·발행/사용 시각·`새로고침`은 그대로.
- **대표님 `보관증` 탭 (`index.html` · `app.js`)**: `발급 내역` 카드 금액 옆 유종과 `마감 정산 확인` 모달 승인번호 목록 앞 유종을 제거. `현황` 탭의 탱크별 재고·일일 판매량·주변 유가 유종 표시와 주문 화면은 그대로.
- **하위 호환**: Worker API(`kimsojang-api`)·`data/live.json`·기존 보관증(`075567`·`832440`·`230795` 등)·PIN·`v0.1.23` 설정 탭 구조·`발급`/`사용` 탭 문구·`files`-only 이미지 공유는 변경 없음. `staff.js`는 발급 요청 본문에만 `fuel: 'diesel'`을 내부 기본값으로 보낸다(Worker `VOUCHER_FUELS = ['diesel','gasoline','gift']` 검증 통과용).
- **캐시**: `APP_VERSION = 'v0.1.27'`, `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.27'`, 쿼리 버전 `staff.css?v=6` · `staff.js?v=10` · `coupon.js?v=3` · `styles.css?v=25` · `app.js?v=28`.

### v0.1.26 업데이트 (2026-12-24) — 손님 전용 쿠폰 페이지(`coupon.html`) · 공개 조회 API · 공유 링크/이미지 전송 수정

- **손님 전용 쿠폰 페이지 `coupon.html?code=XXXXXX`**: PIN·로그인 없이 열자마자 S-OIL 초록+노랑 **디지털 유류보관증 티켓**이 화면 중앙에 뜬다 — 금액(큰 글씨)·유종·QR(내부 값은 직원용 `staff.html?code=XXXXXX` 유지)·6자리 번호·상태 배지(`미사용`/`사용 완료`/`취소됨`)·발행 시각·사용 시각·`1회용 · 사용 후 자동 잠금`. 사용 완료된 쿠폰은 빨간 **`사용 완료` 도장**이 뜨고, 미사용인 동안 10초마다 자동 갱신된다(하단 `새로고침` 버튼 1개). 잘못된 번호는 `보관증을 찾을 수 없어요. 6자리 번호를 다시 확인해 주세요.` 안내. 직원 이름·승인번호는 표시하지 않는다.
- **링크 미리보기(카톡)**: `<title>`·`og:title` = `S-OIL 돌고래주유소 디지털 유류보관증`, `og:description` = `주유하실 때 이 화면을 직원에게 보여 주세요. (1회용 · 사용 후 자동 잠금)`, `og:image` = `icons/icon-512.png`.
- **공개 조회 API `GET /api/voucher/public/:code`** (Worker): 인증 없이 6자리 숫자 코드만 조회. 반환은 `code`·`fuel`·`amount`·`status`·`issuedAt`·`usedAt`·`cancelledAt` 공개 필드뿐(직원명·승인번호·영수증·메모·취소요청 절대 미포함). IP/코드 기준 5분 20회 오조회 제한(429).
- **직원 화면 공유 개선 (`staff.js`·`staff.html`)**: 문자·복사에 나가는 링크를 `staff.html?code=…` → **`coupon.html?code=…`** 로 변경(QR 내부 값은 직원용 `staff.html?code=…` 유지). **`쿠폰 이미지 공유`** 는 `navigator.share({ files: [file] })`로 **파일만** 전달해 iOS 카톡/문자가 텍스트만 가져가고 이미지를 버리는 문제를 막았다(`canShare({files})` 미지원 시에만 텍스트 폴백). 보조 버튼 명칭: `이미지 저장` · `쿠폰 링크 문자` · `링크 복사`.
- **캐시**: `sw.js` `CACHE_NAME = 'kimsojang-pwa-v0.1.26'`, APP_SHELL에 `coupon.html`·`coupon.js?v=2`·`qrcode.js?v=1` 추가, `staff.html`은 `staff.js?v=9`.

### v0.1.23 업데이트 (2026-12-24) — 설정 탭 통합 개편

- **하단 5탭 재배치**: `현황 · 주문·입금 · 손익·지출 · 보관증 · 설정` (기존 `규칙·시간` 탭은 설정 탭 안으로 흡수). 예전 `?tab=rules` URL 파라미터와 세션에 남은 `rules` 값은 자동으로 `설정` 탭으로 매핑해 호환 유지.
- **현황 탭 — 매일 보는 것만**: `탱크별 재고` + `일일 판매량 추이` + `오피넷 주변 유가(실시간 API)`. `계정 연결 상태`·`아이폰 푸시 알림` 카드는 현황에서 완전히 빠져 설정 탭으로 이동. 유가 모니터링 타임라인 설명의 군더더기 문구(`가격은 보고만 해요.`) 정리.
- **보관증 탭 — 발급·조회·마감에만**: 보관증 현황 · 마감 정산 · 최근 마감 이력 · `⚠ 취소 요청` 필터 · 발급 내역. `발급자 PIN 관리` 카드는 설정 탭으로 이동.
- **설정 탭 (통합 관리)**: ① 아이폰 푸시 알림(켜기/끄기·테스트 그대로 동작) → ② 계정 연결 상태(탱크몬 · e-Biz · oilreport + **오피넷 API `자동`** — `store.prices.liveApi`일 때 `자동`, 아니면 `확인 중`) → ③ 직원 · PIN 관리(대표님 PIN 잠금 해제 시 6명 PIN 목록·`PIN 초기화` 활성화, 잠겨 있으면 `보관증 탭에서 PIN 잠금을 해제하면 관리할 수 있어요` 한 줄 + `잠금 해제` 버튼 → 보관증 탭 PIN 입력칸으로 이동) → ④ 주문 규칙 · 시간(기존 규칙·시간 탭 카드 전체 이동, `주문 규칙 · 시간` 그룹 제목 추가). 오래된 테스트 안내 footnote 2개 정리.
- **보존**: `flex-column` 고정 셸(하단 탭바 `position: relative; flex: 0 0 auto`, `.wrap` 내부 스크롤) 그대로. Worker·`data/live.json`·대표님 PIN·보관증 데이터 변경 없음. 캐시 버스트: `styles.css?v=24` · `app.js?v=27` · `sw.js` 캐시 `kimsojang-pwa-v0.1.23`.

### v0.1.22 업데이트 (2026-12-24) — 오피넷 실시간 유가 API · 마감 정산 쉬운 문구 · 화면 정리

- **오피넷 실시간 유가 API 연동**: 앱이 `GET https://kimsojang-api.hesse1025.workers.dev/api/opinet/prices`를 우선 호출해 **현황 탭 오피넷 주변 유가 카드**에 서버가 매시간 자동 갱신한 5곳 가격을 표시한다. 시각 라벨 옆에 작은 **`실시간 API`** 배지를 달았고, API 호출이 실패하면 기존 `data/live.json` 유가로 그대로 폴백한다. (Worker는 Cron Trigger `0 * * * *`로 매시간 정각 오피넷 무료 API 5곳을 조회하고 변동이 있으면 즉시 Web Push.)
- **마감 정산 UI — 현장 언어로 교체 (`index.html` 보관증 탭 · `staff.html` 관리자 마감)**: `기간 발행` → **`새로 발행`**(보조 `카드 결제받고 끊어 준 돈 · N건`), `기간 사용` → **`주유 사용`**(보조 `기름 넣고 돌아온 돈 · N건`). 3열 그리드의 **`순증감` 박스는 제거**하고 2열 그리드로 금액을 **20~24px급 굵은 숫자**로 키웠다. 아래 작은 줄에 **`아직 안 쓴 총 잔액: XXX원 (N건)`**, 취소가 있을 때만 `취소 N건 · XXX원`, 집계 구간. 확인 모달·최근 마감 이력·토스트도 같은 용어로 통일(API·저장 구조는 변경 없음).
- **화면 정리(다이어트)**: 현황 탭 `탱크별 재고` 하단 3줄 설명문 삭제, `일일 판매량 추이` 부제를 `14시 기준 · 드럼`으로 축약하고 하단 장문 footnote 삭제, 유가 카드 footnote 삭제. 보관증 탭·staff.html의 반복 시스템 안내 footnote·보조 설명문을 정리(상태 배지·승인번호·금액·잔액·마감 시각·오류·경고는 유지).
- **유가 카드 숫자 확대**: 오피넷 유가 표의 가격 숫자를 16px 굵게 키우고 열 간격을 조정(좁은 화면에서는 미디어쿼리로 축소).
- **레이아웃**: 기존 flex-column 고정 셸(`23ba4d1`) 유지. 캐시 버스트: `styles.css?v=23` · `app.js?v=26` · `staff.css?v=4` · `staff.js?v=7` · `sw.js` 캐시 `kimsojang-pwa-v0.1.22`.

### v0.1.21 업데이트 (2026-12-24) — 관리자 마감 정산 · 주민호·안소현 공동 관리자

- **관리자 정의**: **`주민호`·`안소현`** 두 명만 마감 권한을 가진 공동 관리자다(직원 세션 `isManager:true`). 일반 직원 4명(`박재선`·`김동기`·`천봉진`·`박진석`)은 `발급`·`사용완료`·`취소 요청`만 가능하고 마감 UI가 아예 보이지 않으며, Worker `closing/*` API도 **HTTP 403 `manager_only`**로 막는다. 대표님(owner 세션/`ADMIN_SECRET`)은 기존처럼 마감할 수 있다.
- **Worker API (Durable Object `VoucherMutex` 직렬·원자 처리)**:
  - `GET /api/voucher/closing/preview` — 직전 마감 시각(`lastClosedAt`, 없으면 `null`=처음부터) 초과 ~ 현재(now, KST 기준 시각) 구간의 **기간 발행**(`issued`: 건수·금액·각 건 `code`·`amount`·`issuedBy`·`issuedAt`·`approvalLast4`·`status`), **기간 사용**(`used`: 건수·금액·각 건 `code`·`amount`·`usedBy`·`usedAt`), **기간 취소**(`cancelled`: 건수·금액), **순증감**(`netChange = issuedAmount − usedAmount − cancelledAmount`), **현재 미사용 총잔액**(`currentActiveAmount`·`currentActiveCount`)를 돌려준다.
  - `POST /api/voucher/closing/commit` — `{ note? }`. 서버가 DO 안에서 스냅샷을 `closings`(`c:<id>` 레코드)에 영구 저장한다: `{ id, closedBy, periodStart, periodEnd, issuedCount, issuedAmount, usedCount, usedAmount, cancelledCount, cancelledAmount, netChange, activeBalanceAfter, activeCountAfter, note }`. **`closedBy`는 클라이언트 본문을 무시하고 서버 세션 사용자명으로 강제 기록**한다. 동시에 `lastClosedAt = periodEnd`로 갱신해 다음 마감은 정확히 그 시각 **이후**(`>` 비교)부터 집계하므로 1초도 겹치지 않는다.
  - `GET /api/voucher/closing/history` — 최근 마감 이력(최신순, 최대 50건)과 `lastClosedAt`·`lastClosedBy`.
  - `POST /api/admin/voucher/closing/delete-test` — `ADMIN_SECRET`(secret) 전용. `{ id }`·`{ ids }`·`{ all:true }`로 테스트 마감 레코드를 삭제하고 `lastClosedAt`을 남은 최신 마감 기준으로 되돌린다.
- **대표님 `김소장` 앱 (`index.html`, 보관증 탭)**: 요약 카드 아래 **`마감 정산`** 카드(직전 마감 `MM/DD HH:MM (안소현)` 또는 `아직 마감 기록 없음`, 기간 발행 `+XXX원 (N건)` · 기간 사용 `-XXX원 (N건)` · 순증감 `±XXX원` · 집계 구간 · 미사용 잔액)와 **`마감하기`** 버튼 → 확인 모달(**기간 발행 승인번호 목록** `승인 ****1234`·금액·유종·발행자·시각·상태, 선택 메모) → **`마감 확정`**. 이어 **`최근 마감 이력`** 카드(누가 언제 마감했는지, 구간 `MM/DD HH:MM → MM/DD HH:MM`, 발행/사용/순증감/마감 후 잔액).
- **직원 화면 (`staff.html`)**: 로그인한 사람이 **주민호 또는 안소현**일 때만 상단 모드 전환에 **`관리자 마감`** 탭이 나타나 같은 `미리보기 → 확인 모달 → 마감 확정 → 마감 이력`을 쓸 수 있다. 일반 직원 4명에게는 탭·패널·모달이 숨겨지고, 설령 API를 직접 호출해도 403이다.
- **레이아웃**: 기존 flex-column 고정 셸(하단 5탭 `.bottom-nav`, `23ba4d1`)은 그대로 유지. 캐시 버스트: `styles.css?v=21` · `app.js?v=25` · `staff.css?v=3` · `staff.js?v=6` · `sw.js` 캐시 `kimsojang-pwa-v0.1.21`.

### v0.1.20 업데이트 (2026-12-24) — 결제 증빙 개편 · 취소 요청

- **발급 화면 결제 증빙 개편 (`staff.html`)**: `카드/현금` 토글 없이 **`카드 승인번호 뒷 4자리`**(`inputmode="numeric"`, `maxlength="4"`, 숫자 4자리 정확히)를 **필수**로 받는다. **결제 영수증 사진 1장은 선택(선택 촬영 · 사진 빼기 가능)**으로 바꿔 사진 없이도 발급된다.
- **보관증 레코드에 `approvalLast4` 저장**: 직원 화면(발급 완료 · 조회 · 내 내역)과 대표님 `보관증` 탭 목록에 **`승인 ****1234`** 로 표시한다(옛 보관증은 `승인 정보 없음`). 영수증 사진이 없는 건은 `영수증 없음`으로 표시하고 `영수증 보기` 버튼을 숨긴다. **손님 전달용 쿠폰 티켓(HTML·PNG)에는 승인번호를 넣지 않는다.**
- **직원 `취소 요청`**: 직원은 여전히 직접 취소/삭제할 수 없다. 조회 결과와 오늘 내 내역의 미사용(active) 보관증에 **`취소 요청`** 버튼이 생기고, 사유 칩(`금액 오입력`·`손님 변심`·`중복 발행`·`손님 요청`) 또는 직접 입력(선택) 후 `POST /api/voucher/request-cancel`을 보낸다. 서버가 `cancelRequested:true`, `cancelReason`, `cancelRequestedBy`(세션 직원명 강제), `cancelRequestedAt`을 Durable Object에서 원자적으로 기록하고, 기존 Web Push 헬퍼로 대표님 폰에 **`보관증 취소 요청`** 알림(title `보관증 취소 요청`, url `./?tab=voucher`, tag `voucher-cancel-req`)을 즉시 보낸다.
- **대표님 `보관증` 탭**: 상단 **`⚠ 취소 요청 N건`** 강조 배너 + 상태 필터 `⚠ 취소 요청 N` 칩 + 하단 탭 빨간 점. 취소 요청 건은 빨간 테두리 카드에 **`취소 요청 · 사유 · 요청자 · 시각`**을 표시하고 **`취소 승인`**(기존 `cancel`로 `cancelled` 전환 + `cancelRequested:false` 정리) / **`요청 반려`**(`POST /api/admin/voucher/dismiss-cancel`로 `cancelRequested:false` 복귀) 1터치 버튼을 둔다. 푸시를 누르면 `./?tab=voucher`로 보관증 탭이 바로 열린다.
- **직원 화면 경고**: 취소 요청 중인 보관증을 조회하면 티켓 위에 큰 빨간 배너 **`⚠ 취소 요청 중`**(요청자·시각·사유)을 띄워 실수로 사용완료 처리하지 않게 경고한다. 사용완료 확인창에도 경고 문구가 붙는다.
- **내역/목록**: 직원 `오늘 내 내역`에 `취소요청` 이벤트와 `취소 요청 중` 표시가 추가된다. 대표님 목록에는 `결제 승인 · 승인 ****1234 · 영수증 없음` 메타 줄이 추가된다.
- **iPad/iPhone PWA 하단 탭바 수정 (v0.1.20-2, 2026-12-24 스크롤 중 탭바가 화면 가운데로 뜨는 버그)**: `body`를 flex-column 고정 셸(`height: 100dvh; overflow: hidden`)로 바꾸고, 스크롤은 `.wrap` 내부(`flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain`)에서만 하도록 변경했다. 하단 5탭 `.bottom-nav`는 `position: fixed`를 제거하고 flex 맨 아래 `flex: 0 0 auto` 자식으로 두어 **스크롤 위치와 무관하게 항상 화면 맨 아래에 고정**된다(하단 `env(safe-area-inset-bottom)` 패딩 유지). `html/body`에는 transform·filter·backdrop-filter·will-change·contain을 쓰지 않는다. 탭 전환 시 스크롤 초기화는 `.wrap.scrollTo(0,0)`으로 처리. 캐시: `styles.css?v=20` · `app.js?v=24` · `sw.js` 캐시 `kimsojang-pwa-v0.1.20-2`.

### Worker API 요약

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/health` | 상태 확인 |
| GET | `/api/state` | `pendingOrder`·`unpaidAlert`·`reportNotice` (없으면 `null`)·`reportHistory` (최신순 최대 20주 배열) · **v0.1.106**: `ETag` + `If-None-Match` → **304** |
| GET | `/api/pnl/history` | **v0.1.106(Worker v21)**: 월별 손익 문서. `Authorization: Bearer pn_…`(또는 ADMIN_SECRET) 필수 — 무인증 **401** · `Cache-Control: no-store` |
| GET | `/api/pnl/live` | **v0.1.106(Worker v21)**: `{ok, updatedAt, dolgorae:{monthlyPnL, liveMargin, purchaseCost}, gonjiam:{…}}`. 유효 토큰 필수 — 무인증 **401** |
| POST | `/api/pnl/unlock` | **v0.1.106(Worker v21)**: `{pin, who:'owner'|'안소현'}` — 보관증 PIN 서버 검증(PBKDF2 20,000회 · 5회/15분 `429 retryAfter`) → `pn_…` 토큰(7일) |
| POST | `/api/pnl/lock` | **v0.1.106(Worker v21)**: Bearer `pn_…` 토큰 즉시 폐기 |
| POST | `/api/admin/set-pnl` · `/api/admin/set-pnl-live` | **v0.1.106(Worker v21)**: ADMIN_SECRET — 손익 문서 업로드(≤200KB) · `pnl:live` 부분 병합(월별손익·`liveMargin`·`purchaseCost`) |
| GET | `/api/admin/pnl/meta` · POST `/api/admin/pnl/clear-fails` | **v0.1.106(Worker v21)**: ADMIN_SECRET — 저장 상태 요약 · 손익 실패 잠금 카운터 해제 |
| GET | `/api/report-history` | **공개(v0.1.35)**: 주간 수급보고 이력 배열(`reportHistory`) |
| POST | `/api/push/subscribe` / `/api/push/unsubscribe` | **v0.1.51**: Web Push 구독 등록(`{station?: 'dolgorae'|'gonjiam', subscription}`)·해제. 구버전 `/api/subscribe`·`/api/unsubscribe` 도 같은 처리를 한다(별칭) |
| POST | `/api/push/test` | **v0.1.51**: `{endpoint}` — 등록된 그 기기 한 대에만 테스트 알림 발송(미등록 404 `not_subscribed`) |
| POST | `/api/order-decision` | `approved`(주문하기) / `held`(보류) 저장 |
| POST | `/api/admin/set-order`, `/api/admin/set-alert`, `/api/admin/set-report-notice` | 관리자: 주문안·미입금 경고·주간 수급보고 완료 팝업 설정 (`Authorization: Bearer <ADMIN_SECRET>`) |
| GET | `/api/admin/decision` | 관리자: 사용자 결정 조회 |
| POST | `/api/admin/push` | 관리자: Web Push 발송 (VAPID ES256 + RFC 8291 aes128gcm). **v0.1.51**: `station` 지정 시 그 지점 구독자만, 생략/`all`이면 전체(돌고래+곤지암). `dryRun:true`면 발송 없이 대상 미리보기 |
| GET | `/api/voucher/staff` | 직원 이름 + `pinSet` 여부만 (공개) |
| GET | `/api/voucher/public/:code` | **공개(v0.1.26)**: 손님 쿠폰 페이지용 — 6자리 숫자 코드만, `code`·`fuel`·`amount`·`status`·`issuedAt`·`usedAt`·`cancelledAt` 공개 필드만 반환. IP/코드 5분 20회 오조회 429 |
| GET | `/api/voucher/batch/:batchId` | **공개(v0.1.28)**: 묶음 지갑(`wallet.html?batch=`)용 — `vouchers[{code,amount,status,issuedAt,usedAt,cancelledAt}]` + `summary` + `batchId`. 직원·승인번호·전화번호 미포함. IP/배치 5분 20회 오조회 429 |
| POST | `/api/voucher/staff/set-pin` | 최초 1회 본인 4자리 PIN 설정 + 로그인 토큰 발급 |
| POST | `/api/voucher/staff/login` | 이름 + PIN → 7일 직원 세션 (5회 실패 15분 잠금) |
| POST | `/api/voucher/admin/login` | 대표님 PIN → 7일 admin 세션 |
| POST | `/api/voucher/issue` · `/api/voucher/use` · `/api/voucher/lookup` · `/api/voucher/receipt` | 직원·대표: 발급·사용완료·조회·영수증 (모두 인증 필수, 사용완료는 409 중복 차단). 발급은 `approvalLast4`(숫자 4자리) 필수, `photo`(JPEG base64)는 선택. **v0.1.28**: `count`(1~50, 기본 1)·`customerPhone`(010XXXXXXXX, 선택) 선택 입력 → `vouchers[]`·`batchId`·`smsStatus` 반환 |
| POST | `/api/voucher/request-cancel` | **직원 세션 토큰 전용(v0.1.20)**: `{code, reason}` — active 보관증에 `cancelRequested:true` 기록 + 대표님 폰 Web Push 즉시 발송 |
| GET | `/api/voucher/closing/preview` | **관리자(주민호·안소현) 또는 대표님 전용(v0.1.21)**: 직전 마감 이후 구간의 발행·사용·취소·순증감·현재 미사용 잔액 미리보기. 일반 직원 403 `manager_only` |
| POST | `/api/voucher/closing/commit` | **관리자 또는 대표님 전용(v0.1.21)**: `{note?}` → DO에서 원자적으로 마감 스냅샷 저장(`closedBy` 서버 세션명 강제) + `lastClosedAt=periodEnd` |
| GET | `/api/voucher/closing/history` | **관리자 또는 대표님 전용(v0.1.21)**: 최근 마감 이력(최신순) |
| POST | `/api/admin/voucher/closing/delete-test` | **ADMIN_SECRET(secret) 전용(v0.1.21)**: `{id}`·`{ids}`·`{all:true}` 테스트 마감 레코드 정리 |
| GET | `/api/opinet/prices` | **공개(v0.1.22)**: Worker가 매시간 오피넷 API로 갱신한 5곳 유가(`stations`·`rows`), `updatedAt`·`changedAt`(KST), `source:"opinet-api"`. 앱 유가 카드가 우선 사용 |
| POST | `/api/admin/opinet/refresh` | **ADMIN_SECRET 또는 대표님 admin 세션 전용(v0.1.22)**: 수동 즉시 갱신. `?dryRun=1`이면 푸시 없이 저장·검증만. 변동 감지 시 Web Push `⛽ 주변 유가 변동` 발송 |
| GET | `/api/opinet/nearby?id=A0003912&fuel=gasoline` | **공개(v0.1.22, 보너스)**: 반경 5km `aroundAll.do` 기준 거리 가까운 3곳 + 최저가 2곳(10분 KV 캐시) |
| GET | `/api/voucher/my` | 직원: 오늘 본인 발행·사용·취소요청 내역 |
| GET | `/api/voucher/list` · POST `/api/voucher/cancel` · `/api/voucher/restore` · GET `/api/voucher/staff-list` | 대표님(admin) 전용. list summary에 `cancelRequestedCount`·`cancelRequestedAmount` 포함 |
| POST | `/api/admin/voucher/dismiss-cancel` | **대표님(v0.1.20)**: `{code}` 취소 요청 반려 → `cancelRequested:false` 복귀 |
| POST | `/api/admin/voucher/staff/reset-pin` | 대표님: 직원 PIN 초기화(기존 로그인 토큰 즉시 무효) |
| POST | `/api/admin/voucher/clear-locks` · `/api/admin/voucher/purge` · `/api/admin/voucher/delete` | 대표님: 로그인 실패 잠금 해제 · (테스트용) 전체 삭제 · (v0.1.20, 점검용) `{code}` 1건만 삭제 |

## 아이폰 설치 방법 (사파리)

1. 사파리로 배포 주소를 엽니다(`https://...`).
2. 하단 **공유** 버튼 → **홈 화면에 추가** → **추가**.
3. 홈 화면에 생긴 **김소장** 아이콘을 눌러 독립 앱처럼 실행합니다(상태 표시줄까지 꽉 찬 전체 화면).

> **iOS 26 이상 상단 뿌연 띠 주의:** 아이폰은 홈 화면 추가 시점의 상태바 스타일 설정을 저장합니다. `black-translucent` 시절(구버전)에 추가한 아이콘은 iOS가 상단에 블러 띠를 씌우므로, 홈 화면에서 기존 **김소장** 아이콘을 삭제하고 위 방법으로 다시 추가해야 깔끔한 단색 상태바로 바뀝니다. (아이콘 삭제 시 이 기기에 저장된 테스트 설정값이 함께 지워질 수 있습니다.)

## 데이터 · 보안

- 모든 테스트 데이터와 사용자가 입력한 값(업장 추가, 규칙, 시간 설정, 고정지출, 사전예약)은 **이 기기의 브라우저 `localStorage`에만** 저장됩니다. 실시간 동기화(`data/live.json`)는 돌고래주유소의 운영 수치만 갱신하며, 기기 설정은 덮어쓰지 않습니다.
- 공개 저장소 배포용이므로 **전화번호·계좌번호·사업자등록번호·실제 이메일/비밀번호 등 민감 정보는 포함하지 않았습니다.** 수치(재고·유가는 운영 공개 데이터 · **손익·실시간 마진·사입가는 서버 잠금 뒤(Worker `pnl:*`)에만** 있고 공개 저장소에 없습니다)입니다.
- 실제 계정 로그인·자동 주문·수급보고 제출은 **피클(Pickle AI)**이 연결된 계정으로 수행하며, 주문은 사장님 최종 승인 후에만 실행됩니다. 이 PWA는 저장된 스냅샷과 로컬 계산으로 동작하는 1단계 화면입니다.
- S-OIL 명칭·브랜드 색상은 데모 목적이며 S-OIL의 공식 앱이 아닙니다.
