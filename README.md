# 김소장 — S-OIL 주유소 범용 관리 PWA

「김소장 — S-OIL 주유소 범용 관리 시스템」의 **1단계 독립 PWA 웹앱**입니다.
아이폰 사파리에서 열어 **공유 → 홈 화면에 추가**하면 독립 앱처럼 설치되어 테스트할 수 있습니다.
향후 어머님(곤지암 셀프 S-OIL 주유소)과 다른 S-OIL 사장님들도 쓸 수 있도록 **멀티 업장 전환 구조**를 갖췄습니다.

## 구성 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | iOS PWA 메타태그(`apple-mobile-web-app-capable`, `viewport-fit=cover`, `apple-touch-icon`, `theme-color` — 상태바 스타일 메타는 두지 않음: iOS 26+ 상단 블러 방지), 4개 탭 화면, 업장 선택/추가/사전예약/재고 입력 모달 |
| `styles.css` | 세이프 에어리어 대응, 상단 업장 선택 배너, 하단 고정 4탭 네비게이션, 라이트/다크 모드, 한 줄 7열 2D 세로형 탱크 게이지(T3 고급은 `#DC2626`) |
| `app.js` | 멀티 업장 데이터(돌고래주유소 실시간 동기화 + 곤지암 셀프 샘플 템플릿 + 새 주유소 추가/사전예약), 4개 탭 로직, `localStorage` 저장, `data/live.json` 자동 동기화(실행 시·`visibilitychange` 시·↻ 버튼) |
| `data/live.json` | 돌고래주유소 실시간 운영 데이터(하이레벨 탱크 재고·일평균·일일 판매량 기록 `dailySalesHistory`·오피넷 유가·e-Biz 여신/입금·최근 주문·연결 상태·`syncedAt`). 서비스 워커가 캐시하지 않는 network-only 파일 |
| `manifest.json` | 설치 가능한 PWA 매니페스트 (상대 경로) |
| `sw.js` | 오프라인 캐싱 서비스 워커 (상대 경로). `data/live.json` 은 캐시하지 않고 네트워크에서만 가져옴. Web Push `push`·`notificationclick` 리스너 포함 (v0.1.14) |
| `icons/icon-192.png`, `icons/icon-512.png`, `icons/apple-touch-icon.png`, `icons/favicon-32.png`, `icons/icon-maskable-512.png` | '김소장' 3D 캐릭터 마스코트 앱 아이콘 (Lanczos 리사이즈·언샤프 보정) |
| `scripts/generate_icons.py` | 아이콘 재생성 스크립트 (`python3 scripts/generate_icons.py [원본 마스코트 PNG]`) |

## 4개 탭

1. **현황** — T1~T7 탱크별 재고 한 줄 7열 2D 세로 게이지, 유종별 합계와 잔여일수, ↻ 실시간 동기화 버튼과 상태 배지, **일일 판매량 추이**(v0.1.17~18 — 14:00→14:00 24시간 순출고 막대 차트 + 7일 일평균 점선, 유종 필터 전체/경유/휘발유/고급/등유, 최근 일일 판매량·7일 누적·일평균·최고 판매일 요약, 최신순 일자별 목록 — **v0.1.18부터 드럼(1드럼=200L) 우선·리터 보조 표시**), 오피넷 주변 유가 비교(최저가 표시), 계정 연결 상태, 아이폰 푸시 알림.
2. **주문·입금** — 매일 확인·입력하는 입금액 계산기(`채권잔액 + max(0, 출하대기 − 여신한도)`), 최근 주문·입고 대조.
3. **손익·지출** — 2026년 11월 POS 정밀 손익(순판매 ○○○L / 17.09억, 재고보정 정밀 순이익 −○○○원, 전쟁지원금 ○○○원 별도 참고), POS 정밀 ↔ 오피넷 공식 전환, 월 고정지출 편집·`localStorage` 저장.
4. **규칙·시간** — 업장 시간 설정에 따라 갱신되는 매일 자동 스케줄 타임라인(05·07·11·14시 재고 확인, 06시 입고, 유가 모니터링, 10:42 메일 확인, 18시 주문 마감), 매주 수급보고·매월 7일 손익·급여일, 업장 시간 설정, 자동주문 규칙(경유·휘발유 기본 28,000L / 고급 하한 3,000L·40·60·80·100드럼 / 등유 하한 2,000L·경유 20,000L + 등유 8,000L 세트 / 주말·금요일 규칙), 자동화 연동 4단계 안내, 화면 테마, 데이터 초기화.

## 멀티 업장

- **돌고래주유소** — `data/live.json` 에서 실시간으로 동기화되는 기본 업장(실측 데이터). 앱 실행 시와 백그라운드에서 돌아올 때, ↻ 버튼을 누를 때 자동으로 최신 값을 불러옵니다.
- **곤지암 셀프 S-OIL** — 4탱크 샘플/입력 가능 템플릿. '재고 입력'으로 수치를 바꿔 볼 수 있습니다.
- **새 주유소 추가 · 사전예약** — 상단 업장 배너 → '업장 전환' → '＋ 새 주유소 추가 · 사전예약'. 새 업장은 7탱크 또는 4탱크 템플릿으로 만들고, 사전예약은 이 기기에만 저장됩니다(테스트 단계, 서버 전송 없음).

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
- **아이폰 푸시 알림**: 현황 탭 최하단 `아이폰 푸시 알림` 카드에서 `알림 켜기` → iOS 권한 허용 → `pushManager.subscribe` → `POST /api/subscribe`. 홈 화면에 추가한 PWA에서 열어야 하며, 일반 사파리 탭에서는 `공유 → 홈 화면에 추가 후 열어 주세요` 안내가 표시됩니다. `테스트 알림 보내기`로 로컬 알림을 확인할 수 있습니다.
- **미입금 경고 배너**: 돌고래주유소 필요 입금액(`채권잔액 + max(0, 출하대기 − 여신한도)`)이 0원보다 크거나 서버 `unpaidAlert`가 활성이면 상단에 빨간 배너 `입금 필요: XX,XXX,XXX원 · 18:00 전`을 표시하고, 누르면 주문·입금 탭 요금 계산기로 이동합니다.
- **주문 확인·수정 팝업**: `?action=order-confirm` 파라미터나 상단 `오늘 주문 확인 대기` 배너를 누르면 열립니다. 입고 예정일·현재 재고 요약·유종별 체크박스와 수량(28,000L / 20,000L / 직접 입력)·입금액 요약을 보여주고, 하단 좌우 2칸 버튼 **`보류`** / **`주문하기`**(아이콘 없음)로 `POST /api/order-decision`에 결정을 보냅니다.
- **주문 후 필요 입금액 계산 (v0.1.16)**: 팝업의 `필요 입금액(주문 후)`은 선택한 유종·수량의 **신규 주문 합계**를 그대로 보여주던 오류를 고쳐 **`채권잔액 + max(0, (출하대기주문 + 신규 주문 합계) − 여신한도)`**로 계산합니다. 위 줄에 `신규 주문 합계`, 아래 작은 글씨에 `채권잔액 · 출하대기 · 신규 주문 − 여신한도` 산출 근거를 함께 표시하고, 체크·수량을 바꿀 때마다 실시간 다시 계산합니다. 여신 한도가 아직 0이거나 단가가 없는 유종은 서버 `expectedDeposit`으로 폴백합니다.
- **실시간 자동 팝업 (v0.1.15)**: 홈 화면 아이콘으로 앱을 그냥 열어도 `/api/state`의 `pendingOrder`가 `pending`이면 주문 확인 팝업이 자동으로 뜹니다. 10초 주기(화면이 보일 때)로 확인하고 `visibilitychange`·`focus`·`online`·↻ 버튼에서도 즉시 확인합니다. 닫기(×)로 닫은 주문은 그 세션 동안만 자동 재오픈을 막고, 배너를 누르면 언제든 다시 열립니다. 주문이 없거나 `held`/`approved`/`completed`로 바뀌면 열려 있던 팝업을 자동으로 닫습니다.

### Worker API 요약

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET | `/api/health` | 상태 확인 |
| GET | `/api/state` | `pendingOrder`·`unpaidAlert` |
| POST | `/api/subscribe` / `/api/unsubscribe` | Web Push 구독 등록·해제 |
| POST | `/api/order-decision` | `approved`(주문하기) / `held`(보류) 저장 |
| POST | `/api/admin/set-order`, `/api/admin/set-alert` | 관리자: 주문안·미입금 경고 설정 (`Authorization: Bearer <ADMIN_SECRET>`) |
| GET | `/api/admin/decision` | 관리자: 사용자 결정 조회 |
| POST | `/api/admin/push` | 관리자: Web Push 발송 (VAPID ES256 + RFC 8291 aes128gcm) |

## 아이폰 설치 방법 (사파리)

1. 사파리로 배포 주소를 엽니다(`https://...`).
2. 하단 **공유** 버튼 → **홈 화면에 추가** → **추가**.
3. 홈 화면에 생긴 **김소장** 아이콘을 눌러 독립 앱처럼 실행합니다(상태 표시줄까지 꽉 찬 전체 화면).

> **iOS 26 이상 상단 뿌연 띠 주의:** 아이폰은 홈 화면 추가 시점의 상태바 스타일 설정을 저장합니다. `black-translucent` 시절(구버전)에 추가한 아이콘은 iOS가 상단에 블러 띠를 씌우므로, 홈 화면에서 기존 **김소장** 아이콘을 삭제하고 위 방법으로 다시 추가해야 깔끔한 단색 상태바로 바뀝니다. (아이콘 삭제 시 이 기기에 저장된 테스트 설정값이 함께 지워질 수 있습니다.)

## 데이터 · 보안

- 모든 테스트 데이터와 사용자가 입력한 값(업장 추가, 규칙, 시간 설정, 고정지출, 사전예약)은 **이 기기의 브라우저 `localStorage`에만** 저장됩니다. 실시간 동기화(`data/live.json`)는 돌고래주유소의 운영 수치만 갱신하며, 기기 설정은 덮어쓰지 않습니다.
- 공개 저장소 배포용이므로 **전화번호·계좌번호·사업자등록번호·실제 이메일/비밀번호 등 민감 정보는 포함하지 않았습니다.** 수치(재고·유가·11월 POS 요약)는 테스트용 스냅샷입니다.
- 실제 계정 로그인·자동 주문·수급보고 제출은 **피클(Pickle AI)**이 연결된 계정으로 수행하며, 주문은 사장님 최종 승인 후에만 실행됩니다. 이 PWA는 저장된 스냅샷과 로컬 계산으로 동작하는 1단계 화면입니다.
- S-OIL 명칭·브랜드 색상은 데모 목적이며 S-OIL의 공식 앱이 아닙니다.
