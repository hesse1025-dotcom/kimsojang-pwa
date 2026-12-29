/* 김소장 AI PWA 서비스 워커 — 오프라인 캐싱 (모든 경로 상대 경로)
   GitHub Pages 서브패스(/kimsojang-pwa/)에서도 그대로 동작합니다.
   v0.1.71 무인 자동 업데이트:
   - install: skipWaiting() / activate: 옛 캐시 삭제 + clients.claim()
   - 페이지 이동(HTML) · app.js · styles.css · data/live.json: network-first(cache: 'no-store') → 오프라인일 때만 캐시 폴백
   - 아이콘 · 매니페스트 등 정적 파일: cache-first (속도 유지)
   - data/pnl_history_2026.json: 기존처럼 network-only (캐시 금지)
   v0.1.72 푸시 클릭 팝업 수정:
   - notificationclick: 이미 열린 같은 출처 창에 postMessage({ type: 'kimsojang-open-url', url }) 를 먼저 보내
     앱(app.js)이 ?action=price-advice 팝업 · 주문 확인 · 업무지시 탭을 바로 처리한다.
     (iOS 홈 화면 PWA(Safari)는 WindowClient.navigate() 가 지원되지 않거나 조용히 실패해 앱만 열리던 버그)
   - navigate(targetUrl) 는 index.html ↔ gonjiam.html 처럼 페이지 자체가 다를 때만 시도하고, 열린 창이 없을 때는 기존대로 openWindow(targetUrl)
   캐시 v0.1.77 (2026-12-28 일일 판매량 전체 내역 같은 요일 대비 — 전주 같은 요일 → 4주 같은 요일 평균 자동 전환 — styles.css?v=65 · app.js?v=90)
   캐시 v0.1.78 (2026-12-28 주간 수급보고 완료 팝업·이력 모달에 `📊 판매량 분석 요약` 박스(rnInsights, insights 배열 전용) 추가 — styles.css?v=66 · app.js?v=91)
   캐시 v0.1.79 (2026-12-28 현황 카드 2개 `금일 판매량` 목표·`일일 판매량 추이` 히어로 기준을 전주 같은 요일 → 4주 평균 자동 전환으로 통일 — styles.css?v=67 · app.js?v=92)
   캐시 v0.1.80 (2026-12-28 설정 탭 → 푸시 알림 카드의 `테스트 알림 보내기` 버튼 제거 — 켜기/끄기만 유지 · app.js?v=93)
   캐시 v0.1.81 (2026-12-28 10분 자동 입고확인 배지 — Worker v18 hilevel:latest.autoDeliveries 로 배차대기/출하대기 주문을 `입고확인`+`탱크 약 +N L 반영 (실출하 확인 전)` 으로 전환 · app.js?v=94)
   캐시 v0.1.82 (2026-12-28 입고확인 문구 단순화 — `탱크 약 +N L 반영 (실출하 확인 전)` → `탱크 입고 확인 (실출하 확인 전)` · app.js?v=95)
   캐시 v0.1.83 (2026-12-28 설정 탭 화면 테마 [라이트 | 밤낮 자동 | 다크] — localStorage ksj_theme_mode · 한국 시각 06:00/18:00 자동 전환 · styles.css?v=68 · app.js?v=96)
   캐시 v0.1.84 (2026-12-28 설정 탭 테스트 데이터 초기화 버튼(#resetDataBtn) 제거 — index.html · gonjiam.html · app.js?v=97)
   캐시 v0.1.85 (2026-12-28 상단 업장 배너 정리 — `현재 업장`·`실측 데이터` 배지·`업장 전환 ›` 제거 · 아이콘+업장명 한 줄 정적 배너 · styles.css?v=69 · app.js?v=98)
   캐시 v0.1.86 (2026-12-28 본문 업장 배너(#storeBanner) 제거 · 상단 헤더 `김소장 AI` 아래 작은 지점명 부제(#brandStoreName — 돌고래주유소 / 곤지암셀프) · styles.css?v=70 · app.js?v=99)
   캐시 v0.1.87 (2026-12-28 상단 헤더 `● 온라인` 뱃지(#netPill) 제거 · 지점명 부제 → 타이틀 오른쪽 같은 줄 라운드 캡슐 뱃지(.brand-station-pill — 돌고래주유소 / 곤지암셀프) · styles.css?v=71 · app.js?v=100)
   캐시 v0.1.88 (2026-12-28 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 확대 — 기본 14px·4px 12px · 곤지암 14.5px · 큰 글씨 15.5px · ≤420px 13px·3.5px 10px · styles.css?v=72 · app.js?v=101)
   캐시 v0.1.89 (2026-12-29 상단 헤더 주유소명 캡슐 뱃지(.brand-station-pill) 색상 A안 · S-OIL 에메랄드 그린 — 라이트 rgba(6,78,59,.55)+테두리 rgba(110,231,183,.55)+#ecfdf5 · 다크 #0f4c36+1px #2dd494+#d1fae5 · styles.css?v=73 · app.js?v=102)
   캐시 v0.1.90 (2026-12-29 돌고래주유소 실시간 CCTV 전용 탭 — 대표님 화면 하단 4번째 탭 `업무지시` → `CCTV` 교체(현황|주문·입금|손익·지출|CCTV|설정) · 탭을 누를 때만 iframe 생성 · 다른 탭으로 옮기면 제거 · 설정 탭 `📹 CCTV 주소 설정`(localStorage ksj_cctv_url_dolgorae · 기본값 trycloudflare 주소) · gonjiam.html 은 `업무지시` 탭 그대로 · styles.css?v=74 · app.js?v=103)
   캐시 v0.1.91 (2026-12-29 CCTV 자동 주소 연동 — Worker v20 GET /api/cctv/url?station=dolgorae 를 CCTV 탭 활성화 · 새로고침 · 설정 탭 진입 시 비동기 조회(fetch cache:'no-store') · 우선순위: 직접 입력(ksj_cctv_url_dolgorae) > 자동 연동(streamUrl) > 기본값 trycloudflare 폴백 · 설정 카드 `자동 연동` 버튼으로 수동 저장 지우고 즉시 복귀 · 모드 뱃지(자동 연동 중/직접 입력) · 현재 적용 주소 표시 · gonjiam.html 미노출 · styles.css?v=75 · app.js?v=104)
   캐시 v0.1.92 (2026-12-29 돌고래주유소 CCTV 탭·설정 카드·JS/CSS 일괄 제거 → 하단 4탭 현황 | 주문·입금 | 손익·지출 | 설정 · #tab-cctv/#cctvSettingsCard/.cctv-* 삭제 · /api/cctv/url 호출 0건 · gonjiam.html 5탭(업무지시 포함) 그대로 · styles.css?v=76 · app.js?v=105)
   캐시 v0.1.105 (2026-12-30 김소장 새 3D 캐릭터 — 돌고래주유소 전용: 앱 아이콘 전체(dolgorae-icon-512·192·apple-touch-icon·favicon-32·maskable-512·192) · 헤더 골드링 아바타(dolgorae-header-avatar.png) · 어워드 축하 팝업 캐릭터 3종(ksj-char-mint-thumb / green-wink / yellow-gauge · 4각 별 워터마크 제거 마스터) · showAwardCelebration 돌고래만 어워드별 아바타 자동 전환(.is-dolgorae-char 60px) · 곤지암은 기존 아이콘·header-avatar.png·46px 팝업 그대로 · manifest.json?v=6 · styles.css?v=89 · app.js?v=118)
   캐시 v0.1.104 (2026-12-30 판매 어워드 역대 최고·이달 최고 신기록 중복 제거 — 같은 마감일에 👑 역대 최고 신기록(alltime-high)이 달성되면 상위 기록 1개만 표시하고 🏆 이달 최고 신기록(monthly-high)은 추가하지 않음 · salesAwardsEvaluate() 판정만 수정 · 보통의 monthly-high·다른 어워드 그대로 · 같은 v0.1.104 과거 입고 내역 보강: data/live.json 돌고래 12/27(주문 28,000L·T1) · 12/25(각 28,000L 주문 · T1·T6 / T2·T5) · 12/24(각 28,000L 주문 · T1·T4 / T2·T5) · 곤지암 12/26(경유 24,000·등유 4,000L 주문 · T2·T3 / T7) + tanksByFuel · cleanInboundDesc 복합 표기(`각 28,000L 주문` · `T1·T6 · T2·T5 분할`) · styles.css?v=88(내용 무수정) · app.js?v=117)
   캐시 v0.1.103 (2026-12-30 주문·입금 탭 최근 주문 · 입고 대조 정리 — 입고완료 부제 실출하량 중복·탱크 반영 로그(HH:MM~HH:MM T2 반영 완료 (주문번호))·괄호 주문번호 제거 + 탱크 배분 표시 `성남 · 28,000L 주문 · T2` / 분할 `T1·T6 분할`(탱크별 리터 숫자 없음) · cleanInboundDesc() 표시 전용(data/live.json 원본 보존) · 취소됨 숨김 · 최근 7일(KST) 기본 노출 + 7일 초과 `더 보기 (N건)`/`접기` 버튼(#recentOrdersMoreBtn) · 곤지암도 v0.1.97/98 미니멀 UI 동일 적용(국제유가 부제·총점행·5축·목표재고·안내문 hidden · 금일 판매량 목표% 박스 hidden+바 표시 · 일일 판매량 추이 라벨 날짜만+기간 줄 제거 · gonjiam.html #msScoreRow id 추가) · styles.css?v=87(.list-more-btn) · app.js?v=116)
   캐시 v0.1.102 (2026-12-29 축하 효과 미리보기 버튼 제거 — index.html · gonjiam.html 설정 탭 #awardsSettingCard 에서 #awardsPreviewBtn 삭제 · #awardPreviewTag 삭제 · app.js 미리보기 코드(AWARD_PREVIEW_ITEMS 등) 제거 · 판매 축하 토글·실제 발동·dedupe·?mode=ops 가드는 그대로 · styles.css?v=86 · app.js?v=115)
   캐시 v0.1.101 (2026-12-29 판매 어워드·폭죽 축하 팝업·낮 시간 배지 양 지점 정식 오픈 — 돌고래 + 곤지암 · gonjiam.html 에 #awardCard·#awardsSettingCard·#awardCelebrate 추가 · ksj_awards_seen_v1 지점별 prefix key(dolgorae:/gonjiam:) · 💰 오늘 마진 좋아요! 배지는 liveMarginAllowed() 일 때만 · 곤지암 5탭·큰 글씨 유지 · styles.css?v=85 · app.js?v=114)
   캐시 v0.1.100 (2026-12-29 돌고래주유소 판매 어워드 축하 팝업 — 🎉 오늘 대박! hero 를 오늘 판매 드럼 수(210.0 드럼 · 에메랄드)로 · sub `평소 170.0드럼 대비 +23.5%` · 🏆 지난달 기록 돌파! sub 에 누적 드럼 수 병기 `12월 누적 4,750드럼 (○○○ L)` · styles.css?v=84(내용 무수정) · app.js?v=113)
   캐시 v0.1.99 (2026-12-29 돌고래주유소 어워드 축하 팝업 — 각 어워드 주인공 숫자 hero(32px · 골드/에메랄드) 대왕 강조 · label(작은 제목)·hero·sub(보조 한 줄) 3단 구조 · 중복 문구 `역대 최고!` 제거 · 미리보기 6종과 실제 판정 객체 동일 구조 · styles.css?v=83 · app.js?v=112)
   캐시 v0.1.98 (2026-12-29 돌고래주유소 `🌍 국제유가 · 가격 신호` 카드에서 `총점 0점` 뱃지가 포함된 점수 행(`#msScoreRow` · `.ms-score-row`) 전체 제거(hidden) — 헤더+신호 뱃지+4칸 시세+핵심 요약 3줄만 · 같은 v0.1.98 돌고래 `금일 판매량` 카드 — 우측 목표 % 박스(`#intradayAvg`)는 계속 숨김, 초록 진행 바(`#intradayBar`)만 다시 표시(라벨 없는 게이지 바) · 곤지암(gonjiam.html·곤지암 업장)은 기존 그대로 · styles.css?v=82 · app.js?v=111)
   캐시 v0.1.97 (2026-12-29 돌고래주유소 `금일 판매량` 카드 우측 목표 % 비교 박스(목표 XXX.X 드럼 / XX.X% / 전주 ○ 기준)·목표 % 진행 바 제거 — 판매량 숫자 아래 유종별 4칸이 바로 이어짐 · index.html/store.id==='dolgorae' 에서만 숨김(hidden) · 같은 v0.1.97 돌고래 `일일 판매량 추이` 히어로 라벨 `최근 일일 판매량 · 전체` 문구 제거(전체는 `12/29 (화)`만 · 유종 필터는 `경유 · 12/29 (화)`) · 기간 줄 `12/28 14:03 → 12/29 14:03` 제거 · 같은 v0.1.97 돌고래 `🌍 국제유가 · 가격 신호` 카드 다이어트(부제 `시범 표시 · 1/9 주평 전환 대비` · 세부 점수 줄 `유가 −1 · 환율 +1 · 지정학 +2 · 수급 −1 · 국내 −1` · 초록 뱃지 `목표 재고 2.5~3.0일분` · 맨 아래 안내문 `업데이트 … · 참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동` 제거 → 헤더+신호 뱃지+4칸+`총점 X점` 뱃지+요약 불릿 3줄만) · 곤지암(gonjiam.html·곤지암 업장)은 기존 그대로 · styles.css?v=81 · app.js?v=110)
   캐시 v0.1.96 (2026-12-29 돌고래주유소 낮 시간(08:00~20:59 KST) 실시간 배지·축하 2종 — 🔥 마감 전 조기 돌파!(big · 폭죽 ON · 오늘 마감 전 누적 판매량이 지난주 같은 요일/어제 마감 초과 · 하루 1회 key YYYY-MM-DD:intraday-early-beat) · 💰 오늘 마진 좋아요!(chip · 폭죽 OFF · 실시간 추정 순마진 >= 18.0원/L) · 밤 21:00~07:59 KST 자동 무음 · 축하 팝업 헤드라인 `사장님, 축하해요!` · 설정 탭 미리보기 빅 어워드 6종 순차 큐 `미리보기 1/6`~`6/6` · gonjiam.html 5탭 그대로 · styles.css?v=80 · app.js?v=109)
   캐시 v0.1.95 (2026-12-29 돌고래주유소 판매 어워드 최종 확정 기준 — 🏆 이달 최고 신기록 초반 유예(1~7일 판정 안 함)·쿨다운(직전 당월 최고 +5% 이상) · 🎉 오늘 대박!(평소 일평균 +20% 이상 · big · 폭죽 ON · key YYYY-MM-DD:daily-big-20) · 💪 기세 좋은 날(+10% 이상 ~ +20% 미만 · chip · 폭죽 OFF) · 평소 일평균은 오늘 제외 직전 최대 30일·최소 7일 표본 · gonjiam.html 5탭 그대로 · styles.css?v=79 · app.js?v=108)
   캐시 v0.1.94 (2026-12-29 돌고래주유소 축하 팝업 확인 버튼 고정 — #awardCelebrate 자동 종료(3.8초) 제거 · 배경 탭 닫기 제거 · 확인 버튼(#awardCloseBtn)·Esc 로만 닫힘 · Canvas 컨페티만 자연 종료 후 rAF 루프 정지 · 미리보기·자동 발동 동일 · gonjiam.html 5탭 그대로 · styles.css?v=78 · app.js?v=107)
   캐시 v0.1.93 (2026-12-29 돌고래주유소 판매 어워드·축하 효과 — 일일 판매량 기반 어워드(현황 #awardCard) · Canvas 컨페티 + 김소장 말풍선(#awardCelebrate) · localStorage ksj_awards_seen_v1 1회 발동 · 설정 ON/OFF(#awardsToggle·ksj_awards_enabled_v1) + 미리보기(#awardsPreviewBtn) · gonjiam.html 5탭 그대로 · styles.css?v=77 · app.js?v=106) */
'use strict';

var CACHE_NAME = 'kimsojang-pwa-v0.1.105';
var APP_SHELL = [
  './',
  './index.html',
  './gonjiam.html',
  './gonjiam-manifest.json?v=4',
  './gonjiam-manifest.json',
  './manual.html',
  './styles.css?v=89',
  './app.js?v=118',
  './manifest.json?v=6',
  './manifest.json',
  // 곤지암 공용(기존 캐릭터 · v0.1.105 무수정)
  './icons/header-avatar.png?v=2',
  './icons/header-avatar.png',
  './icons/apple-touch-icon.png?v=6',
  './icons/favicon-32.png?v=6',
  './icons/icon-192.png?v=6',
  './icons/icon-512.png?v=6',
  './icons/icon-maskable-512.png?v=6',
  './icons/icon-maskable-192.png?v=6',
  // 돌고래주유소 전용 새 캐릭터 (v0.1.105)
  './icons/dolgorae-header-avatar.png?v=1',
  './icons/dolgorae-apple-touch-icon.png?v=1',
  './icons/dolgorae-favicon-32.png?v=1',
  './icons/dolgorae-icon-192.png?v=1',
  './icons/dolgorae-icon-512.png?v=1',
  './icons/dolgorae-icon-maskable-512.png?v=1',
  './icons/dolgorae-icon-maskable-192.png?v=1',
  './icons/ksj-char-green-wink.png?v=1',
  './icons/ksj-char-yellow-gauge.png?v=1',
  './icons/ksj-char-mint-thumb.png?v=1',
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

  // 월별 손익 추이(data/pnl_history_2026.json): 기존처럼 절대 캐시하지 않고 항상 네트워크에서 직접 가져온다.
  // (network-only · 오프라인이면 실패를 그대로 돌려줘 앱이 마지막 동기화 값을 유지하게 한다)
  if (/\/data\/pnl_history_2026\.json$/.test(url.pathname)) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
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
