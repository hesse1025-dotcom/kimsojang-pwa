/* 김소장 AI PWA 서비스 워커 — 오프라인 캐싱 (모든 경로 상대 경로)
   GitHub Pages 서브패스(/kimsojang-pwa/)에서도 그대로 동작합니다.
   v0.1.71 무인 자동 업데이트:
   - install: skipWaiting() / activate: 옛 캐시 삭제 + clients.claim()
   - 페이지 이동(HTML) · app.js · styles.css · data/live.json: network-first(cache: 'no-store') → 오프라인일 때만 캐시 폴백
   - 아이콘 · 매니페스트 등 정적 파일: cache-first (속도 유지)
   - v0.1.106: 월별 손익 파일(data/pnl_history_2026.json) 삭제 — 손익은 Worker /api/pnl/history (잠금 해제 뒤에만 조회)
   - 버전별 캐시 이력 나열은 CHANGELOG.md 로 이동 (v0.1.106)
   - v0.1.107: 손익 잠금 게이트를 4자리 PIN 전용으로 정리(동그라미 8→4개 · 문구 '보관증 비밀번호 4자리를 입력해 주세요' · 4번째 숫자 입력 시 자동 제출 · 확인 버튼 제거)
   - v0.1.108: 탱크 간 이송(transferDetected) 감지 중 낮 축하 팝업 보류 · '이송 제외' 칩 · 금일 판매량 카드에 ▲ 어제 돌파 조용한 배지 칩(돌고래+곤지암)
   - v0.1.109: 오늘 주문 확인 모달 개편 — 경유·무연 1대(28,000L) 기준 차량 칸 분리(번호 라벨 없음 · 상단 '4대 · 112,000L' · −/+차) · 고급 8/12/16/20k · 등유 4/8/12/16k 원터치 칩 · 상단 총 주문 대수 / 하단 합계 (N대 · XX,000L)
   - v0.1.110: 금일 판매량 카드의 기간/기준 시각 줄(#intradayPeriod)과 '이송 제외'/'진행 중' 칩(#intradayChip) 제거 — ▲ 어제 돌파 배지 칩만 유지 · 탱크 이송 자동 차감(transferDetected)·낮 축하 보류는 뒷단 유지
   - v0.1.111: 🎨 김소장 새 3D 캐릭터 전면 교체 — 앱의 모든 캐릭터 이미지(공용·돌고래 아이콘 전체 · 헤더 아바타 · 어워드 팝업 캐릭터 3종)를 새 캐릭터로 재생성(오른쪽 아래 4각 별 워터마크 제거) · 공용 아이콘 ?v=7 · 돌고래 아이콘 ?v=2 · header-avatar ?v=3 · manifest.json?v=7 · gonjiam-manifest.json?v=5
   - v0.1.112: ↩️ 곤지암(공용) 캐릭터 복원 — 공용 아이콘 7종(icon-512·192 · icon-maskable-512·192 · apple-touch-icon · favicon-32 · header-avatar)을 v0.1.111 이전 캐릭터로 되돌림 · 돌고래 전용(dolgorae-* 7종 · ksj-char-* 3종)은 새 캐릭터 유지 · 곤지암 어워드 팝업은 복원된 header-avatar · 공용 아이콘 ?v=8 · header-avatar ?v=4 · gonjiam-manifest.json?v=6
   - v0.1.113: 🔒 곤지암 어머님 전용 손익 PIN 분리(Worker v23) — gonjiam.html(?mode=ops 제외)은 who:'gonjiam' · 토큰 키 ksj_pnl_token_gonjiam_v1 분리 · /api/pnl/status?who=gonjiam 확인 후 미설정이면 어르신용 큰 글씨 최초 설정(4자리 두 번 확인 → setup-gonjiam-pin → 즉시 해제) · 설정은 '어머님 비밀번호 4자리를 입력해 주세요' · 설정 탭 안내 한 줄 · index.html(돌고래)·?mode=s(안소현) 기존 유지 · 캐릭터 분기 유지
   - v0.1.114: 📊 돌고래 2026년 12월 손익 잠정 반영 — pnl:history(dolgorae)에 2026-12 'POS 잠정' 항목 추가 · 월별 손익 카드의 2026-11 하드코딩(finalNetProfit·POS 정밀 문구)을 일반화해 12월 잠정(finalNetProfit 1,542,502원) 표시 · 잠정 배지(tag-warn 'POS 잠정') + 안내 배너(#pnlHistProv — S-OIL e-Biz 최종 공급가(월평가격)·판매장려금·전쟁지원금·일부 수선비 미반영, 1/7 정산 후 확정 예정) · 곤지암·11월 확정 수치·data/live.json 무변경
   - v0.1.115: 🧾 돌고래 POS 실측 연동(Worker v24) — 현황 탭 맨 위 '12월 31일 실매출' 카드(POS 실측 뱃지 · 큰 숫자 · 얇은 결제 비중 바, PIN 토큰 있을 때만) · 손익·지출 탭 월 손익 카드에 'POS 실측' 뱃지 + '외상 거래처 · 세금계산서 (6곳)' 카드(합계·거래처 6곳·CSV 받기) · Worker 비공개 KV(pos:dolgorae:202612) /api/pos-summary(pnl PIN 토큰 필요 · 무인증 401) · 기존 4탭·탱크 그림·곤지암(1줄도 미수정)·data/live.json 무변경
   - v0.1.116: 🧾 돌고래 POS 전용 탭(#tab-pos · 하단 5탭: 현황 | 주문·입금 | POS | 손익·지출 | 설정) — v0.1.115에서 현황·손익·지출 탭에 얹었던 POS 카드 2장을 POS 탭으로 옮기고 원복 · 월 실매출(18.86억 원)·결제 수단 비중·유종별 판매량·카드사·제휴 결제·외상 거래처·세금계산서(6곳·CSV) 5카드 · 상단 `마감 31/31일 · 후방포스 마감 데이터` 배지(실시간 아님) · 손익 PIN 잠금(7일 pn_ 토큰) 세션 공유(잠금이면 `손익 PIN으로 열기` 안내만) · 곤지암·?mode=ops 에서 POS 탭 숨김(4탭) · gonjiam.html·data/live.json 무변경
   - v0.1.117: 📊 POS 탭 [일별 | 월별] 세그먼트(기본 일별) — 일별: `< 2026년 12월 31일 (목) >` 날짜 네비(최신 마감일 자동 시작 · 하루씩 이동 · 월 경계는 이전/다음 달 자동 조회, 404면 현재 달 유지+안내) · 메인 카드 `12월 31일 일매출 7,064만 원 · 40,145 L · 965건 · 셀프 100%` · `12월 누적 18.86억 원 · 1,056,606 L`(누르면 월별) · 최근 7영업일 미니 막대(눌러서 날짜 이동) · 월별: `< 2026년 12월 >` 화살표로 달 이동(GET ?station=dolgorae&month=YYYYMM · 메모리 Map 캐시 · 404면 `YYYY년 MM월 자료가 아직 없어요` 빈 상태) · 기존 5카드 그대로 · gonjiam.html·data/live.json 무변경
   - v0.1.118: 🔍 iOS Safari 더블탭 확대 방지 — viewport `maximum-scale=1.0, user-scalable=no`(viewport-fit=cover 유지) · `html, body` 및 `button, a, [role="button"]` 에 `touch-action: manipulation`(◀ / ▶ 날짜·월 화살표 연타 확대 방지, 세로 스크롤·핀치줌 유지) · POS 안내 줄 중복 문구 정리(`실시간이 아니에요 · 매일 영업 마감 뒤 받은 후방포스 데이터예요`) · gonjiam.html·data/live.json 무변경
   - v0.1.119: 🧾 POS 탭 일별 보기에서도 세부 카드 4개(결제 수단 비중 · 유종별 판매량 · 카드사·제휴 결제 · 외상 거래처·세금계산서 + CSV 받기)를 일매출·7일 막대 아래에 그대로 표시 · 그 앞에 작은 구분 헤더 `{M}월 월간 세부 내역` + 오른쪽 `월 합계 기준`(일별 데이터와 구분 · 값은 그 달 전체 합계) · 월별 보기에서는 헤더 숨김 · 월 실매출 히어로 카드는 월별 보기 전용 유지 · gonjiam.html·data/live.json 무변경
   - v0.1.120: 🧾 POS 탭 `일별` 보기 — 그 날에 v0.4 일별 세부(`by_oil`·`by_payment`·`payment_partners`·`credit_customers`)가 있으면 그날그날 하루치 `결제 수단 비중 · 유종별 판매량 · 카드사·제휴 결제 · 외상 거래처` 4카드가 날짜에 맞춰 바뀐다 · 구분 헤더 `{M}월 {D}일 세부 내역` + 배지 `일별 실측` · 카드사 0건 `이 날 카드사·제휴 내역이 없어요` · 외상 0건 `이 날 외상 거래가 없어요`(자체 0006 별도 안내 · CSV 문구 `{M}월 세금계산서 CSV 받기`) · v0.3 구버전(필드 없음)은 `월간 세부 내역 · 월 합계 기준` 폴백 · 월별 보기 그대로 · gonjiam.html·data/live.json 무변경
   - v0.1.121: 💰 12월 손익 전쟁지원금 합산 표시 — 돌고래 대표님 보기(pnl:history 2026-12 `warSupportEst` 28,815,180원)에서 히어로를 `전쟁지원금 포함 합계 +30,357,682원`(약 +3,036만 원)으로 크게 보여 주고 바로 아래 구분 내역 줄 `순이익 (별도) +154만 원` · `전쟁지원금 예상 (12/30 출하 기준) +2,882만 원` · ?mode=s 전용 보기에서는 합산하지 않고 순이익만(금지어 0건) · 잠정 설명문 3곳 제거("복잡한 말들은 빼" — 상단 잠정 배너 `#pnlHistProv` · 표 중간 `잠정 — 미반영` 줄 · 하단 각주 `#pnlHistNote`) · 곤지암 어머님 기본 진입(gonjiam.html) `?mode=s` 강제 해제로 지원장려금·판매장려금 표시(명시적 `?mode=s`·`?mode=ops`는 기존처럼 숨김) · data/live.json 무변경
   - v0.1.122: 💰 10~12월 전쟁지원금 합산 통일 — 전쟁지원금(확정 `warSupport` 우선 · 없으면 예상 `warSupportEst`)이 있는 모든 달의 히어로·월별 막대·상세 표를 `전쟁지원금 포함 합계`로 통일(pnlHistWar 단일 규칙) · 히어로 바로 아래 구분 줄 `순이익(지출 전 순이익) / 전쟁지원금(지원장려금)` · 돌고래 10월 `+77,336,883원` · 11월 `+25,929,350원` · 12월 `+30,357,682원` · 곤지암 10월 `+29,446,848원` · 11월 `+19,991,075원` · 상세 표에 `전쟁지원금(지원장려금) 포함 합계` total 행 · 1~9월(war 0) 기존 그대로 · `?mode=s` 합산 금지(금지어 0건) · `?mode=ops` 숨김 유지 · data/live.json 무변경
  캐시 v0.1.122 (2027-01-02 💰 10~12월 전쟁지원금 포함 합계 통일 + 구분 줄 · app.js?v=135 · styles.css?v=105 · 서버 Worker v25)
  캐시 v0.1.121 (2027-01-02 💰 12월 손익 전쟁지원금 포함 합계 + 구분 내역 줄 · 곤지암 어머님 지원장려금 표시 · app.js?v=134 · styles.css?v=105 · 서버 Worker v25)
  캐시 v0.1.120 (2027-01-02 🧾 POS 일별 세부 실측 연동 · v0.4 dayObj by_oil/by_payment/payment_partners/credit_customers · app.js?v=133 · styles.css?v=104 · 서버 Worker v25)
  캐시 v0.1.119 (2027-01-02 🧾 POS 일별 보기에 세부 카드 4개 표시 · 월 합계 기준 헤더 · app.js?v=132 · styles.css?v=103 · 서버 Worker v25)
  캐시 v0.1.118 (2027-01-02 🔍 더블탭 확대 방지 · POS 안내 문구 정리 · app.js?v=131 · styles.css?v=102 · 서버 Worker v25)
  캐시 v0.1.117 (2027-01-02 📊 POS 탭 일별/월별 분리 · app.js?v=130 · styles.css?v=101 · 서버 Worker v25)
   캐시 v0.1.116 (2027-01-02 🧾 돌고래 POS 전용 탭 신설 · app.js?v=129 · styles.css?v=100 · 서버 Worker v24)
   캐시 v0.1.115 (2027-01-02 🧾 돌고래 POS 실측 카드 2장 추가 · app.js?v=128 · styles.css?v=99 · 서버 Worker v24)
   캐시 v0.1.114 (2027-01-01 📊 돌고래 12월 손익 잠정 반영 · app.js?v=127 · styles.css?v=98 · 서버 Worker v23)
   캐시 v0.1.113 (2027-01-01 🔒 곤지암 어머님 전용 손익 PIN 분리 · app.js?v=126 · styles.css?v=97 · 서버 Worker v23)
   캐시 v0.1.112 (2026-12-31 ↩️ 곤지암 공용 캐릭터 복원 · app.js?v=125 · styles.css?v=96 · 서버 Worker v22)
   캐시 v0.1.111 (2026-12-31 🎨 김소장 새 캐릭터 전면 교체 · app.js?v=124 · styles.css?v=95 · 서버 Worker v22)
   캐시 v0.1.110 (2026-12-30 🧹 금일 판매량 기간줄·이송칩 제거 · app.js?v=123 · styles.css?v=94 · 서버 Worker v22)
   v0.1.72 푸시 클릭 팝업 수정:
   - notificationclick: 이미 열린 같은 출처 창에 postMessage({ type: 'kimsojang-open-url', url }) 를 먼저 보내
     앱(app.js)이 ?action=price-advice 팝업 · 주문 확인 · 업무지시 탭을 바로 처리한다.
     (iOS 홈 화면 PWA(Safari)는 WindowClient.navigate() 가 지원되지 않거나 조용히 실패해 앱만 열리던 버그)
   - navigate(targetUrl) 는 index.html ↔ gonjiam.html 처럼 페이지 자체가 다를 때만 시도하고, 열린 창이 없을 때는 기존대로 openWindow(targetUrl)
*/

'use strict';

var CACHE_NAME = 'kimsojang-pwa-v0.1.122';
var APP_SHELL = [
  './',
  './index.html',
  './gonjiam.html',
  './gonjiam-manifest.json?v=6',
  './gonjiam-manifest.json',
  './manual.html',
  './styles.css?v=105',
  './app.js?v=135',
  './manifest.json?v=7',
  './manifest.json',
  // 공용(곤지암) — v0.1.112 이전 캐릭터 복원 (v0.1.111 이전으로 되돌림)
  './icons/header-avatar.png?v=4',
  './icons/header-avatar.png',
  './icons/apple-touch-icon.png?v=8',
  './icons/favicon-32.png?v=8',
  './icons/icon-192.png?v=8',
  './icons/icon-512.png?v=8',
  './icons/icon-maskable-512.png?v=8',
  './icons/icon-maskable-192.png?v=8',
  // 돌고래주유소 전용 새 캐릭터 (v0.1.111 교체)
  './icons/dolgorae-header-avatar.png?v=2',
  './icons/dolgorae-apple-touch-icon.png?v=2',
  './icons/dolgorae-favicon-32.png?v=2',
  './icons/dolgorae-icon-192.png?v=2',
  './icons/dolgorae-icon-512.png?v=2',
  './icons/dolgorae-icon-maskable-512.png?v=2',
  './icons/dolgorae-icon-maskable-192.png?v=2',
  './icons/ksj-char-green-wink.png?v=2',
  './icons/ksj-char-yellow-gauge.png?v=2',
  './icons/ksj-char-mint-thumb.png?v=2',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon-maskable-192.png',
  './icons/dolgorae-header-avatar.png',
  './icons/dolgorae-apple-touch-icon.png',
  './icons/dolgorae-favicon-32.png',
  './icons/dolgorae-icon-192.png',
  './icons/dolgorae-icon-512.png',
  './icons/dolgorae-icon-maskable-512.png',
  './icons/dolgorae-icon-maskable-192.png',
  './icons/ksj-char-green-wink.png',
  './icons/ksj-char-yellow-gauge.png',
  './icons/ksj-char-mint-thumb.png'
];

// 캐시 키에서 쿼리스트링(?t=...)을 뺀 정규 URL — data/live.json?t=... 처럼 매번 달라지는 요청도 같은 캐시에 넣고 찾기 위해
function canonicalKey(url) {
  return url.origin + url.pathname;
}

function putInCache(cacheKey, res) {
  var copy;
  try { copy = res.clone(); } catch (err) { return Promise.resolve(); }
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.put(cacheKey, copy);
  }).catch(function () {});
}

// network-first: 항상 신선한 네트워크(cache: 'no-store') → 성공하면 캐시 갱신 → 오프라인(네트워크 실패)일 때만 캐시 폴백
// markOffline: 캐시 폴백 응답에 X-KSJ-Cache: hit 헤더를 붙인다 (data/live.json — 앱이 오프라인 상태로 표시하도록)
function networkFirst(event, req, cacheKey, offlineFallbackKey, markOffline) {
  // navigate 요청은 new Request(req, init)가 불가하므로 URL로 새 GET 요청을 만든다
  event.respondWith(
    fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var p = putInCache(cacheKey, res);
        try { event.waitUntil(p); } catch (err) { /* ignore */ }
      }
      return res;
    }).catch(function (err) {
      return caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(cacheKey, { ignoreSearch: true }).then(function (cached) {
          if (cached && markOffline) {
            var headers = new Headers(cached.headers);
            headers.set('X-KSJ-Cache', 'hit');
            return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers: headers });
          }
          if (cached) return cached;
          if (offlineFallbackKey) {
            return cache.match(offlineFallbackKey).then(function (fb) {
              if (fb) return fb;
              return cache.match('./index.html').then(function (idx) {
                return idx || cache.match('./');
              });
            });
          }
          throw err;
        });
      });
    })
  );
}

self.addEventListener('install', function (event) {
  // 새 서비스 워커를 기다리지 않고 바로 활성화 대기 상태로 (무인 자동 업데이트)
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      // cache: 'reload' — 배포 직후 브라우저 HTTP 캐시의 옛 파일을 받지 않도록
      var scope = self.registration.scope;
      // 항목 하나가 실패해도 install 전체가 실패하지 않게 항목별로 처리 (실패 항목은 다음 온라인 요청 때 캐시됨)
      return Promise.all(APP_SHELL.map(function (url) {
        return cache.add(new Request(new URL(url, scope).href, { cache: 'reload' })).catch(function () {});
      }));
    }).catch(function () {})
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key !== CACHE_NAME) return caches.delete(key);
          return Promise.resolve();
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// 앱(app.js)이 새 버전 발견 시 { type: 'SKIP_WAITING' } 메시지를 보내면 즉시 활성화
self.addEventListener('message', function (event) {
  if (event && event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  // v0.1.71: 실시간 데이터(data/live.json) — network-first(no-store), 오프라인일 때만 마지막 캐시로 폴백(앱은 X-KSJ-Cache 헤더로 오프라인 인식)
  if (/\/data\/live\.json$/.test(url.pathname)) {
    networkFirst(event, req, canonicalKey(url), null, true);
    return;
  }

  // 페이지 이동(HTML): network-first(no-store) → 오프라인이면 캐시된 셸
  // (index.html · gonjiam.html 응답만 셸 캐시에 저장하고, 다른 페이지는 자기 경로에 저장한다.)
  if (req.mode === 'navigate') {
    var isGonjiam = /\/gonjiam\.html$/.test(url.pathname);
    var isIndex = /\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname) || isGonjiam;
    var navKey = isGonjiam ? './gonjiam.html' : (isIndex ? './index.html' : canonicalKey(url));
    networkFirst(event, req, navKey, isGonjiam ? './gonjiam.html' : './index.html');
    return;
  }

  // v0.1.71: 앱 코드·스타일(app.js · styles.css) — network-first(no-store), 오프라인일 때만 캐시
  if (/\/(app\.js|styles\.css)$/.test(url.pathname)) {
    networkFirst(event, req, url.origin + url.pathname + url.search, null);
    return;
  }

  // 그 외 정적 에셋(아이콘·매니페스트 등): 캐시 우선 → 없으면 네트워크 후 캐시 저장
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy).catch(function () {});
          }).catch(function () {});
        }
        return res;
      });
    })
  );
});

/* ------------------------------------------------------------------ */
/* Web Push 알림 (iOS 16.4+ 홈 화면 PWA)                                */
/* ------------------------------------------------------------------ */
self.addEventListener('push', function (event) {
  var payload = {};
  try {
    if (event.data) {
      try { payload = event.data.json(); } catch (err) { payload = { body: event.data.text() }; }
    }
  } catch (err) { payload = {}; }
  if (!payload || typeof payload !== 'object') payload = {};

  var scope = self.registration.scope;
  var title = payload.title || '김소장 AI 알림';
  var url = payload.url || './?action=order-confirm';
  var options = {
    body: payload.body || '',
    icon: new URL('./icons/icon-192.png', scope).href,
    badge: new URL('./icons/favicon-32.png', scope).href,
    tag: payload.tag || payload.data && payload.data.tag || 'kimsojang',
    renotify: true,
    data: { url: url, tag: payload.tag || '' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

/* v0.1.72: 푸시 알림 클릭 → 열린 앱 창에서 해당 화면 열기
   - iOS 홈 화면 PWA(Safari)는 WindowClient.navigate() 가 지원되지 않거나 조용히 실패해
     알림을 눌러도 `?action=price-advice` 팝업 없이 앱만 열렸다.
   - 같은 페이지 안에서 처리할 일(가격 제안 팝업 · 주문 확인 · 업무지시 탭)은 열린 창에
     postMessage({ type: 'kimsojang-open-url', url }) 로 먼저 알려 app.js 가 바로 연다.
   - navigate(targetUrl) 는 페이지 자체가 다를 때(index.html ↔ gonjiam.html)만 시도한다.
   - 열린 창이 없으면 기존대로 openWindow(targetUrl). */
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var scope = self.registration.scope;
  var rawUrl = (event.notification.data && event.notification.data.url) || './?action=order-confirm';
  var targetUrl;
  try { targetUrl = new URL(rawUrl, scope).href; } catch (err) { targetUrl = scope; }

  // 같은 앱 페이지인지 비교하는 키 — scope 루트('./', '/kimsojang-pwa/') 와 'index.html' 은 같은 페이지
  function pageKey(href) {
    try {
      var u = new URL(href, scope);
      var sp = new URL(scope).pathname;
      var p = u.pathname;
      if (/\/$/.test(p)) p = p + 'index.html';
      if (p === sp + 'index.html') return sp + 'index.html';
      return p;
    } catch (err) { return ''; }
  }
  var targetKey = pageKey(targetUrl);

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      var samePage = null;
      var otherPage = null;
      for (var i = 0; i < clientList.length; i++) {
        var c = clientList[i];
        if (!c || !c.url || c.url.indexOf(scope) !== 0) continue;
        if (pageKey(c.url) === targetKey) { samePage = c; break; }
        if (!otherPage) otherPage = c;
      }
      var client = samePage || otherPage;
      if (!client) {
        if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
        return null;
      }
      var pageSwitch = pageKey(client.url) !== targetKey;
      // 1) 앱에 먼저 알린다 — iOS 에서 navigate 가 안 되어도 postMessage 로 팝업·탭 전환이 열린다
      try { client.postMessage({ type: 'kimsojang-open-url', url: targetUrl }); } catch (err) { /* ignore */ }
      // 2) 창을 앞으로 가져온다
      var focusPromise = null;
      if ('focus' in client) {
        try { focusPromise = client.focus(); } catch (err) { focusPromise = null; }
      }
      if (!focusPromise || typeof focusPromise.then !== 'function') focusPromise = Promise.resolve(client);
      return focusPromise.then(function (focused) {
        var fc = focused || client;
        // 3) 다른 페이지(index ↔ gonjiam.html)로 옮겨야 할 때만 navigate 시도 — 실패해도 postMessage 를 받은 앱이 직접 이동한다
        if (pageSwitch && fc && 'navigate' in fc) {
          try {
            return Promise.resolve(fc.navigate(targetUrl)).catch(function () { return fc; });
          } catch (err) { /* ignore */ }
        }
        return fc;
      }).catch(function () { return client; });
    })
  );
});

self.addEventListener('pushsubscriptionchange', function (event) {
  // 구독이 교체되면 앱 창에 알려 새 구독을 다시 등록하도록 한다.
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      clientList.forEach(function (client) {
        try { client.postMessage({ type: 'kimsojang-push-resubscribe' }); } catch (err) { /* ignore */ }
      });
    })
  );
});
