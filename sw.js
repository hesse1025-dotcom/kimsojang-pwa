/* 김소장 PWA 서비스 워커 — 오프라인 캐싱 (모든 경로 상대 경로)
   GitHub Pages 서브패스(/kimsojang-pwa/)에서도 그대로 동작합니다.
   정적 셸: 캐시 우선 / 페이지 이동: 네트워크 우선 / data/live.json: network-only(캐시 금지)
   캐시 v0.1.41 (2026-12-25 📱 곤지암 삼성 갤럭시(안드로이드) 설치 안내 — 크롬·삼성 인터넷 · beforeinstallprompt 원터치 설치 버튼 · 현황 탭 주간 수급보고 카드 확대 · 큰 글씨 탱크 7열 유지 · 손익 탭 생체인증(Face ID·지문, WebAuthn) 잠금 해제) */
'use strict';

var CACHE_NAME = 'kimsojang-pwa-v0.1.41';
var APP_SHELL = [
  './',
  './index.html',
  './gonjiam.html',
  './gonjiam-manifest.json?v=2',
  './gonjiam-manifest.json',
  './manual.html',
  './coupon.html',
  './coupon.js?v=3',
  './wallet.html',
  './wallet.js?v=1',
  './qrcode.js?v=1',
  './styles.css?v=43',
  './app.js?v=48',
  './manifest.json',
  './icons/header-avatar.png?v=1',
  './icons/apple-touch-icon.png?v=5',
  './icons/favicon-32.png?v=5',
  './icons/icon-192.png?v=5',
  './icons/icon-512.png?v=5',
  './icons/icon-maskable-512.png?v=5',
  './icons/icon-maskable-192.png?v=5',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon-maskable-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        // cache: 'reload' — 배포 직후 브라우저 HTTP 캐시의 옛 파일을 받지 않도록
        var scope = self.registration.scope;
        return cache.addAll(APP_SHELL.map(function (url) {
          return new Request(new URL(url, scope).href, { cache: 'reload' });
        }));
      })
      .then(function () { return self.skipWaiting(); })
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

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  // 실시간 데이터(data/live.json): 절대 캐시하지 않고 항상 네트워크에서 직접 가져온다.
  // (network-only · 오프라인이면 실패를 그대로 돌려줘 앱이 마지막 동기화 값을 유지하게 한다)
  if (/\/data\/live\.json$/.test(url.pathname)) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // 페이지 이동: 네트워크 우선 → 오프라인이면 캐시된 셸
  // (index.html 응답만 셸 캐시에 저장하고, staff.html 같은 다른 페이지는 캐시 셸을 덮어쓰지 않는다.)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        try {
          var isIndex = /\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname) || /\/gonjiam\.html$/.test(url.pathname);
          if (isIndex) {
            var cacheKey = (/\/gonjiam\.html$/.test(url.pathname)) ? './gonjiam.html' : './index.html';
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(cacheKey, copy).catch(function () {});
            }).catch(function () {});
          }
        } catch (err) { /* ignore */ }
        return res;
      }).catch(function () {
        // 오프라인: 손님 쿠폰 페이지는 쿠폰 셸로, 묶음 지갑 페이지는 지갑 셸로, 곤지암 전용 페이지는 곤지암 셸로, 나머지는 앱 셸로 폴백
        var fallback = /\/coupon\.html$/.test(url.pathname) ? './coupon.html'
          : /\/wallet\.html$/.test(url.pathname) ? './wallet.html'
          : /\/gonjiam\.html$/.test(url.pathname) ? './gonjiam.html'
          : './index.html';
        return caches.match(fallback).then(function (cached) {
          return cached || caches.match('./index.html') || caches.match('./');
        });
      })
    );
    return;
  }

  // 정적 에셋: 캐시 우선 → 없으면 네트워크 후 캐시 저장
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
  var title = payload.title || '김소장 알림';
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

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var scope = self.registration.scope;
  var rawUrl = (event.notification.data && event.notification.data.url) || './?action=order-confirm';
  var targetUrl;
  try { targetUrl = new URL(rawUrl, scope).href; } catch (err) { targetUrl = scope; }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url && client.url.indexOf(scope) === 0 && 'focus' in client) {
          // 열린 창으로 이동한 뒤 해당 URL로 보낸다 (같은 출처의 앱 창 안에서 처리)
          return client.focus().then(function (focused) {
            if (focused && 'navigate' in focused) {
              return focused.navigate(targetUrl).catch(function () { return focused; });
            }
            return focused;
          }).catch(function () { return client; });
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return null;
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
