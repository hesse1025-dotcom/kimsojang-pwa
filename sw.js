/* 김소장 PWA 서비스 워커 — 오프라인 캐싱 (모든 경로 상대 경로)
   GitHub Pages 서브패스(/kimsojang-pwa/)에서도 그대로 동작합니다.
   정적 셸: 캐시 우선 / 페이지 이동: 네트워크 우선 / data/live.json: network-only(캐시 금지)
   캐시 v0.1.11 (2026-12-20 14:06 KST 실측 스냅샷 기준) */
'use strict';

var CACHE_NAME = 'kimsojang-pwa-v0.1.11';
var APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=11',
  './app.js?v=11',
  './manifest.json',
  './icons/apple-touch-icon.png?v=2',
  './icons/favicon-32.png?v=2',
  './icons/icon-192.png?v=2',
  './icons/icon-512.png?v=2',
  './icons/icon-maskable-512.png?v=2',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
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
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put('./index.html', copy).catch(function () {});
        }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (cached) {
          return cached || caches.match('./');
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
