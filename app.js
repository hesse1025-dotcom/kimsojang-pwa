/* ==========================================================================
   김소장 AI — S-OIL 주유소 범용 관리 PWA
   - 멀티 업장(돌고래주유소 실측 스냅샷 + 곤지암 셀프 샘플 템플릿 + 새 업장 추가)
   - 돌고래주유소의 실시간 운영 데이터(하이레벨 재고·오피넷 유가·e-Biz 여신·주문)는
     data/live.json 에서 자동 동기화하고, 기기 설정(규칙·시간·지출·업장 추가)은
     이 기기의 localStorage 에만 저장됩니다.
   - 공개 저장소 배포용: 연락처·계좌번호·사업자번호·비밀번호·주문/배차번호 등 민감 정보 없음
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'kimsojang.pwa.v1';
  var APP_VERSION = 'v0.1.122';
  




  






  







  




  






  




  






  




  







  









  







  






  









  





  




  





  




  



  




  




  




  




  








  



  










  



  






  







  





  




  






  





  

  








  




  








  



  





  




  





  









  





  


  




  


  





  



  


  





  




  




  




  



  



  



  

  


  

  

  
  

  var STATION_LOCK = (function () {
    try {
      if (window.__KSJ_STATION__ === 'gonjiam') return 'gonjiam';
      if (new URLSearchParams(location.search).get('station') === 'gonjiam') return 'gonjiam';
    } catch (err) { /* ignore */ }
    return null;
  })();
  function isGonjiamMode() { return STATION_LOCK === 'gonjiam'; }
  if (isGonjiamMode()) STORAGE_KEY = 'kimsojang.gonjiam.v1';
  var LIVE_URL = './data/live.json';
  /* 김소장 API Worker (Cloudflare Workers + KV) — 공개 주소와 VAPID 공개키만 넣는다. 비밀값은 Worker Secret에만 보관. */
  var API_BASE = 'https://kimsojang-api.hesse1025.workers.dev';
  var OPINET_PRICES_URL = API_BASE + '/api/opinet/prices';
  var HILEVEL_LATEST_URL = API_BASE + '/api/hilevel/latest';   // v0.1.59: 하이레벨 10분 자동 조회(Worker v9)
  
  var POLL_STATE_MS = 30000;
  var POLL_CHAT_MS = 15000;
  var POLL_BADGE_MS = 60000;
  var POLL_OPINET_MS = 1800000;
  var VAPID_PUBLIC_KEY = 'BF5zCHG_Qw463cW3hkJwEXqe_ORT6TE5Mxva7_BiRkul4qaDsrS6c6Vbu-dL34alOuJ2UfodAq0oaXbxH5bRug0';
  var DEFAULT_IDS = ['dolgorae', 'gonjiam'];

  var FUELS = {
    diesel: { label: '경유', className: 'fuel-diesel' },
    gasoline: { label: '무연', className: 'fuel-gasoline' },
    premium: { label: '고급', className: 'fuel-premium' },
    kerosene: { label: '등유', className: 'fuel-kerosene' }
  };
  var FUEL_KEYS = ['diesel', 'gasoline', 'premium', 'kerosene'];

  /* ------------------------------------------------------------------ */
  
  /* ------------------------------------------------------------------ */
  var APP_UA = navigator.userAgent || '';
  var isKakaoInApp = /KAKAOTALK/i.test(APP_UA);
  var isAndroid = /Android/i.test(APP_UA);
  var isSamsungBrowser = /SamsungBrowser/i.test(APP_UA);
  /* 안드로이드 Chrome intent URL — 기본 브라우저가 삼성 인터넷이어도 package=com.android.chrome 로 Chrome 이 열린다.
     URL 에 ext=1 을 붙여 Chrome 에서 다시 자동 전환되지 않게 한다(head 스크립트·버튼이 같은 규칙을 쓴다). */
  function chromeIntentUrl() {
    var search = '';
    try {
      var qs = new URLSearchParams(location.search || '');
      qs.set('ext', '1');
      search = '?' + qs.toString();
    } catch (err) {
      search = (location.search ? location.search + '&' : '?') + 'ext=1';
    }
    var scheme = (location.protocol || 'https:').replace(':', '');
    return 'intent://' + location.host + location.pathname + search +
      '#Intent;scheme=' + scheme + ';package=com.android.chrome;end';
  }
  /* 아이폰 카톡 — 자동 전환은 막힐 수 있어 원터치로 기본 브라우저(사파리)를 연다 */
  function kakaoOpenExternalUrl() {
    return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
  }
  function htmlAttrEscape(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ------------------------------------------------------------------ */
  /* 유틸                                                                */
  /* ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }

  /* ------------------------------------------------------------------ */
  
  /* - ?mode=s 로 한 번 열면 localStorage 'ksj_view_mode'에 저장돼 홈 화면 */
  /*   아이콘(기본 URL)으로 다시 열어도 계속 유지된다.                      */
  /* - ?mode=full 로 열면 해제(기본값: 전체 표시).                         */
  /* ------------------------------------------------------------------ */
  var VIEW_MODE_KEY = 'ksj_view_mode';
  var viewMode = 'full';
  function initViewMode() {
    try {
      var qm = new URLSearchParams(location.search).get('mode');
      /* v0.1.121: 곤지암 어머님(gonjiam.html 기본 진입)은 전체 보기 — 손익·지출 탭에서 지원장려금·판매장려금을 보여 준다.
         URL 에 ?mode=s 를 명시한 경우(안소현님 등)와 ?mode=ops(아버님·주시현님 운영)만 기존처럼 숨김(기기 저장값은 건드리지 않는다). */
      if (isGonjiamMode()) { viewMode = (qm === 's' || isGonjiamOpsMode()) ? 's' : 'full'; return; }
      if (qm === 's') { viewMode = 's'; localStorage.setItem(VIEW_MODE_KEY, 's'); }
      else if (qm === 'full') { viewMode = 'full'; localStorage.removeItem(VIEW_MODE_KEY); }
      else { viewMode = localStorage.getItem(VIEW_MODE_KEY) === 's' ? 's' : 'full'; }
    } catch (err) { viewMode = (isGonjiamMode() && isGonjiamOpsMode()) ? 's' : 'full'; }
  }
  function isSimpleView() { return viewMode === 's'; }
  /* 전용 보기에서는 전쟁지원금 관련 단어가 화면에 남지 않도록 동적 문구도 한 번 더 걸러낸다. */
  var SIMPLE_VIEW_BANNED = /(전쟁지원금|지원금|장려금|숨김|제외)/;
  function simpleViewText(text) {
    var v = String(text == null ? '' : text);
    return SIMPLE_VIEW_BANNED.test(v) ? '' : v;
  }
  /* 전용 보기일 때 '전쟁지원금 (별도)' 통계 카드·'공식 제외 · 별도 참고' 박스는 DOM에서 제거한다. */
  function applyViewModeDom() {
    if (isGonjiamMode()) {
      /* 곤지암 전용: 돌고래주유소 전용 카드(POS 손익 등)·규칙 설정 카드를 DOM에서 제거해 숫자가 섞이지 않게 한다 */
      if (document.body) document.body.classList.add('gonjiam-mode');
      var pc = $('profitCard');
      if (pc && pc.parentNode) pc.parentNode.removeChild(pc);
      var dOnly = document.querySelectorAll('.dolgorae-only');
      Array.prototype.forEach.call(dOnly, function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
      applyNavCols();   /* v0.1.116: POS 탭 버튼(.dolgorae-only)이 빠지면 남은 탭 수에 맞춰 열 수 재적용 */
    } else {
      var gOnly = document.querySelectorAll('.gonjiam-only');
      Array.prototype.forEach.call(gOnly, function (el) { el.hidden = true; });
    }
    if (!isSimpleView()) return;
    var warCard = $('statWarCard');
    if (warCard && warCard.parentNode) warCard.parentNode.removeChild(warCard);
    var refBox = $('warRefBox');
    if (refBox && refBox.parentNode) refBox.parentNode.removeChild(refBox);
    var grid = document.querySelector('#profitBody .stat-grid');
    if (grid) grid.classList.add('is-3');
    var expFn = $('expenseFootnote');
    if (expFn) expFn.textContent = '순이익 = (유류 차익 · 기타 수익 − 카드수수료) ÷ 1.1 − 월 고정지출. 지출은 ÷1.1 하지 않고 그대로 차감해요.';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmt(n) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString('ko-KR');
  }

  function fmtSigned(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '−' : '+') + Math.abs(v).toLocaleString('ko-KR');
  }

  function round1(n) {
    var v = Number(n) || 0;
    var r = Math.round(Math.abs(v) * 10 + 1e-7) / 10;
    return v < 0 ? -r : r;
  }
  function fmt1(n) {
    return round1(n).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  /* v0.1.121: '만 원' 단위 반올림 표시 — 예: 1542502 → '+154만 원' · 28815180 → '+2,882만 원' · 30357682 → '+3,036만 원' */
  function fmtManSigned(n) {
    var v = Math.round((Number(n) || 0) / 10000);
    return (v < 0 ? '−' : '+') + Math.abs(v).toLocaleString('ko-KR') + '만 원';
  }
  /* 1드럼 = 200L — 계산·저장(data/live.json)은 L 정수 그대로 두고 화면 표시만 드럼을 앞세운다 (v0.1.18) */
  var LITERS_PER_DRUM = 200;
  function toDrums(liters) { return (Number(liters) || 0) / LITERS_PER_DRUM; }
  function fmtDrums(liters) { return fmt1(toDrums(liters)); }
  function fmtDrumDelta(diffLiters) {
    var d = round1(toDrums(diffLiters));
    return (d > 0 ? '+' : d < 0 ? '−' : '') + fmt1(Math.abs(d)) + ' 드럼';
  }
  function profitDays(p) {
    if (p && Number(p.days) > 0) return Number(p.days);
    var m = /(\d{4})\D+(\d{1,2})\s*월/.exec((p && p.monthLabel) || '');
    if (m) {
      var d = new Date(Number(m[1]), Number(m[2]), 0).getDate();
      if (d > 0) return d;
    }
    return 30;
  }

  function numFrom(id) {
    var el = $(id);
    if (!el) return 0;
    var v = Number(String(el.value).replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(v) ? v : 0;
  }

  /* 천 단위 콤마 포맷 (금액 입력 공통: 공급단가·입금액 계산기·고정지출) */
  function digitsOnly(value) { return String(value == null ? '' : value).replace(/[^0-9]/g, ''); }
  function withCommas(value, allowNegative) {
    var s = String(value == null ? '' : value).trim();
    var neg = allowNegative && s.charAt(0) === '-';
    var d = digitsOnly(s).replace(/^0+(?=\d)/, '');
    if (!d) return neg ? '-' : '';
    return (neg ? '-' : '') + d.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function parseNumber(value) {
    var d = digitsOnly(value);
    return d ? Number(d) : 0;
  }
  function setCommaValue(el, value, allowNegative) {
    if (!el) return;
    if (value == null || value === '') { el.value = ''; return; }
    el.value = withCommas(String(value), allowNegative);
  }
  function formatCommaInput(el) {
    var raw = el.value;
    var allowNegative = el.dataset.allowNegative === '1';
    var caret = (typeof el.selectionStart === 'number') ? el.selectionStart : raw.length;
    var digitsBefore = digitsOnly(raw.slice(0, caret)).length;
    var hasMinusBefore = allowNegative && raw.charAt(0) === '-' && caret > 0;
    var formatted = withCommas(raw, allowNegative);
    if (formatted === raw) return;
    el.value = formatted;
    if (document.activeElement === el && typeof el.setSelectionRange === 'function') {
      var pos = 0, seen = 0;
      if (hasMinusBefore && formatted.charAt(0) === '-') pos = 1;
      while (pos < formatted.length && seen < digitsBefore) {
        if (formatted.charAt(pos) >= '0' && formatted.charAt(pos) <= '9') seen++;
        pos++;
      }
      try { el.setSelectionRange(pos, pos); } catch (err) { /* ignore */ }
    }
  }
  function bindCommaInput(el) {
    if (!el || el.dataset.commaBound === '1') return;
    el.dataset.commaBound = '1';
    el.addEventListener('input', function () { formatCommaInput(el); });
    el.addEventListener('blur', function () { formatCommaInput(el); });
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function toMinutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return 0;
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function normTime(t) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim());
    if (!m) return null;
    var h = Number(m[1]), mi = Number(m[2]);
    if (h > 23 || mi > 59) return null;
    return pad2(h) + ':' + pad2(mi);
  }
  function parseTimes(str) {
    var list = String(str || '').split(',').map(normTime).filter(Boolean);
    if (!list.length) list = ['05:00', '07:00', '11:00', '14:00'];
    return list.sort(function (a, b) { return toMinutes(a) - toMinutes(b); });
  }

  /* ------------------------------------------------------------------ */
  /* 기본 데이터 (돌고래주유소 실측 스냅샷 / 곤지암 셀프 샘플 템플릿)     */
  /* ------------------------------------------------------------------ */
  function defaultDolgorae() {
    return {
      id: 'dolgorae',
      name: '돌고래주유소',
      region: '경기 광주',
      kind: '일반',
      mode: 'live',
      updated: '12/20 14:06',
      syncedAt: '2026-12-20T14:06:00+09:00',
      ebizUpdated: '12/18 11:22',
      tanks: [
        { id: 'T1', label: '경유주', fuel: 'diesel', role: 'dieselMain', vol: 25934, cap: 50000 },
        { id: 'T2', label: '휘발주', fuel: 'gasoline', role: 'gasMain', vol: 5581, cap: 50000 },
        { id: 'T3', label: '고급', fuel: 'premium', role: 'premium', vol: 16214, cap: 50000 },
        { id: 'T4', label: '경유보', fuel: 'diesel', role: 'aux', vol: 1583, cap: 50000 },
        { id: 'T5', label: '휘발', fuel: 'gasoline', role: 'aux', vol: 5164, cap: 50000 },
        { id: 'T6', label: '경유', fuel: 'diesel', role: 'aux', vol: 12412, cap: 50000 },
        { id: 'T7', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 1900, cap: 50000 }
      ],
      dailyAvg: { diesel: 20017, gasoline: 15484, premium: 1476, kerosene: 360 },
      intradaySales: null,
      salesHistory: [
        { date: '2026-12-16', period: '12/15 14:00 → 12/16 14:09', diesel: 23308, gasoline: 14643, premium: 666, kerosene: 200, total: 38817 },
        { date: '2026-12-17', period: '12/16 14:09 → 12/17 14:10', diesel: 22324, gasoline: 14630, premium: 1157, kerosene: 309, total: 38420 },
        { date: '2026-12-18', period: '12/17 14:10 → 12/18 14:04', diesel: 28716, gasoline: 20093, premium: 1642, kerosene: 626, total: 51077 },
        { date: '2026-12-19', period: '12/18 14:04 → 12/19 14:07', diesel: 17636, gasoline: 21095, premium: 1499, kerosene: 406, total: 40636 },
        { date: '2026-12-20', period: '12/19 14:07 → 12/20 14:06', diesel: 17125, gasoline: 16364, premium: 1540, kerosene: 316, total: 35345 },
        { date: '2026-12-21', period: '12/20 14:06 → 12/21 14:03', diesel: 19917, gasoline: 11984, premium: 1738, kerosene: 351, total: 33990 },
        { date: '2026-12-22', period: '12/21 14:03 → 12/22 14:08', diesel: 21852, gasoline: 12723, premium: 1279, kerosene: 474, total: 36328 }
      ],
      prices: {
        updated: '12/20 09:24',
        rows: [
          { name: '돌고래주유소', mine: true, gasoline: 1755, diesel: 1745, premium: 2240 },
          { name: '행정타운주유소', gasoline: 1755, diesel: 1745, premium: null },
          { name: '탄벌주유소', gasoline: 1773, diesel: 1763, premium: 2240 },
          { name: '광주제일주유소', gasoline: 1773, diesel: 1763, premium: null },
          { name: '청정에너지주유소', gasoline: 1765, diesel: 1765, premium: 2115 }
        ]
      },
      // v0.1.63: 💡 오늘의 가격 제안 (data/live.json dolgorae.priceAdvice 로 동기화 · 없으면 null)
      priceAdvice: null,
      // v0.1.70: 💰 실시간 추정 마진 (data/live.json dolgorae.liveMargin 로 동기화 · 없으면 null)
      liveMargin: null,
      connections: [
        { icon: '🛢️', name: '탱크몬 (하이레벨)', desc: '7개 탱크 재고 스냅샷', status: '연결됨', ok: true },
        { icon: '🧾', name: 'S-OIL e-Biz', desc: '여신 한도 · 주문 · 입고 대조', status: '연결됨', ok: true },
        { icon: '📋', name: 'oilreport 수급보고', desc: '매주 월요일 자동 제출', status: '연결됨', ok: true }
      ],
      settings: { cutoff: '18:00', arrival: '06:00', checks: '05:00, 07:00, 11:00, 14:00', priceAm: '09:12', pricePm: '18:12' },
      rules: { mainMin: 6000, baseDiesel: 28000, baseGasoline: 28000, premiumMin: 3000, premiumDrums: 80, keroseneMin: 2000, keroseneSet: 'set', weekendPre: true, dropMode: 'min' },
      deposit: { creditLimit: 0, arBalance: 0, waitAmount: 0 },
      expenses: [
        { name: '임대료', amount: 0 },
        { name: '인건비 (직원 4명)', amount: 0 }
      ],
      profitMode: 'pos',
      
      profit: null,
      monthlyPnL: [],
      recentOrders: [
        { title: '12/21(월) 06:00 예정 · 경유 20,000L + 등유 8,000L', desc: '등유 세트 주문 · 출하대기', status: '출하대기', cls: 'tag-warn' },
        { title: '12/19(토) 06:00 입고 · 경유 56,185L + 휘발유 28,196L', desc: '실출하량 · 탱크 실측 대조 완료', status: '입고완료', cls: 'tag-ok' },
        { title: '12/18(금) 06:00 입고 · 고급 16,000L (80드럼)', desc: '온산 출하 · 실측 확인', status: '입고완료', cls: 'tag-ok' }
      ],
      autoDeliveries: []
    };
  }

  function defaultGonjiam() {
    

    return {
      id: 'gonjiam',
      name: '곤지암 셀프 S-OIL',
      region: '경기 광주 곤지암읍',
      kind: '셀프',
      mode: 'live',
      updated: '12/25 09:23',
      syncedAt: '2026-12-25T09:23:00+09:00',
      tanks: [
        { id: 'T1', label: '경유', fuel: 'diesel', role: 'dieselMain', vol: 19374, cap: 50000 },
        { id: 'T2', label: '경유', fuel: 'diesel', role: 'aux', vol: 4458, cap: 50000 },
        { id: 'T3', label: '경유', fuel: 'diesel', role: 'aux', vol: 9296, cap: 50000 },
        { id: 'T4', label: '고급', fuel: 'premium', role: 'premium', vol: 11312, cap: 50000 },
        { id: 'T5', label: '휘발유', fuel: 'gasoline', role: 'gasMain', vol: 0, cap: 50000 },
        { id: 'T6', label: '휘발유', fuel: 'gasoline', role: 'aux', vol: 9163, cap: 50000 },
        { id: 'T7', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 1477, cap: 10000 }
      ],
      alerts: [],
      dailyAvg: null,
      salesHistory: [],
      intradaySales: null,
      prices: {
        updated: '불러오는 중',
        stationName: '',
        address: '',
        rows: []
      },
      // v0.1.63: 💡 오늘의 가격 제안 (data/live.json gonjiam.priceAdvice 로 동기화 · 없으면 null)
      priceAdvice: null,
      // v0.1.70: 💰 실시간 추정 마진 (data/live.json gonjiam.liveMargin 로 동기화 · 곤지암 화면에는 표시하지 않는다)
      liveMargin: null,
      connections: [
        { icon: '🛢️', name: '하이레벨 (탱크몬)', desc: '곤지암셀프 7개 탱크 스냅샷 반영', status: '반영됨', ok: true },
        { icon: '⛽', name: '오피넷 유가', desc: '곤지암Self주유소 · 주변 5곳 가격', status: '확인됨', ok: true },
        { icon: '🧾', name: 'S-OIL e-Biz', desc: '여신 한도 · 주문 · 입고 대조', status: '연결됨', ok: true },
        { icon: '📋', name: 'oilreport 수급보고', desc: '곤지암셀프 계정 연결됨 · 주간 보고 44~51주 제출 확인', status: '연결됨', ok: true }
      ],
      settings: { cutoff: '18:00', arrival: '06:00', checks: '05:00, 07:00, 11:00, 14:00', priceAm: '09:12', pricePm: '18:12' },
      rules: { mainMin: 6000, baseDiesel: 20000, baseGasoline: 20000, premiumMin: 3000, premiumDrums: 40, keroseneMin: 2000, keroseneSet: 'set', weekendPre: true, dropMode: 'min' },
      deposit: { creditLimit: 0, arBalance: 0, waitAmount: 0 },
      expenses: [
        { name: '임대료', amount: 0 },
        { name: '인건비', amount: 0 },
        { name: '기타', amount: 0 }
      ],
      profitMode: 'pos',
      profit: null,
      simplePnl: { margin: 0, cardFee: 0, other: 0 },
      monthlyPnL: [],
      reportHistory: [],
      recentOrders: [],
      autoDeliveries: []
    };
  }

  function freshState() {
    // v0.1.36: 곤지암 전용 진입은 자기저장 키(kimsojang.gonjiam.v1)에 곤지암 업장만 둔다 → 돌고래 데이터와 완전 분리
    if (isGonjiamMode()) {
      return {
        version: 2,
        activeStoreId: 'gonjiam',
        stores: [defaultGonjiam()],
        reservations: [],
        theme: 'light'
      };
    }
    return {
      version: 1,
      activeStoreId: 'dolgorae',
      stores: [defaultDolgorae(), defaultGonjiam()],
      reservations: [],
      theme: 'light'
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.stores) || !parsed.stores.length) return freshState();
      if (!Array.isArray(parsed.reservations)) parsed.reservations = [];
      
      if (!parsed.theme || parsed.theme === 'system') parsed.theme = 'light';
      if (isGonjiamMode()) {
        parsed.stores = parsed.stores.filter(function (s) { return s && s.id === 'gonjiam'; });
        if (!parsed.stores.length) return freshState();
        parsed.activeStoreId = 'gonjiam';
        var g = parsed.stores[0];
        if (!Array.isArray(g.alerts)) g.alerts = [];
        if (!Array.isArray(g.reportHistory)) g.reportHistory = [];
        if (!Array.isArray(g.salesHistory)) g.salesHistory = [];
        if (!Array.isArray(g.autoDeliveries)) g.autoDeliveries = [];
        if (!g.simplePnl || typeof g.simplePnl !== 'object') g.simplePnl = { margin: 0, cardFee: 0, other: 0 };
        if (!Array.isArray(g.expenses) || !g.expenses.length) g.expenses = defaultExpensesFor(g);
        return parsed;
      }
      if (!parsed.stores.some(function (s) { return s.id === parsed.activeStoreId; })) {
        parsed.activeStoreId = parsed.stores[0].id;
      }
      // v0.1.17: 기존 기기 저장본에 일일 판매량 추이 기본 기록이 없으면 채워 둔다 (이후 live.json 동기화로 갱신).
      parsed.stores.forEach(function (s) {
        if (s && s.id === 'dolgorae' && !Array.isArray(s.salesHistory)) {
          s.salesHistory = clone(defaultDolgorae().salesHistory);
        }
        // v0.1.28: 월별 손익(monthlyPnL)이 없으면 기본값(2026-11 확정 · 2026-12 정산 예정)으로 채운다 (이후 live.json 동기화로 갱신).
        if (s && s.id === 'dolgorae' && !Array.isArray(s.monthlyPnL)) {
          s.monthlyPnL = clone(defaultDolgorae().monthlyPnL);
        }
        if (s && s.id === 'gonjiam') {
          if (!Array.isArray(s.alerts)) s.alerts = [];
          if (!Array.isArray(s.reportHistory)) s.reportHistory = [];
          if (!Array.isArray(s.salesHistory)) s.salesHistory = [];
          if (!Array.isArray(s.autoDeliveries)) s.autoDeliveries = [];
          if (!s.simplePnl || typeof s.simplePnl !== 'object') s.simplePnl = { margin: 0, cardFee: 0, other: 0 };
        }
        // v0.1.81: 10분 자동 입고확인 — 기존 기기 저장본에 autoDeliveries 가 없으면 빈 배열로 채운다(이후 /api/hilevel/latest 로 갱신)
        if (s && s.id === 'dolgorae' && !Array.isArray(s.autoDeliveries)) s.autoDeliveries = [];
      });
      return parsed;
    } catch (err) {
      return freshState();
    }
  }

  var state = loadState();

  
  var STATION_PREF_KEY = 'ksj_owner_active_station_v1';
  if (!isGonjiamMode()) {
    try {
      var savedStation = localStorage.getItem(STATION_PREF_KEY);
      if ((savedStation === 'dolgorae' || savedStation === 'gonjiam') && state.stores.some(function (s) { return s.id === savedStation; })) {
        state.activeStoreId = savedStation;
      }
    } catch (err) { /* ignore */ }
  }

  function saveState() {
    try {
      
      var copy = JSON.parse(JSON.stringify(state));
      (copy.stores || []).forEach(function (st) {
        if (!st) return;
        if (st.id === 'dolgorae') { st.monthlyPnL = []; st.profit = null; }
        if (st.id === 'gonjiam') st.monthlyPnL = [];
        st.liveMargin = null;
        if (st.priceAdvice) delete st.priceAdvice.purchaseCost;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch (err) { /* 저장 공간 부족 등 무시 */ }
  }

  function activeStore() {
    return state.stores.filter(function (s) { return s.id === state.activeStoreId; })[0] || state.stores[0];
  }

  
  function currentStationId() {
    var s = activeStore();
    return (s && s.id === 'gonjiam') ? 'gonjiam' : 'dolgorae';
  }
  function isGonjiamStation() {
    return isGonjiamMode() || currentStationId() === 'gonjiam';
  }

  function defaultExpensesFor(store) {
    if (store.id === 'dolgorae') return [{ name: '임대료', amount: 0 }, { name: '인건비 (직원 4명)', amount: 0 }];
    return [{ name: '임대료', amount: 0 }, { name: '인건비', amount: 0 }, { name: '기타', amount: 0 }];
  }

  function totalExpenses(store) {
    return (store.expenses || []).reduce(function (sum, e) { return sum + (Number(e.amount) || 0); }, 0);
  }

  function roleTank(store, role) {
    return (store.tanks || []).filter(function (t) { return t.role === role; })[0] || null;
  }

  function thresholdFor(store, tank) {
    var r = store.rules || {};
    if (tank.role === 'dieselMain' || tank.role === 'gasMain') return Number(r.mainMin) || 0;
    if (tank.role === 'premium') return Number(r.premiumMin) || 0;
    if (tank.role === 'kerosene') return Number(r.keroseneMin) || 0;
    return 0;
  }

  /* ------------------------------------------------------------------ */
  /* 실시간 데이터 동기화 (data/live.json)                                */
  /* 돌고래주유소의 운영 데이터만 반영하고, 기기 설정(settings·rules·      */
  /* expenses·profit·업장 추가/곤지암 등)은 localStorage 값을 그대로 둔다. */
  /* ------------------------------------------------------------------ */
  var liveSync = { loading: false, ok: false, at: null, error: null };
  var opinetLive = { ok: false, at: null, atMs: null };

  function fmtClock(d) {
    d = d || new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  
  function fmtKstLabel(iso) {
    var t = Date.parse(iso || '');
    if (!isFinite(t)) return '';
    var d = new Date(t + 9 * 3600 * 1000);
    return pad2(d.getUTCMonth() + 1) + '/' + pad2(d.getUTCDate()) + ' ' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
  }

  function fetchOpinetPrices() {
    return fetch(OPINET_PRICES_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (res) {
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      return res.json();
    }).then(function (data) {
      if (!data || !data.ok || !Array.isArray(data.stations) || !data.stations.length) return null;
      return data;
    }).catch(function () { return null; });
  }

  /* API 실패 시 null → live.json의 유가가 그대로 남는다(폴백). */
  function applyOpinetPrices(data) {
    if (!data || !Array.isArray(data.stations)) return false;
    var store = state.stores.filter(function (s) { return s.id === 'dolgorae'; })[0];
    if (!store) return false;
    var rows = data.stations.filter(function (s) { return s && s.name; }).map(function (s) {
      return {
        name: String(s.name),
        mine: !!s.mine,
        gasoline: (typeof s.gasoline === 'number' && isFinite(s.gasoline)) ? s.gasoline : null,
        diesel: (typeof s.diesel === 'number' && isFinite(s.diesel)) ? s.diesel : null,
        premium: (typeof s.premium === 'number' && isFinite(s.premium)) ? s.premium : null
      };
    });
    if (!rows.length) return false;
    store.prices = {
      updated: fmtKstLabel(data.updatedAt) || (store.prices && store.prices.updated) || '',
      updatedAt: data.updatedAt || null,
      changedAt: data.changedAt || null,
      source: data.source || 'opinet-api',
      liveApi: true,
      rows: rows
    };
    return true;
  }

  /* ------------------------------------------------------------------ */
  
  /*   Worker v9 가 10분마다 하이레벨에서 돌고래·곤지암 재고와 금일 판매량을 */
  /*   조회해 KV hilevel:latest 에 쌓는다. 앱은 live.json 보다 더 최신인    */
  /*   지점만 updated · tanks(vol만) · intradaySales · alerts 로 덮어쓴다.   */
  /* ------------------------------------------------------------------ */
  function fetchHilevelLatest() {
    return fetch(HILEVEL_LATEST_URL + '?t=' + Date.now(), { cache: 'no-store' }).then(function (res) {
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      return res.json();
    }).then(function (data) {
      if (!data || !data.ok) return null;
      return data;
    }).catch(function () { return null; });
  }

  function parseSyncedMs(s) {
    if (s == null) return NaN;
    var t = Date.parse(String(s));
    return isFinite(t) ? t : NaN;
  }

  /* 한 지점만 안전하게 덮어쓴다: updated · tanks[].vol · intradaySales · alerts (그 외 필드는 그대로) */
  function applyHilevelStation(store, src, liveSyncedAt) {
    if (!store || !src || typeof src !== 'object') return false;
    var srcMs = parseSyncedMs(src.syncedAt);
    if (!isFinite(srcMs)) return false;
    var liveMs = parseSyncedMs(liveSyncedAt != null ? liveSyncedAt : store.syncedAt);
    /* live.json 보다 더 최신일 때만 (같거나 더 오래되면 live.json 우선) */
    if (isFinite(liveMs) && srcMs <= liveMs) return false;
    var applied = false;

    if (typeof src.updated === 'string' && src.updated) {
      store.updated = src.updated;
      applied = true;
    }

    /* tanks: vol 만 안전 갱신 — 라벨·유종·역할·용량은 그대로 둔다.
       곤지암은 「재고 입력」으로 직접 고친 적(store.manualAt)이 있으면 건드리지 않는다. */
    if (Array.isArray(src.tanks) && src.tanks.length && !(store.id === 'gonjiam' && store.manualAt)) {
      var volById = {};
      src.tanks.forEach(function (t) {
        if (t && t.id != null && t.vol != null && isFinite(Number(t.vol))) {
          volById[String(t.id)] = Math.max(0, Math.round(Number(t.vol)));
        }
      });
      var touched = false;
      (store.tanks || []).forEach(function (t) {
        if (t && volById[String(t.id)] != null) { t.vol = volById[String(t.id)]; touched = true; }
      });
      if (touched) applied = true;
    }

    /* intradaySales — applyLive* 와 같은 형식으로 정규화 */
    if (src.intradaySales && typeof src.intradaySales === 'object') {
      var ids = src.intradaySales;
      var hnum = function (k) {
        var n = Number(ids[k]);
        return (isFinite(n) && n > 0) ? Math.round(n) : 0;
      };
      var hd = hnum('diesel'), hg = hnum('gasoline'), hp = hnum('premium'), hk = hnum('kerosene');
      var htotal = hnum('total');
      if (!htotal) htotal = hd + hg + hp + hk;
      store.intradaySales = {
        baseAt: ids.baseAt != null ? String(ids.baseAt) : '',
        asOf: ids.asOf != null ? String(ids.asOf) : '',
        diesel: hd,
        gasoline: hg,
        premium: hp,
        kerosene: hk,
        total: htotal,
        deliveryAdjusted: !!ids.deliveryAdjusted,
        transferDetected: !!ids.transferDetected,
        transferLiters: (isFinite(Number(ids.transferLiters)) && Number(ids.transferLiters) > 0) ? Math.round(Number(ids.transferLiters)) : 0,
        transferNote: ids.transferNote != null ? String(ids.transferNote) : '',
        note: ids.note != null ? String(ids.note) : ''
      };
      applied = true;
    }

    if (Array.isArray(src.alerts)) {
      store.alerts = src.alerts.filter(function (a) { return a != null && String(a).trim(); }).map(String);
      applied = true;
    }

    if (applied) store.syncedAt = String(src.syncedAt);
    return applied;
  }

  /* ------------------------------------------------------------------ */
  
  /*   Worker 가 10분마다 직전 정상값 대비 +5,000 L 이상 급증한 유종을 감지해   */
  /*   hilevel:latest.autoDeliveries 에 { station, fuel, date, detectedAt,      */
  /*   deltaLiters, tanks } 로 남긴다. 앱은 같은 날짜·같은 유종의               */
  /*   배차대기/출하대기 주문만 `입고확인`(초록) +                              */
  /*   `탱크 입고 확인 (실출하 확인 전)` 으로 바꿔 보여 준다(v0.1.82 단순화).   */
  /*   live.json 이 입고완료(실출하량)로 갱신되면 그 표시가 우선한다.            */
  /* ------------------------------------------------------------------ */
  function normalizeAutoDeliveries(list) {
    return (Array.isArray(list) ? list : []).filter(function (r) {
      return r && typeof r === 'object' && r.fuel && r.date && Number(r.deltaLiters) > 0;
    }).map(function (r) {
      var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(r.date));
      return {
        station: r.station != null ? String(r.station) : '',
        fuel: String(r.fuel),
        date: String(r.date),
        mo: m ? Number(m[2]) : 0,
        d: m ? Number(m[3]) : 0,
        detectedAt: r.detectedAt != null ? String(r.detectedAt) : '',
        deltaLiters: Math.round(Number(r.deltaLiters) || 0),
        tanks: Array.isArray(r.tanks) ? r.tanks.map(function (t) {
          return { id: t && t.id != null ? String(t.id) : '', deltaLiters: Math.round(Number(t && t.deltaLiters) || 0) };
        }) : []
      };
    });
  }

  /* 주문 제목에서 유종 추출 — '12/29(화) 07:00 입고 · 경유 28,000L' → ['diesel'] */
  function autoOrderFuels(title) {
    var s = String(title == null ? '' : title);
    var fuels = [];
    if (/고급\s*휘발유|고급/.test(s)) { fuels.push('premium'); s = s.replace(/고급\s*휘발유|고급/g, ' '); }
    if (/휘발유|무연/.test(s)) { fuels.push('gasoline'); s = s.replace(/휘발유|무연/g, ' '); }
    if (/경유/.test(s)) { fuels.push('diesel'); s = s.replace(/경유/g, ' '); }
    if (/등유/.test(s)) { fuels.push('kerosene'); s = s.replace(/등유/g, ' '); }
    return fuels;
  }

  /* 주문 제목의 M/D — '12/29(화) …' → { mo: 12, d: 29 } */
  function autoOrderMonthDay(title) {
    var m = /(\d{1,2})\s*\/\s*(\d{1,2})/.exec(String(title == null ? '' : title));
    if (!m) return null;
    var mo = Number(m[1]), d = Number(m[2]);
    if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null;
    return { mo: mo, d: d };
  }

  /* 배차대기/출하대기 주문 + 같은 날짜·같은 유종 autoDeliveries → 입고확인 전환값 */
  function autoReceiveMatch(order, autoDeliveries) {
    if (!order) return null;
    var status = String(order.status == null ? '' : order.status);
    if (status.indexOf('배차대기') === -1 && status.indexOf('출하대기') === -1) return null;
    var md = autoOrderMonthDay(order.title);
    if (!md) return null;
    var fuels = autoOrderFuels(order.title);
    if (!fuels.length) return null;
    var sum = 0, matched = 0;
    (autoDeliveries || []).forEach(function (r) {
      if (!r || fuels.indexOf(String(r.fuel)) === -1) return;
      if (Number(r.mo) !== md.mo || Number(r.d) !== md.d) return;
      var L = Number(r.deltaLiters);
      if (!(L > 0)) return;
      sum += L; matched++;
    });
    if (!(matched > 0) || !(sum > 0)) return null;
    return { deltaLiters: Math.round(sum), matched: matched, status: '입고확인', cls: 'tag-ok' };
  }

  function autoReceiveDesc(deltaLiters) {
    
    return '탱크 입고 확인 (실출하 확인 전)';
  }

  /* GET /api/hilevel/latest 최상위 autoDeliveries(양 지점) → 각 지점 store.autoDeliveries */
  function applyHilevelAutoDeliveries(hl) {
    if (!hl || !Array.isArray(hl.autoDeliveries)) return false;
    ['dolgorae', 'gonjiam'].forEach(function (id) {
      var store = state.stores.filter(function (s) { return s.id === id; })[0];
      if (!store) return;
      store.autoDeliveries = normalizeAutoDeliveries(hl.autoDeliveries.filter(function (r) {
        return r && typeof r === 'object' && String(r.station || '') === id;
      }));
    });
    return true;
  }

  /* 응답의 dolgorae / gonjiam 을 각각 자기 지점에만 반영한다 (반대 지점 값으로 대체 금지) */
  function applyHilevelLatest(hl, liveData) {
    if (!hl || typeof hl !== 'object') return false;
    var out = false;
    ['dolgorae', 'gonjiam'].forEach(function (id) {
      var store = state.stores.filter(function (s) { return s.id === id; })[0];
      if (!store || !hl[id]) return;
      var liveAt = (liveData && liveData[id]) ? liveData[id].syncedAt : null;
      if (applyHilevelStation(store, hl[id], liveAt)) out = true;
    });
    
    if (applyHilevelAutoDeliveries(hl)) out = true;
    return out;
  }

  function applyLiveDolgorae(live) {
    if (!live || typeof live !== 'object') return false;
    var store = state.stores.filter(function (s) { return s.id === 'dolgorae'; })[0];
    if (!store) return false;
    var applied = false;

    if (typeof live.updated === 'string' && live.updated) {
      store.updated = live.updated;
      applied = true;
    }

    if (Array.isArray(live.tanks) && live.tanks.length) {
      var prev = {};
      (store.tanks || []).forEach(function (t) { prev[t.id] = t; });
      var tanks = live.tanks.filter(function (t) {
        return t && t.id != null && t.vol != null && isFinite(Number(t.vol));
      }).map(function (t) {
        var base = prev[t.id] || {};
        return {
          id: String(t.id),
          label: t.label != null ? String(t.label) : (base.label || String(t.id)),
          fuel: t.fuel || base.fuel || 'diesel',
          role: t.role || base.role || 'aux',
          vol: Math.max(0, Number(t.vol) || 0),
          cap: Number(t.cap) || base.cap || 50000
        };
      });
      if (tanks.length) { store.tanks = tanks; applied = true; }
    }

    if (live.dailyAvg && typeof live.dailyAvg === 'object') {
      store.dailyAvg = {
        diesel: Number(live.dailyAvg.diesel) || 0,
        gasoline: Number(live.dailyAvg.gasoline) || 0,
        premium: Number(live.dailyAvg.premium) || 0,
        kerosene: Number(live.dailyAvg.kerosene) || 0
      };
      applied = true;
    }

    // 일일 판매량 추이 (24시간 순출고 기록, 날짜 오름차순)
    if (Array.isArray(live.dailySalesHistory)) {
      store.salesHistory = live.dailySalesHistory.filter(function (e) {
        return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
      }).map(function (e) {
        var d = Math.max(0, Number(e.diesel) || 0);
        var g = Math.max(0, Number(e.gasoline) || 0);
        var p = Math.max(0, Number(e.premium) || 0);
        var k = Math.max(0, Number(e.kerosene) || 0);
        var sum = d + g + p + k;
        var total = (e.total != null && isFinite(Number(e.total)) && Number(e.total) > 0) ? Math.round(Number(e.total)) : sum;
        return {
          date: String(e.date),
          period: e.period != null ? String(e.period) : '',
          diesel: Math.round(d),
          gasoline: Math.round(g),
          premium: Math.round(p),
          kerosene: Math.round(k),
          total: total
        };
      }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      applied = true;
    }

    // v0.1.45: 금일 현재까지 판매량 (직전 14시 마감 이후 누적 순출고 · live.json dolgorae.intradaySales)
    if (live.intradaySales && typeof live.intradaySales === 'object') {
      var ids = live.intradaySales;
      var idNum = function (k) {
        var n = Number(ids[k]);
        return (isFinite(n) && n > 0) ? Math.round(n) : 0;
      };
      var idDiesel = idNum('diesel');
      var idGasoline = idNum('gasoline');
      var idPremium = idNum('premium');
      var idKerosene = idNum('kerosene');
      var idTotal = idNum('total');
      if (!idTotal) idTotal = idDiesel + idGasoline + idPremium + idKerosene;
      store.intradaySales = {
        baseAt: ids.baseAt != null ? String(ids.baseAt) : '',
        asOf: ids.asOf != null ? String(ids.asOf) : '',
        diesel: idDiesel,
        gasoline: idGasoline,
        premium: idPremium,
        kerosene: idKerosene,
        total: idTotal,
        deliveryAdjusted: !!ids.deliveryAdjusted,
        transferDetected: !!ids.transferDetected,
        transferLiters: (isFinite(Number(ids.transferLiters)) && Number(ids.transferLiters) > 0) ? Math.round(Number(ids.transferLiters)) : 0,
        transferNote: ids.transferNote != null ? String(ids.transferNote) : '',
        note: ids.note != null ? String(ids.note) : ''
      };
      applied = true;
    }

    

    if (live.prices && Array.isArray(live.prices.rows)) {
      var rows = live.prices.rows.filter(function (r) { return r && r.name; }).map(function (r) {
        return {
          name: String(r.name),
          mine: !!r.mine,
          gasoline: (typeof r.gasoline === 'number' && isFinite(r.gasoline)) ? r.gasoline : null,
          diesel: (typeof r.diesel === 'number' && isFinite(r.diesel)) ? r.diesel : null,
          premium: (typeof r.premium === 'number' && isFinite(r.premium)) ? r.premium : null
        };
      });
      if (rows.length) {
        store.prices = { updated: live.prices.updated || (store.prices && store.prices.updated) || '', rows: rows };
        applied = true;
      }
    }

    // v0.1.63: 💡 오늘의 가격 제안 (매일 09:12 유가 모니터링이 dolgorae.priceAdvice 를 갱신 · 없으면 기존 값 유지)
    if (live.priceAdvice && typeof live.priceAdvice === 'object') {
      var padv = normalizePriceAdvice(live.priceAdvice);
      if (padv) { store.priceAdvice = padv; pnlAttachPurchaseCost(store, 'dolgorae'); applied = true; }
    } else if (live.priceAdvice === null) {
      store.priceAdvice = null;
    }

    

    // e-Biz 여신 한도·채권잔액·출하대기주문 → 입금액 계산기(deposit)
    if (live.ebiz && typeof live.ebiz === 'object') {
      var eb = live.ebiz;
      var touched = false;
      if (!store.deposit) store.deposit = { creditLimit: 0, arBalance: 0, waitAmount: 0 };
      ['creditLimit', 'arBalance', 'waitAmount'].forEach(function (k) {
        if (eb[k] != null && isFinite(Number(eb[k]))) { store.deposit[k] = Number(eb[k]); touched = true; }
      });
      if (eb.updated) store.ebizUpdated = String(eb.updated);
      if (touched) applied = true;
    }

    if (Array.isArray(live.orders)) {
      store.recentOrders = live.orders.filter(function (o) { return o && o.title; }).map(function (o) {
        return {
          title: String(o.title),
          desc: cleanOrderDesc(o.desc != null ? String(o.desc) : '', o.status != null ? String(o.status) : '', o),
          status: o.status != null ? String(o.status) : '',
          cls: o.cls || 'tag-neutral',
          tanks: o.tanks,
          note: o.note,
          tanksByFuel: o.tanksByFuel
        };
      });
      applied = true;
    }

    if (Array.isArray(live.connections)) {
      store.connections = live.connections.filter(function (c) { return c && c.name; }).map(function (c) {
        return {
          icon: c.icon || '',
          name: String(c.name),
          desc: c.desc != null ? String(c.desc) : '',
          status: c.status || (c.ok ? '연결됨' : '미연결'),
          ok: !!c.ok
        };
      });
      applied = true;
    }

    if (live.syncedAt) store.syncedAt = String(live.syncedAt);
    store.mode = 'live';
    return applied;
  }

  
  function normalizeGonjiamMonthlyPnL(list) {
    return (Array.isArray(list) ? list : []).filter(function (m) {
        return m && /^\d{4}-\d{2}$/.test(String(m.key || ''));
      }).map(function (m) {
        var fuels = Array.isArray(m.fuels) ? m.fuels.filter(function (f) { return f && f.label != null; }).map(function (f) {
          return {
            fuel: f.fuel || 'diesel',
            label: String(f.label),
            volume: Number(f.volume) || 0,
            price: Number(f.price) || 0,
            perLiter: f.perLiter != null ? Number(f.perLiter) : null,
            estRevenue: Number(f.estRevenue) || 0,
            margin: Number(f.margin) || 0
          };
        }) : [];
        var inc = (m.incentives && typeof m.incentives === 'object') ? m.incentives : null;
        return {
          key: String(m.key),
          monthLabel: m.monthLabel != null ? String(m.monthLabel) : String(m.key),
          shortLabel: m.shortLabel != null ? String(m.shortLabel) : String(m.key),
          basis: m.basis != null ? String(m.basis) : '',
          tag: m.tag != null ? String(m.tag) : '',
          volumeLabel: m.volumeLabel != null ? String(m.volumeLabel) : '',
          updated: m.updated != null ? String(m.updated) : '',
          volume: m.volume != null ? Number(m.volume) : null,
          inboundVolume: m.inboundVolume != null ? Number(m.inboundVolume) : null,
          estRevenue: m.estRevenue != null ? Number(m.estRevenue) : null,
          purchaseTotal: m.purchaseTotal != null ? Number(m.purchaseTotal) : null,
          purchaseSupply: m.purchaseSupply != null ? Number(m.purchaseSupply) : null,
          purchaseVat: m.purchaseVat != null ? Number(m.purchaseVat) : null,
          stockAdj: m.stockAdj != null ? Number(m.stockAdj) : null,
          costAdjusted: m.costAdjusted != null ? Number(m.costAdjusted) : null,
          marginTotal: m.marginTotal != null ? Number(m.marginTotal) : null,
          marginPerLiter: m.marginPerLiter != null ? Number(m.marginPerLiter) : null,
          marginSupply: m.marginSupply != null ? Number(m.marginSupply) : null,
          cardFee: m.cardFee != null ? Number(m.cardFee) : null,
          cardFeeNote: m.cardFeeNote != null ? String(m.cardFeeNote) : '',
          rent: m.rent != null ? Number(m.rent) : null,
          labor: m.labor != null ? Number(m.labor) : null,
          salesIncentive: m.salesIncentive != null ? Number(m.salesIncentive) : null,
          netProfit: m.netProfit != null ? Number(m.netProfit) : null,
          netProfitVatIncluded: m.netProfitVatIncluded != null ? Number(m.netProfitVatIncluded) : null,
          netProfitWithSalesIncentive: m.netProfitWithSalesIncentive != null ? Number(m.netProfitWithSalesIncentive) : null,
          netProfitWithAllIncentives: m.netProfitWithAllIncentives != null ? Number(m.netProfitWithAllIncentives) : null,
          fixedCostNote: m.fixedCostNote != null ? String(m.fixedCostNote) : '',
          fuels: fuels,
          incentives: inc ? {
            note: inc.note != null ? String(inc.note) : '',
            total: Number(inc.total) || 0,
            items: Array.isArray(inc.items) ? inc.items.filter(function (it) { return it && it.name != null; }).map(function (it) {
              return { name: String(it.name), amount: Number(it.amount) || 0 };
            }) : []
          } : null,
          footnote: m.footnote != null ? String(m.footnote) : ''
        };
});;
  }

  


  function applyLiveGonjiam(live) {
    if (!live || typeof live !== 'object') return false;
    var store = state.stores.filter(function (s) { return s.id === 'gonjiam'; })[0];
    if (!store) return false;
    var applied = false;

    if (typeof live.updated === 'string' && live.updated) {
      store.updated = live.updated;
      applied = true;
    }
    if (typeof live.region === 'string' && live.region) store.region = live.region;
    if (typeof live.address === 'string' && live.address) store.address = live.address;

    if (Array.isArray(live.tanks) && live.tanks.length && !store.manualAt) {
      var prev = {};
      (store.tanks || []).forEach(function (t) { prev[t.id] = t; });
      var tanks = live.tanks.filter(function (t) {
        return t && t.id != null && t.vol != null && isFinite(Number(t.vol));
      }).map(function (t) {
        var base = prev[t.id] || {};
        return {
          id: String(t.id),
          label: t.label != null ? String(t.label) : (base.label || String(t.id)),
          fuel: t.fuel || base.fuel || 'diesel',
          role: t.role || base.role || 'aux',
          vol: Math.max(0, Number(t.vol) || 0),
          cap: Number(t.cap) || base.cap || 50000
        };
      });
      if (tanks.length) { store.tanks = tanks; applied = true; }
    }

    if (Array.isArray(live.alerts)) {
      store.alerts = live.alerts.filter(function (a) { return a != null && String(a).trim(); }).map(String);
      applied = true;
    }

    if (live.dailyAvg && typeof live.dailyAvg === 'object') {
      store.dailyAvg = {
        diesel: Number(live.dailyAvg.diesel) || 0,
        gasoline: Number(live.dailyAvg.gasoline) || 0,
        premium: Number(live.dailyAvg.premium) || 0,
        kerosene: Number(live.dailyAvg.kerosene) || 0
      };
      applied = true;
    }

    // v0.1.56: 곤지암 일일 판매량 추이 (24시간 순출고 기록, 날짜 오름차순) — live.json gonjiam.dailySalesHistory
    // 돌고래 dolgorae.dailySalesHistory 와 같은 형식 · 완전히 분리 — 필드가 없으면 기존 salesHistory 를 유지한다.
    if (Array.isArray(live.dailySalesHistory)) {
      store.salesHistory = live.dailySalesHistory.filter(function (e) {
        return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
      }).map(function (e) {
        var d = Math.max(0, Number(e.diesel) || 0);
        var g = Math.max(0, Number(e.gasoline) || 0);
        var p = Math.max(0, Number(e.premium) || 0);
        var k = Math.max(0, Number(e.kerosene) || 0);
        var sum = d + g + p + k;
        var total = (e.total != null && isFinite(Number(e.total)) && Number(e.total) > 0) ? Math.round(Number(e.total)) : sum;
        return {
          date: String(e.date),
          period: e.period != null ? String(e.period) : '',
          diesel: Math.round(d),
          gasoline: Math.round(g),
          premium: Math.round(p),
          kerosene: Math.round(k),
          total: total
        };
      }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      applied = true;
    }

    // v0.1.46: 곤지암 금일 현재까지 판매량 (직전 14시 마감 이후 누적 순출고 · live.json gonjiam.intradaySales)
    // 돌고래 dolgorae.intradaySales 와 완전히 분리 — 필드가 없으면 null 로 두어 곤지암 화면에서 카드를 숨긴다.
    if (live.intradaySales && typeof live.intradaySales === 'object') {
      var gids = live.intradaySales;
      var gidNum = function (k) {
        var n = Number(gids[k]);
        return (isFinite(n) && n > 0) ? Math.round(n) : 0;
      };
      var gidDiesel = gidNum('diesel');
      var gidGasoline = gidNum('gasoline');
      var gidPremium = gidNum('premium');
      var gidKerosene = gidNum('kerosene');
      var gidTotal = gidNum('total');
      if (!gidTotal) gidTotal = gidDiesel + gidGasoline + gidPremium + gidKerosene;
      store.intradaySales = {
        baseAt: gids.baseAt != null ? String(gids.baseAt) : '',
        asOf: gids.asOf != null ? String(gids.asOf) : '',
        diesel: gidDiesel,
        gasoline: gidGasoline,
        premium: gidPremium,
        kerosene: gidKerosene,
        total: gidTotal,
        deliveryAdjusted: !!gids.deliveryAdjusted,
        transferDetected: !!gids.transferDetected,
        transferLiters: (isFinite(Number(gids.transferLiters)) && Number(gids.transferLiters) > 0) ? Math.round(Number(gids.transferLiters)) : 0,
        transferNote: gids.transferNote != null ? String(gids.transferNote) : '',
        note: gids.note != null ? String(gids.note) : ''
      };
      applied = true;
    } else {
      store.intradaySales = null;
    }

    if (live.prices && Array.isArray(live.prices.rows)) {
      var rows = live.prices.rows.filter(function (r) { return r && r.name; }).map(function (r) {
        return {
          name: String(r.name),
          mine: !!r.mine,
          gasoline: (typeof r.gasoline === 'number' && isFinite(r.gasoline)) ? r.gasoline : null,
          diesel: (typeof r.diesel === 'number' && isFinite(r.diesel)) ? r.diesel : null,
          premium: (typeof r.premium === 'number' && isFinite(r.premium)) ? r.premium : null
        };
      });
      store.prices = {
        updated: live.prices.updated || (store.prices && store.prices.updated) || '',
        source: live.prices.source || 'opinet-api',
        stationName: live.prices.stationName || '',
        address: live.prices.address || '',
        opinetId: live.prices.opinetId || '',
        rows: rows
      };
      applied = true;
    }

    // v0.1.63: 💡 오늘의 가격 제안 (곤지암 전용 · 매일 09:12 유가 모니터링이 gonjiam.priceAdvice 를 갱신 · 없으면 기존 값 유지)
    if (live.priceAdvice && typeof live.priceAdvice === 'object') {
      var gpadv = normalizePriceAdvice(live.priceAdvice);
      if (gpadv) { store.priceAdvice = gpadv; pnlAttachPurchaseCost(store, 'gonjiam'); applied = true; }
    } else if (live.priceAdvice === null) {
      store.priceAdvice = null;
    }

    

    // v0.1.38: 곤지암 e-Biz 여신 한도·채권잔액·출하대기주문 → 입금액 계산기(deposit)
    // creditLimit 이 null 이면 사용자가 「주문·입금」 탭에 직접 입력한 값을 그대로 유지한다.
    if (live.ebiz && typeof live.ebiz === 'object') {
      var geb = live.ebiz;
      var ebTouched = false;
      if (!store.deposit) store.deposit = { creditLimit: 0, arBalance: 0, waitAmount: 0 };
      ['creditLimit', 'arBalance', 'waitAmount'].forEach(function (k) {
        if (geb[k] != null && geb[k] !== '' && isFinite(Number(geb[k]))) { store.deposit[k] = Number(geb[k]); ebTouched = true; }
      });
      if (geb.updated) store.ebizUpdated = String(geb.updated);
      if (ebTouched) applied = true;
    }

    // v0.1.38: 곤지암 최근 주문/배차대기/출하완료 요약 (live.json gonjiam.orders · 민감 식별자 제외)
    if (Array.isArray(live.orders)) {
      store.recentOrders = live.orders.filter(function (o) { return o && o.title; }).map(function (o) {
        return {
          title: String(o.title),
          desc: cleanOrderDesc(o.desc != null ? String(o.desc) : '', o.status != null ? String(o.status) : '', o),
          status: o.status != null ? String(o.status) : '',
          cls: o.cls || 'tag-neutral',
          tanks: o.tanks,
          note: o.note,
          tanksByFuel: o.tanksByFuel
        };
      });
      applied = true;
    }

    if (Array.isArray(live.connections) && live.connections.length) {
      store.connections = live.connections.filter(function (c) { return c && c.name; }).map(function (c) {
        return {
          icon: c.icon || '',
          name: String(c.name),
          desc: c.desc != null ? String(c.desc) : '',
          status: c.status || (c.ok ? '연결됨' : '미연결'),
          ok: !!c.ok
        };
      });
      applied = true;
    }

    

    // v0.1.40: 곤지암 주간 수급보고 이력 (live.json gonjiam.reportHistory) — 현황 탭 카드·이력 모달용
    if (Array.isArray(live.reportHistory)) {
      store.reportHistory = live.reportHistory.filter(function (n) {
        return n && n.id != null && String(n.id).trim();
      }).map(function (n) {
        return {
          id: String(n.id),
          title: n.title != null ? String(n.title) : '',
          subtitle: n.subtitle != null ? String(n.subtitle) : '',
          period: n.period != null ? String(n.period) : '',
          summary: n.summary != null ? String(n.summary) : '',
          avgDrums: n.avgDrums != null ? String(n.avgDrums) : '',
          avgLiters: n.avgLiters != null ? String(n.avgLiters) : '',
          totalSales: n.totalSales != null ? String(n.totalSales) : '',
          totalInbound: n.totalInbound != null ? String(n.totalInbound) : '',
          startStock: n.startStock != null ? String(n.startStock) : '',
          endStock: n.endStock != null ? String(n.endStock) : '',
          rows: Array.isArray(n.rows) ? n.rows.filter(function (r) { return r && r.fuel != null; }).map(function (r) {
            return {
              fuel: String(r.fuel),
              inbound: r.inbound != null ? String(r.inbound) : '',
              avg: r.avg != null ? String(r.avg) : '',
              avgL: r.avgL != null ? String(r.avgL) : '',
              sales: r.sales != null ? String(r.sales) : ''
            };
          }) : [],
          note: n.note != null ? String(n.note) : '',
          submittedAt: n.submittedAt != null ? String(n.submittedAt) : '',
          active: n.active !== false
        };
      });
      applied = true;
    }

    if (live.syncedAt) store.syncedAt = String(live.syncedAt);
    store.mode = 'live';
    return applied;
  }

  function renderSyncStatus() {
    var el = $('liveSyncState');
    var btn = $('liveRefreshBtn');
    if (el) {
      el.classList.toggle('is-loading', liveSync.loading);
      el.classList.toggle('is-error', !liveSync.loading && !liveSync.ok && liveSync.at != null);
      if (liveSync.loading) el.textContent = '동기화 중…';
      else if (liveSync.ok) el.textContent = '실시간 연동됨';
      else if (liveSync.at != null) el.textContent = '오프라인 · 마지막 값';
      else el.textContent = '실시간 연동 확인 중';
    }
    if (btn) {
      btn.classList.toggle('is-spinning', liveSync.loading);
      btn.disabled = liveSync.loading;
      btn.setAttribute('aria-busy', liveSync.loading ? 'true' : 'false');
    }
  }

  function syncTimeLabel(store) {
    if (store.mode !== 'live') return '샘플 템플릿 · 계정 미연결';
    if (store.id !== 'dolgorae') return '마지막 동기화 ' + store.updated;
    if (liveSync.loading) return '실시간 동기화 중…';
    if (liveSync.ok) return '실시간 연동됨 · ' + fmtClock(liveSync.at) + ' 동기화';
    if (liveSync.at != null) return '오프라인 · 마지막 값 ' + store.updated;
    return '실시간 연동 대기 · ' + store.updated;
  }

  function syncLive(manual) {
    if (liveSync.loading) return Promise.resolve(false);
    liveSync.loading = true;
    renderSyncStatus();
    var url = LIVE_URL + '?t=' + Date.now();
    var liveReq = fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      // v0.1.71: 서비스 워커가 오프라인 캐시 폴백으로 응답한 경우(신선한 데이터 아님) → 기존처럼 '오프라인 · 마지막 값'으로 처리
      if (res.headers && res.headers.get('X-KSJ-Cache') === 'hit') throw new Error('offline-cache');
      return res.json();
    });
    if (isGonjiamMode()) {
      // v0.1.36: 곤지암 전용 — live.json 의 gonjiam 섹션만 읽는다 (돌고래 오피넷 API 데이터는 호출하지 않음)
      // v0.1.59: 하이레벨 10분 자동 조회(GET /api/hilevel/latest)도 이어서 호출해 gonjiam 이 더 최신일 때만 덮어쓴다.
      return liveReq.then(function (data) {
        var gok = applyLiveGonjiam(data && data.gonjiam);
        if (!gok) throw new Error('live.json gonjiam 형식 오류');
        // v0.1.37: 곤지암도 공통 marketSignal은 '참고 지표'로 표시한다 (돌고래 섹션은 읽지 않는다)
        syncMarketSignal(data ? data.marketSignal : null);
        return fetchHilevelLatest().then(function (hl) {
          if (hl) applyHilevelLatest(hl, data);
          liveSync.loading = false;
          liveSync.ok = true;
          liveSync.error = null;
          liveSync.at = new Date();
          saveState();
          renderStore();
          syncPriceAdviceModal();   // v0.1.63: 곤지암 제안을 오늘 아직 안 봤으면 자동 팝업
          if (manual) toast('곤지암셀프 데이터를 불러왔어요');
          return true;
        });
      }).catch(function (err) {
        liveSync.loading = false;
        liveSync.ok = false;
        liveSync.error = (err && err.message) ? err.message : String(err);
        if (liveSync.at == null) liveSync.at = new Date();
        renderSyncStatus();
        renderConnections(activeStore());
        saveState();
        if (manual) toast('실시간 데이터를 불러오지 못했어요');
        // v0.1.66: 오프라인이어도 푸시 딥링크면 저장된 제안으로 팝업을 연다
        if (priceAdviceDeepLinkPending) syncPriceAdviceModal();
        return false;
      });
    }
    
    var opinetSkip = !!(opinetLive.atMs && (Date.now() - opinetLive.atMs) < POLL_OPINET_MS);
    var apiReq = opinetSkip ? Promise.resolve(null) : fetchOpinetPrices().then(function (d) { if (d) opinetLive.atMs = Date.now(); return d; });
    // v0.1.59: live.json 과 병렬로 하이레벨 10분 자동 조회값도 가져온다 (실패하면 null → live.json 값 유지)
    var hlReq = fetchHilevelLatest();
    return Promise.all([liveReq, apiReq, hlReq]).then(function (all) {
      var data = all[0], opinet = all[1], hl = all[2];
      var ok = applyLiveDolgorae(data && data.dolgorae);
      if (data && data.gonjiam) applyLiveGonjiam(data.gonjiam);
      if (!ok) throw new Error('live.json 형식 오류');
      // v0.1.59: 응답의 dolgorae / gonjiam.syncedAt 이 live.json 보다 더 최신일 때만 updated·tanks(vol)·intradaySales·alerts 덮어쓴다
      if (hl) applyHilevelLatest(hl, data);
      // v0.1.37: 최상위 marketSignal (돌고래·안소현 ?mode=s 공통)
      syncMarketSignal(data ? data.marketSignal : null);
      if (opinet) {
        opinetLive.ok = true;
        opinetLive.at = new Date();
        applyOpinetPrices(opinet);
      } else if (!opinetSkip) {
        opinetLive.ok = false;
      }
      liveSync.loading = false;
      liveSync.ok = true;
      liveSync.error = null;
      liveSync.at = new Date();
      saveState();
      renderStore();
      syncPriceAdviceModal();   // v0.1.63: 현재 지점 제안을 오늘 아직 안 봤으면 💡 오늘의 가격 제안 팝업 자동 표시
      if (manual) toast('실시간 데이터를 불러왔어요');
      return true;
    }).catch(function (err) {
      liveSync.loading = false;
      liveSync.ok = false;
      liveSync.error = (err && err.message) ? err.message : String(err);
      if (liveSync.at == null) liveSync.at = new Date();
      renderSyncStatus();
      renderConnections(activeStore());
      saveState();
      if (manual) toast('실시간 데이터를 불러오지 못했어요');
      // v0.1.66: 오프라인이어도 푸시 딥링크면 저장된 제안으로 팝업을 연다
      if (priceAdviceDeepLinkPending) syncPriceAdviceModal();
      return false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 테마                                                                 */
  /* ------------------------------------------------------------------ */
  
  

  var KSJ_THEME_KEY = 'ksj_theme_mode';
  var KSJ_THEME_DAY_START = 6;
  var KSJ_THEME_NIGHT_START = 18;
  var ksjThemeTimer = null;
  function ksjThemeModeNormalize(mode) {
    return (mode === 'light' || mode === 'auto' || mode === 'dark') ? mode : 'light';
  }
  /* 한국은 서머타임이 없어 UTC+9 고정 — 기기 시간대와 무관하게 한국 시각 시(0~23)를 구한다 */
  function ksjSeoulHour(now) {
    var t = (now && typeof now.getTime === 'function') ? now.getTime() : Date.now();
    return new Date(t + 9 * 60 * 60 * 1000).getUTCHours();
  }
  function ksjResolveTheme(mode, now) {
    mode = ksjThemeModeNormalize(mode);
    if (mode === 'auto') {
      var h = ksjSeoulHour(now);
      return (h >= KSJ_THEME_DAY_START && h < KSJ_THEME_NIGHT_START) ? 'light' : 'dark';
    }
    return mode;
  }
  function ksjThemeModeRead() {
    var mode = null;
    try { mode = localStorage.getItem(KSJ_THEME_KEY); } catch (err) { /* ignore */ }
    if (mode === 'light' || mode === 'auto' || mode === 'dark') return mode;
    
    if (typeof state !== 'undefined' && state && state.theme === 'dark') return 'dark';
    return 'light';
  }
  function ksjThemeModeWrite(mode) {
    try { localStorage.setItem(KSJ_THEME_KEY, mode); } catch (err) { /* ignore */ }
  }
  function applyTheme() {
    var mode = ksjThemeModeRead();
    var pref = ksjResolveTheme(mode, new Date());
    document.documentElement.setAttribute('data-theme', pref);
    var seg = $('themeSeg');
    if (seg) {
      Array.prototype.forEach.call(seg.querySelectorAll('button[data-theme-mode]'), function (b) {
        var active = b.getAttribute('data-theme-mode') === mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    var meta = document.querySelector ? document.querySelector('meta[name="theme-color"]') : null;
    if (meta) meta.setAttribute('content', pref === 'dark' ? '#0f172a' : '#006B3F');
    return pref;
  }
  function initTheme() {
    var seg = $('themeSeg');
    if (seg) {
      seg.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button[data-theme-mode]') : null;
        if (!b) return;
        var mode = b.getAttribute('data-theme-mode');
        if (mode !== 'light' && mode !== 'auto' && mode !== 'dark') return;
        ksjThemeModeWrite(mode);
        applyTheme();
        toast(mode === 'dark' ? '다크 화면으로 바꿨어요' : mode === 'auto' ? '밤낮 자동으로 바꿨어요' : '라이트 화면으로 바꿨어요');
      });
    }
    applyTheme();
    if (ksjThemeTimer) clearInterval(ksjThemeTimer);
    ksjThemeTimer = setInterval(applyTheme, 60 * 1000);   // 06:00 / 18:00 경계에서 실시간 전환
  }

  /* ------------------------------------------------------------------ */
  /* 토스트                                                              */
  /* ------------------------------------------------------------------ */
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }

  /* ------------------------------------------------------------------ */
  /* 탭 네비게이션                                                        */
  /* ------------------------------------------------------------------ */
  
  
  var TAB_ALIASES = { rules: 'settings', chat: 'orders' };
  function normalizeTab(name) {
    name = TAB_ALIASES[name] || name || '';
    // v0.1.67: 보관증 탭을 앱에서 제거 — 예전 ?tab=voucher 링크는 현황 탭으로 안전하게 폴백
    if (name === 'voucher') return 'status';
    // v0.1.39: 곤지암 동생분 전용 보기(?mode=ops)는 손익·지출 탭을 쓰지 않는다 → 현황으로 폴백
    if (name === 'profit' && isGonjiamOpsMode()) return 'status';
    // v0.1.116: POS 탭은 돌고래 전용 — 곤지암·?mode=ops 에서는 현황으로 폴백
    if (name === 'pos' && !posIsDolgoraeView()) return 'status';
    return name;
  }

  // v0.1.49: 남은 하단 탭 버튼 수에 맞춰 열 수를 맞춘다 (v0.1.92: 대표님 4탭 · 곤지암 5탭 · 운영 ?mode=ops 4탭 · v0.1.116: 돌고래 5탭 + POS 숨김 시 4탭)
  function applyNavCols() {
    var nav = document.querySelector('.bottom-nav');
    if (!nav) return;
    var n = 0;
    nav.querySelectorAll('.nav-btn').forEach(function (b) { if (!b.hidden) n++; });
    nav.classList.remove('nav-3', 'nav-4', 'nav-5', 'nav-6');
    if (n >= 1 && n <= 6) nav.classList.add('nav-' + n);
  }

  function activateTab(name) {
    name = normalizeTab(name);
    var buttons = document.querySelectorAll('.nav-btn');
    var found = false;
    buttons.forEach(function (b) {
      var on = b.dataset.tab === name;
      if (on) found = true;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (!found) { name = 'status'; buttons[0].classList.add('active'); }
    document.querySelectorAll('.tab-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'tab-' + name);
    });
    try { sessionStorage.setItem('kimsojang.tab', name); } catch (err) { /* ignore */ }
    // v0.1.39: 손익·지출 탭 4자리 PIN 잠금 — 다른 탭으로 나가면 즉시 다시 잠그고, 들어오면 잠금/설정 패드를 띄운다
    pnlOnTabActivated(name);
    // v0.1.49: 업무지시 탭 — 들어가면 최신 목록을 불러오고 읽음 처리(+5초 폴링), 나가면 폴링 중지
    if (name === 'orders') ordersOnTabActivated(); else ordersOnTabDeactivated();
    // v0.1.20: body가 아니라 내부 스크롤 영역(.wrap)을 맨 위로 올린다 (iOS PWA 하단 탭바 고정 셸)
    var scroller = document.querySelector('.wrap');
    if (scroller && scroller.scrollTo) { try { scroller.scrollTo(0, 0); } catch (err) { scroller.scrollTop = 0; } }
    else window.scrollTo(0, 0);
  }
  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tab = btn.dataset.tab;
      activateTab(tab);
      
      if (tab === 'profit') pnlBioAutoUnlock();
    });
  });

  /* ------------------------------------------------------------------ */
  /* 모달 공통                                                           */
  /* ------------------------------------------------------------------ */
  function openModal(id) {
    var el = $(id);
    if (!el) return;
    // v0.1.63: 다른 팝업을 열 때 '오늘의 가격 제안' 팝업이 떠 있으면 겹치지 않게 내린다
    //          (내린 제안 팝업은 이 팝업이 닫힐 때 closeModal 훅에서 다시 뜬다)
    if (id !== 'priceAdviceModal') {
      var paMt = $('priceAdviceModal');
      if (paMt && !paMt.hidden) paMt.hidden = true;
    }
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal(id) {
    var el = $(id);
    if (!el) return;
    var wasOpen = !el.hidden;
    el.hidden = true;
    // v0.1.34: 수급보고 완료 팝업은 어떤 방식으로 닫든(버튼·×·배경·Escape) 해당 id를 닫음으로 저장
    if (wasOpen && id === 'reportNoticeModal') markReportNoticeDismissed();
    // v0.1.36: 곤지암 튜토리얼은 어떤 방식으로 닫아도 다시 자동으로 뜨지 않게 기록
    if (wasOpen && id === 'gonjiamTutorialModal') markGonjiamTutorialDone();
    // v0.1.63: 오늘의 가격 제안 팝업도 어떤 방식으로 닫든(확인·다시 보기 닫기·✕·배경·Escape) 그 지점의 오늘 날짜를 봤음으로 기록
    if (wasOpen && id === 'priceAdviceModal') { markPriceAdviceSeen(); priceAdviceDeepLinkActive = false; }
    if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.style.overflow = '';
    // v0.1.63: 다른 팝업(주간 수급보고·주문 확인 등)이 닫히면 오늘의 가격 제안 팝업을 이어서 띄운다
    if (wasOpen && id !== 'priceAdviceModal') setTimeout(function () { syncPriceAdviceModal(); }, 0);
  }
  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', function () { closeModal(btn.dataset.close); });
  });
  document.querySelectorAll('.modal-backdrop').forEach(function (bd) {
    bd.addEventListener('click', function (e) { if (e.target === bd) closeModal(bd.id); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(function (bd) { closeModal(bd.id); });
    }
  });

  /* ------------------------------------------------------------------ */
  /* 상단 헤더 지점명 캡슐 뱃지 (v0.1.87 B안 — 타이틀 오른쪽 같은 줄)      */
  
  /* ------------------------------------------------------------------ */
  function stationSubtitle(store) {
    if (!store) return '';
    // v0.1.86: 곤지암은 정식 업장명('곤지암 셀프 S-OIL') 대신 사용자 지시대로 '곤지암셀프' 로 짧게 표시
    if (store.id === 'gonjiam') return '곤지암셀프';
    if (store.id === 'dolgorae') return '돌고래주유소';
    return store.name || '';
  }
  function renderStationSubtitle(store) {
    var sub = $('brandStoreName');
    if (sub) sub.textContent = stationSubtitle(store);
  }

  /* ------------------------------------------------------------------ */
  /* TAB 1: 현황                                                         */
  /* ------------------------------------------------------------------ */
  function renderTanks(store) {
    var grid = $('tankGrid');
    grid.style.setProperty('--cols', String(store.tanks.length || 1));
    grid.dataset.count = String(store.tanks.length || 1);
    grid.innerHTML = store.tanks.map(function (t) {
      var cap = Number(t.cap) || 50000;
      var vol = Math.max(0, Number(t.vol) || 0);
      var pct = Math.min(100, (vol / cap) * 100);
      var min = thresholdFor(store, t);
      var low = min > 0 && vol <= min;
      var fuel = FUELS[t.fuel] || FUELS.diesel;
      var height = vol > 0 ? Math.max(pct, 2.5) : 0;
      
      var labelStr = tankLabelShort(t.label);
      var labelHtml = esc(labelStr);
      var brAt = labelStr.length >= 4 ? labelStr.indexOf('휘발유') : -1;
      if (brAt > 0) labelHtml = esc(labelStr.slice(0, brAt)) + '<span class="tank-label-break"></span>' + esc(labelStr.slice(brAt));
      return '<div class="tank' + (low ? ' is-low' : '') + '">' +
        '<div class="tank-id">' + esc(t.id) + '</div>' +
        '<div class="tank-label"' + (brAt > 0 ? ' data-wrap="2"' : '') + '>' + labelHtml + '</div>' +
        '<div class="tank-bar" role="img" aria-label="' + esc(t.id + ' ' + labelStr + ' ' + fmt(vol) + '리터, ' + Math.round(pct) + '퍼센트') + '">' +
          '<span class="tank-fill ' + fuel.className + '" style="height:' + height.toFixed(1) + '%"></span>' +
        '</div>' +
        '<div class="tank-pct">' + Math.round(pct) + '%</div>' +
        '<div class="tank-vol">' + fmt(vol) + '</div>' +
      '</div>';
    }).join('');

    $('tankUpdated').textContent = store.updated + (store.mode === 'live' ? ' 기준' : '') + ' · 단위 L';
    var alertEl = $('tankAlert');
    if (alertEl) {
      var alerts = Array.isArray(store.alerts) ? store.alerts.filter(function (a) { return a != null && String(a).trim(); }) : [];
      if (alerts.length) {
        alertEl.innerHTML = alerts.map(function (a) {
          return '<div class="tank-alert-row"><span aria-hidden="true">⚠️</span><span>' + esc(shortFuelLabel(a)) + '</span></div>';
        }).join('');
        alertEl.hidden = false;
      } else {
        alertEl.innerHTML = '';
        alertEl.hidden = true;
      }
    }
  }

  function renderFuelSummary(store) {
    // v0.1.57: 탱크별 재고 아래 4칸 요약 그리드 제거 — 요소가 없으면 조용히 끝낸다
    var summaryEl = $('fuelSummary');
    if (!summaryEl) return;
    var totals = { diesel: 0, gasoline: 0, premium: 0, kerosene: 0 };
    var present = {};
    store.tanks.forEach(function (t) {
      if (totals[t.fuel] == null) totals[t.fuel] = 0;
      totals[t.fuel] += Number(t.vol) || 0;
      present[t.fuel] = true;
    });
    summaryEl.innerHTML = FUEL_KEYS.filter(function (f) { return present[f]; }).map(function (f) {
      var avg = store.dailyAvg ? Number(store.dailyAvg[f]) : 0;
      var days = avg > 0 ? totals[f] / avg : null;
      return '<div class="fuel-chip">' +
        '<div class="fuel-chip-head"><span class="fuel-dot ' + FUELS[f].className + '"></span>' + FUELS[f].label + '</div>' +
        '<div class="fuel-chip-total">' + fmt(totals[f]) + ' L</div>' +
        '<div class="fuel-chip-days">' + (days != null ? '약 ' + days.toFixed(1) + '일분' : '일평균 미입력') + '</div>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* TAB 1: 일일 판매량 추이 (v0.1.17, 화면 표시는 드럼 기준 v0.1.18)     */
  /* ------------------------------------------------------------------ */
  var salesFilter = 'total';
  var SALES_FILTERS = [
    { key: 'total', label: '전체', cls: 'c-total' },
    { key: 'diesel', label: '경유', cls: 'c-diesel' },
    { key: 'gasoline', label: '무연', cls: 'c-gasoline' },
    { key: 'premium', label: '고급', cls: 'c-premium' },
    { key: 'kerosene', label: '등유', cls: 'c-kerosene' }
  ];
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  function salesEntryVal(e, key) {
    if (!e) return 0;
    if (key === 'total') {
      if (e.total != null && isFinite(Number(e.total))) return Number(e.total);
      return (Number(e.diesel) || 0) + (Number(e.gasoline) || 0) + (Number(e.premium) || 0) + (Number(e.kerosene) || 0);
    }
    return Number(e[key]) || 0;
  }

  function salesDateParts(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return { md: String(dateStr || ''), wd: '' };
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return { md: Number(m[2]) + '/' + Number(m[3]), wd: WEEKDAYS[d.getDay()] || '' };
  }

  function salesPeriodEnd(period) {
    var s = String(period || '');
    var tail = s.split('→').pop().trim();
    var parts = tail.split(/\s+/);
    return parts.length ? parts[parts.length - 1] : '';
  }

  function salesDeltaParts(val, base) {
    if (!(base > 0)) return null;
    return { diff: val - base, pct: (val - base) / base * 100 };
  }

  function buildSalesChart(recent, flt, avgVal) {
    var W = 330, H = 212;
    var plotL = 4, plotR = 326, plotT = 24, plotB = 176;
    var n = recent.length || 1;
    var vals = recent.map(function (e) { return salesEntryVal(e, flt.key); });
    var maxVal = Math.max.apply(null, vals.concat([avgVal || 0, 1]));
    var yMax = maxVal * 1.18;
    var yOf = function (v) { return plotB - (Math.max(0, v) / yMax) * (plotB - plotT); };
    var slot = (plotR - plotL) / n;
    var barW = Math.min(26, slot * 0.56);
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="presentation" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">';
    svg += '<line class="sc-axis" x1="' + plotL + '" y1="' + plotB + '" x2="' + plotR + '" y2="' + plotB + '"></line>';
    if (avgVal > 0) {
      var ya = yOf(avgVal).toFixed(1);
      svg += '<line class="sc-avg" x1="' + plotL + '" y1="' + ya + '" x2="' + plotR + '" y2="' + ya + '"></line>';
    }
    recent.forEach(function (e, i) {
      var v = vals[i];
      var cx = plotL + slot * (i + 0.5);
      var top = yOf(v);
      var h = Math.max(0, plotB - top);
      var isLatest = i === recent.length - 1;
      var dp = salesDateParts(e.date);
      if (h > 0) {
        svg += '<rect class="sc-bar ' + flt.cls + (isLatest ? ' is-latest' : '') + '" x="' + (cx - barW / 2).toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="5"></rect>';
      }
      var labY = Math.max(11, top - 5.5);
      svg += '<text class="sc-val" x="' + cx.toFixed(1) + '" y="' + labY.toFixed(1) + '" text-anchor="middle">' + esc(fmtDrums(v)) + '</text>';
      svg += '<text class="sc-date' + (isLatest ? ' is-latest' : '') + '" x="' + cx.toFixed(1) + '" y="' + (plotB + 15) + '" text-anchor="middle">' + esc(dp.md) + '</text>';
      if (dp.wd) svg += '<text class="sc-wd" x="' + cx.toFixed(1) + '" y="' + (plotB + 26) + '" text-anchor="middle">' + esc(dp.wd) + '</text>';
    });
    svg += '</svg>';
    return svg;
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 직전 14시 마감(baseAt) 이후 현재(asOf)까지의 누적 순출고        */
  /*   - data/live.json dolgorae.intradaySales (경유 T1+T4+T6 · 휘발유  */
  /*     T2+T5 · 고급 T3 · 등유 T7) / gonjiam.intradaySales (경유       */
  /*     T1+T2+T3 · 휘발유 T5+T6 · 고급 T4 · 등유 T7) — 완전히 분리     */
  /*   - 각 지점 카드에는 자기 지점 숫자만 그린다. gonjiam.intradaySales */
  /*     가 없으면 곤지암 화면에서는 카드를 숨긴다(돌고래 숫자 대체 금지).*/
  /*   - 화면은 드럼 우선·리터 병기, 목표 대비 %·진행 바 (v0.1.79: 같은  */
  /*     요일 기준 — 전주 같은 요일 → 4주 평균, 없을 때만 7일 일평균 폴백)*/
  /* ------------------------------------------------------------------ */
  
  function intradayCloseHour(store) { return (store && store.id === 'gonjiam') ? '13' : '14'; }

  
  function intradayAvgInfo(store) {
    var avgObj = (store && store.dailyAvg) || {};
    var avgTotal = FUEL_KEYS.reduce(function (s, k) { return s + (Number(avgObj[k]) || 0); }, 0);
    if (avgTotal > 0) return { total: avgTotal, label: '7일 일평균 ' + fmtDrums(avgTotal) + ' 드럼' };
    if (store && store.id === 'gonjiam' && Array.isArray(store.reportHistory) && store.reportHistory.length) {
      var rep = store.reportHistory[0] || {};
      var liters = Number(String(rep.avgLiters != null ? rep.avgLiters : '').replace(/[^0-9.]/g, ''));
      if (!(liters > 0) && rep.avgDrums != null) {
        var drums = Number(String(rep.avgDrums).replace(/[^0-9.]/g, ''));
        if (drums > 0) liters = drums * LITERS_PER_DRUM;
      }
      if (liters > 0) {
        return { total: liters, label: (rep.subtitle ? String(rep.subtitle) + ' ' : '주간 ') + '일평균 ' + fmtDrums(liters) + ' 드럼' };
      }
    }
    return { total: 0, label: '7일 일평균 없음' };
  }

  




  function intradayCloseDateKey(data, nowMs) {
    var now = new Date(((nowMs != null && isFinite(Number(nowMs))) ? Number(nowMs) : Date.now()) + 9 * 3600 * 1000);   // KST
    var y = now.getUTCFullYear();
    var m = /^(\d{1,2})\/(\d{1,2})/.exec(String((data && data.baseAt) || ''));
    if (m) {
      var mm = Number(m[1]), dd = Number(m[2]);
      var t = Date.UTC(y, mm - 1, dd);
      if (t - Date.UTC(y, now.getUTCMonth(), now.getUTCDate()) > 36 * 3600 * 1000) t = Date.UTC(y - 1, mm - 1, dd);   // 연초 — 전년 12/31 baseAt
      var c = new Date(t + 24 * 3600 * 1000);   // 마감 예정일 = baseAt 다음 날
      return c.getUTCFullYear() + '-' + pad2(c.getUTCMonth() + 1) + '-' + pad2(c.getUTCDate());
    }
    return y + '-' + pad2(now.getUTCMonth() + 1) + '-' + pad2(now.getUTCDate());
  }

  /* ▲ 어제 돌파 — 순수 함수(돌고래·곤지암 공통).
     마감 전(낮 08:00~20:59 KST) 진행 중 누적 판매량이 직전 영업일(어제 마감 = closeKey-1일)을 넘은 순간.
     - v0.1.110: Worker v22 가 탱크 간 이송을 이미 차감한 data.total 을 내려주므로 이송 감지 중에도 차감된 숫자 기준으로 표시한다.
       (낮 축하 팝업 intraday-early-beat 쪽 이송 보류 안전장치는 그대로 유지)
     - 조용한 칩(▲ 어제 돌파 +X.X드럼) 전용 — 폭죽·팝업·확인 버튼 없음. */
  function prevDayBeatEvaluate(store, nowMs) {
    if (!store || !isAwardStationId(store.id)) return null;
    if (!awardsDaytimeKst(nowMs)) return null;
    var data = store.intradaySales;
    if (!data || !data.baseAt) return null;
    var total = Math.max(0, Number(data.total) || 0);
    if (!(total > 0)) return null;
    var closeKey = intradayCloseDateKey(data, nowMs);
    if (closeKey !== awardClockDateKey(nowMs)) return null;
    var prevKey = awardDateShift(closeKey, -1);
    var hist = (Array.isArray(store.salesHistory) ? store.salesHistory : []);
    var prev = null;
    for (var i = 0; i < hist.length; i++) {
      if (hist[i] && String(hist[i].date || '') === prevKey) { prev = hist[i]; break; }
    }
    if (!prev) return null;
    var prevTotal = salesEntryVal(prev, 'total');
    if (!(prevTotal > 0)) return null;
    if (!(total > prevTotal)) return null;
    var diffDrums = toDrums(total - prevTotal);
    if (!(round1(diffDrums) > 0)) return null;   /* 0.0드럼 표시 방지 — 소수 1자리 반올림이 0 보다 커야 표시 */
    return {
      diffDrums: diffDrums,
      prevTotal: prevTotal,
      label: '▲ 어제 돌파 +' + fmt1(diffDrums) + '드럼'
    };
  }

  function intradaySameWeekdayTarget(store, data) {
    var hist = (store && Array.isArray(store.salesHistory) ? store.salesHistory : []).filter(function (e) {
      return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
    }).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });
    var dayKey = intradayCloseDateKey(data);
    var probe = hist.filter(function (e) { return String(e.date) < dayKey; });
    probe.push({ date: dayKey, diesel: 0, gasoline: 0, premium: 0, kerosene: 0, total: 0 });   // 오늘(마감 예정일) 자리 — v0.1.77 헬퍼 재사용용
    var cmp = salesWeekdayCompare(probe, probe.length - 1, 'total');
    if (!cmp) return null;
    var wd = salesDateParts(dayKey).wd;
    return {
      targetDrums: cmp.baseD,
      targetLiters: cmp.baseD * LITERS_PER_DRUM,
      useAvg4: cmp.useAvg4,
      wd: wd,
      subLabel: cmp.useAvg4 ? '4주 ' + wd + ' 평균 기준' : '전주 ' + wd + ' 기준',
      title: cmp.refTitle
    };
  }

  function renderIntradaySales(store) {
    var card = $('intradaySalesCard');
    if (!card) return;
    var data = (store && (store.id === 'dolgorae' || store.id === 'gonjiam')) ? store.intradaySales : null;
    


    if (!data || !data.baseAt) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    var total = Math.max(0, Number(data.total) || 0);
    /* ▲ 어제 돌파 조용한 배지 칩 — 어제 마감 초과일 때만.
       v0.1.110: Worker v22 이송 차감 후 total 기준으로 판정(이송 감지 중에도 표시).
       탱크 이송 자동 차감(transferDetected)·낮 축하 보류 안전장치는 뒷단에서 그대로 유지. */
    var beatChip = $('intradayBeatChip');
    var beat = prevDayBeatEvaluate(store, Date.now());
    if (beatChip) {
      if (beat) { beatChip.textContent = beat.label; beatChip.hidden = false; }
      else { beatChip.textContent = ''; beatChip.hidden = true; }
    }
    /* 금일 판매량 정리(v0.1.110): 카드 우측 상단 칩 제거 — 이송 감지 중에도 별도 칩을 띄우지 않고, 평소 상태 칩도 표시하지 않는다.
       (▲ 어제 돌파 배지 칩만 표시 · 과거 캐시 HTML 에 칩이 남아 있어도 빈 값·숨김) */
    var chip = $('intradayChip');
    if (chip) {
      chip.textContent = '';
      chip.classList.remove('is-reset');
      chip.hidden = true;
    }
    /* 금일 판매량 정리(v0.1.110): 기간·기준 시각 줄('12/29 14:03 마감 이후 · 12/30 12:20 기준') 화면 비노출 — 과거 캐시 HTML 가드 포함 */
    var periodEl = $('intradayPeriod');
    if (periodEl) {
      periodEl.textContent = '';
      periodEl.hidden = true;
    }

    $('intradayHeroNum').innerHTML = esc(fmtDrums(total)) + '<span class="unit"> 드럼</span>';
    $('intradayHeroSub').textContent = '(' + fmt(total) + ' L)';

    
    var basis = intradaySameWeekdayTarget(store, data);
    var avgInfo = intradayAvgInfo(store);
    var targetLiters = basis ? basis.targetLiters : avgInfo.total;
    var targetLabel = basis ? ('목표 ' + fmt1(basis.targetDrums) + ' 드럼') : avgInfo.label;
    var pct = targetLiters > 0 ? total / targetLiters * 100 : null;
    var avgBox = $('intradayAvg');
    var bar = $('intradayBar');
    


    var hideTargetBox = true;
    card.classList.toggle('is-clean', hideTargetBox);
    if (avgBox) avgBox.hidden = hideTargetBox || pct == null;
    if (bar) bar.hidden = pct == null;
    $('intradayAvgLabel').textContent = targetLabel;
    var avgSub = $('intradayAvgSub');
    if (!avgSub && avgBox && avgBox.appendChild) {   // 과거 캐시 HTML 대비 — 없으면 만들어 붙인다
      avgSub = document.createElement('span');
      avgSub.id = 'intradayAvgSub';
      avgSub.className = 'intraday-avg-sub';
      avgBox.appendChild(avgSub);
    }
    if (avgSub) {
      avgSub.textContent = basis ? basis.subLabel : '';
      avgSub.hidden = hideTargetBox || !basis;
    }
    if (avgBox) avgBox.title = basis ? basis.title : (avgInfo.total > 0 ? avgInfo.label : '');
    $('intradayAvgVal').textContent = pct != null ? fmt1(pct) + '%' : '—';
    var fill = $('intradayBarFill');
    if (fill) fill.style.width = (pct != null ? Math.max(0, Math.min(100, pct)) : 0).toFixed(1) + '%';
    if (bar) bar.setAttribute('aria-label', pct != null ? targetLabel + (basis ? ' (' + basis.subLabel + ')' : '') + ' 대비 ' + fmt1(pct) + '% 진행' : '목표 기준 없음');

    $('intradayGrid').innerHTML = FUEL_KEYS.map(function (f) {
      var liters = Math.max(0, Number(data[f]) || 0);
      return '<div class="intraday-fuel">' +
        '<span class="intraday-fuel-label"><span class="fuel-dot ' + FUELS[f].className + '"></span>' + FUELS[f].label + '</span>' +
        '<span class="intraday-fuel-val">' +
          '<strong class="intraday-fuel-drums">' + esc(fmtDrums(liters)) + '<span class="unit"> 드럼</span></strong>' +
          '<span class="intraday-fuel-l">' + esc(fmt(liters) + ' L') + '</span>' +
        '</span>' +
      '</div>';
    }).join('');

    

    var inNote = $('intradayNote');
    if (inNote) {
      inNote.textContent = '';
      inNote.hidden = true;
      if (inNote.parentNode) inNote.parentNode.removeChild(inNote);
    }
  }

  function renderSales(store) {
    var card = $('salesCard');
    if (!card) return;
    // v0.1.52: 일일 판매량 추이 카드의 마감 기준 문구 — 곤지암은 13시, 돌고래는 14시
    var salesCloseH = intradayCloseHour(store);
    

    ['salesBasisNote', 'salesUpdated'].forEach(function (id) {
      var el = $(id);
      if (el) {
        el.textContent = '';
        el.hidden = true;
        if (el.parentNode) el.parentNode.removeChild(el);
      }
    });
    if ($('salesEmptyNote')) $('salesEmptyNote').textContent = salesCloseH + '시 재고 실측이 쌓이면 여기에 표시돼요.';
    

    var staleRows = $('salesRows');
    if (staleRows) {
      var staleList = (staleRows.closest ? staleRows.closest('.sales-list') : null) || staleRows.parentNode;
      if (staleList && staleList.parentNode) {
        var staleTitle = staleList.previousElementSibling;
        staleList.parentNode.removeChild(staleList);
        if (staleTitle && staleTitle.classList && staleTitle.classList.contains('sub-title') && /일자별 판매량/.test(staleTitle.textContent || '')) {
          staleTitle.parentNode.removeChild(staleTitle);
        }
      }
    }
    var body = $('salesBody');
    var empty = $('salesEmpty');
    var note = $('salesFootnote');
    var hist = (store && Array.isArray(store.salesHistory) ? store.salesHistory : []).filter(function (e) {
      return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
    }).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });

    if (!hist.length) {
      body.hidden = true;
      empty.hidden = false;
      if (note) note.hidden = true;
      return;
    }
    body.hidden = false;
    empty.hidden = true;
    if (note) note.hidden = false;

    var recent = hist.slice(-7);
    var latest = recent[recent.length - 1];
    var flt = SALES_FILTERS.filter(function (f) { return f.key === salesFilter; })[0] || SALES_FILTERS[0];
    salesFilter = flt.key;
    var avgObj = store.dailyAvg || {};
    var avgTotal = FUEL_KEYS.reduce(function (s, k) { return s + (Number(avgObj[k]) || 0); }, 0);
    var avgVal = flt.key === 'total' ? avgTotal : (Number(avgObj[flt.key]) || 0);

    syncSalesFilterButtons(flt.key);

    var latestVal = salesEntryVal(latest, flt.key);
    var latestDate = salesDateParts(latest.date);
    



    var cleanSalesHero = true;
    $('salesHeroLabel').textContent = cleanSalesHero
      ? ((flt.key === 'total' ? '' : flt.label + ' · ') + (latestDate.wd ? latestDate.md + ' (' + latestDate.wd + ')' : latestDate.md))
      : ('최근 일일 판매량 · ' + flt.label + (latestDate.wd ? ' · ' + latestDate.md + ' (' + latestDate.wd + ')' : ''));
    $('salesHeroNum').innerHTML = fmtDrums(latestVal) + '<span class="unit"> 드럼</span>';
    $('salesHeroSub').innerHTML = esc(fmt(latestVal) + ' L') + ((!cleanSalesHero && latest.period) ? '<br><span class="sales-hero-period">' + esc(latest.period) + '</span>' : '');

    

    var wcmp = salesWeekdayCompare(hist, hist.length - 1, flt.key);
    var deltaBox = $('salesHeroDelta');
    var deltaLabel = $('salesHeroDeltaLabel') || (deltaBox.querySelector ? deltaBox.querySelector('.sales-delta-label') : null);
    deltaBox.classList.toggle('is-up', !!wcmp && wcmp.diffD > 0);
    deltaBox.classList.toggle('is-down', !!wcmp && wcmp.diffD < 0);
    if (wcmp) {
      if (deltaLabel) deltaLabel.textContent = wcmp.useAvg4 ? ('4주 ' + latestDate.wd + ' 평균') : ('전주 ' + latestDate.wd + ' 대비');
      $('salesHeroDeltaVal').textContent = (wcmp.diffD > 0 ? '+' : wcmp.diffD < 0 ? '−' : '') + fmt1(Math.abs(wcmp.diffD)) + ' 드럼';
      $('salesHeroDeltaPct').textContent = (wcmp.pct > 0 ? '+' : wcmp.pct < 0 ? '−' : '') + Math.abs(wcmp.pct).toFixed(1) + '%';
      deltaBox.title = wcmp.refTitle;
    } else {
      if (deltaLabel) deltaLabel.textContent = '비교 기준 없음';
      $('salesHeroDeltaVal').textContent = '—';
      $('salesHeroDeltaPct').textContent = '';
      deltaBox.title = '';
    }

    var sum7 = recent.reduce(function (s, e) { return s + salesEntryVal(e, flt.key); }, 0);
    var peak = recent.reduce(function (best, e) {
      return salesEntryVal(e, flt.key) > salesEntryVal(best, flt.key) ? e : best;
    }, recent[0]);
    var drumUnit = '<span class="stat-unit"> 드럼</span>';
    $('salesStatSumLabel').textContent = recent.length + '일 누적' + (flt.key === 'total' ? '' : ' · ' + flt.label);
    $('salesStatSum').innerHTML = fmtDrums(sum7) + drumUnit;
    $('salesStatAvgLabel').textContent = '7일 일평균' + (flt.key === 'total' ? '' : ' · ' + flt.label);
    $('salesStatAvg').innerHTML = avgVal > 0 ? fmtDrums(avgVal) + drumUnit : '—';
    $('salesStatPeak').innerHTML = fmtDrums(salesEntryVal(peak, flt.key)) + drumUnit;
    var peakDate = salesDateParts(peak.date);
    $('salesStatPeakDate').textContent = peakDate.md + (peakDate.wd ? ' (' + peakDate.wd + ')' : '');

    $('salesLegendBar').className = 'lg-bar ' + flt.cls;
    $('salesLegendBarTxt').textContent = flt.key === 'total' ? '전체 판매량' : flt.label + ' 판매량';
    if ($('salesLegendAvg')) $('salesLegendAvg').textContent = avgVal > 0 ? fmtDrums(avgVal) + ' 드럼' : '—';
    if ($('salesHeadQty')) $('salesHeadQty').textContent = (flt.key === 'total' ? '판매량' : flt.label) + ' (드럼)';   // v0.1.65: 현황 카드 표는 삭제 · 남아 있을 때만 갱신

    $('salesChart').innerHTML = buildSalesChart(recent, flt, avgVal);
    $('salesChart').setAttribute('aria-label', '일일 판매량 추이(' + flt.label + ', 드럼): ' + recent.map(function (e) {
      return salesDateParts(e.date).md + ' ' + fmtDrums(salesEntryVal(e, flt.key)) + '드럼(' + fmt(salesEntryVal(e, flt.key)) + '리터)';
    }).join(', ') + (avgVal > 0 ? ', 7일 일평균 ' + fmtDrums(avgVal) + '드럼' : ''));

    // v0.1.65: 현황 카드의 일자별 표(#salesRows)는 노출하지 않는다 — 전체 기간 일자별 내역은 '전체 보기 ›' 모달에서 본다
    if ($('salesRows')) {
      $('salesRows').innerHTML = recent.slice().reverse().map(function (e) {
        return salesRowHtml(e, flt, avgVal);
      }).join('');
    }

    renderSalesAll(store, hist, flt, avgVal);
  }

  function salesRowHtml(e, flt, avgVal) {
    var dp = salesDateParts(e.date);
    var end = salesPeriodEnd(e.period);
    var v = salesEntryVal(e, flt.key);
    var dd = salesDeltaParts(v, avgVal);
    var cls = dd ? (dd.diff > 0 ? 'is-up' : dd.diff < 0 ? 'is-down' : 'is-flat') : 'is-flat';
    var dVal = dd ? fmtDrumDelta(dd.diff) : '—';
    var dPct = dd ? (dd.pct > 0 ? '+' : dd.pct < 0 ? '−' : '') + Math.abs(dd.pct).toFixed(1) + '%' : '일평균 없음';
    return '<div class="sales-row">' +
      '<div class="sales-row-date"><strong>' + esc(dp.md + (dp.wd ? ' (' + dp.wd + ')' : '')) + '</strong><span>' + esc(end ? '→ ' + end : e.date) + '</span></div>' +
      '<div class="sales-row-qty"><strong>' + fmtDrums(v) + ' 드럼</strong><span>' + fmt(v) + ' L</span></div>' +
      '<div class="sales-row-delta ' + cls + '"><strong>' + dVal + '</strong><span>' + dPct + '</span></div>' +
    '</div>';
  }

  function syncSalesFilterButtons(key) {
    ['salesFilter', 'salesAllFilter'].forEach(function (id) {
      var host = $(id);
      if (!host) return;
      host.querySelectorAll('button[data-fuel]').forEach(function (b) {
        var on = b.getAttribute('data-fuel') === key;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  
  function renderSalesAll(store, hist, flt, avgVal) {
    var host = $('salesAllRows');
    if (!host) return;
    if (!hist) {
      hist = (store && Array.isArray(store.salesHistory) ? store.salesHistory : []).filter(function (e) {
        return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
      }).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });
    }
    flt = flt || SALES_FILTERS.filter(function (f) { return f.key === salesFilter; })[0] || SALES_FILTERS[0];
    if (avgVal == null) {
      var avgObj = (store && store.dailyAvg) || {};
      var avgTotal = FUEL_KEYS.reduce(function (s, k) { return s + (Number(avgObj[k]) || 0); }, 0);
      avgVal = flt.key === 'total' ? avgTotal : (Number(avgObj[flt.key]) || 0);
    }
    var sumAll = hist.reduce(function (s, e) { return s + salesEntryVal(e, flt.key); }, 0);
    var avgAll = hist.length ? sumAll / hist.length : 0;
    var sumEl = $('salesAllSummary');
    if (sumEl) {
      sumEl.textContent = '전체 ' + hist.length + '일 · 누적 ' + fmtDrums(sumAll) + ' 드럼 · 전체 일평균 ' + fmtDrums(avgAll) + ' 드럼' + (flt.key === 'total' ? '' : ' · ' + flt.label);
    }
    if ($('salesAllHeadQty')) $('salesAllHeadQty').textContent = (flt.key === 'total' ? '판매량' : flt.label) + ' (드럼)';
    // v0.1.77: 7일 평균 대비 → 같은 요일 대비(전주 같은 요일 · 4주 이상이면 최근 4주 같은 요일 평균)
    var uses4w = false;
    host.innerHTML = hist.map(function (e, i) { return { e: e, i: i }; }).reverse().map(function (r) {
      var cmp = salesWeekdayCompare(hist, r.i, flt.key);
      if (cmp && cmp.useAvg4) uses4w = true;
      return salesAllRowHtml(r.e, hist, r.i, flt, cmp);
    }).join('');
    var headDelta = $('salesAllHeadDelta');
    if (headDelta) headDelta.textContent = uses4w ? '4주 요일 평균' : '전주 같은 요일';
  }

  

  function salesPrevSameWeekday(hist, idx) {
    var cur = salesDateParts(hist[idx] && hist[idx].date);
    var prev = [];
    if (!cur.wd) return prev;
    for (var i = idx - 1; i >= 0 && prev.length < 4; i--) {
      if (salesDateParts(hist[i] && hist[i].date).wd === cur.wd) prev.push(hist[i]);
    }
    return prev;
  }

  function salesWeekdayCompare(hist, idx, fltKey) {
    var prev = salesPrevSameWeekday(hist, idx);
    if (!prev.length) return null;
    var curDp = salesDateParts(hist[idx] && hist[idx].date);
    var valD = round1(toDrums(salesEntryVal(hist[idx], fltKey)));
    var prevD = prev.map(function (p) { return round1(toDrums(salesEntryVal(p, fltKey))); });
    var useAvg4 = prevD.length >= 4;
    var baseD = useAvg4 ? round1((prevD[0] + prevD[1] + prevD[2] + prevD[3]) / 4) : prevD[0];
    if (!(baseD > 0)) return null;
    var diffD = round1(valD - baseD);
    var refDp = salesDateParts(prev[0].date);
    return {
      diffD: diffD,
      pct: diffD / baseD * 100,
      useAvg4: useAvg4,
      baseD: baseD,
      srcLabel: useAvg4 ? '4주 평균' : '전주 대비',
      refTitle: useAvg4
        ? '최근 4주 ' + curDp.wd + '요일 평균 ' + fmt1(baseD) + ' 드럼 대비'
        : '전주 같은 요일 ' + refDp.md + ' (' + refDp.wd + ') ' + fmt1(baseD) + ' 드럼 대비'
    };
  }

  function salesAllRowHtml(e, hist, idx, flt, cmp) {
    var dp = salesDateParts(e.date);
    var end = salesPeriodEnd(e.period);
    var v = salesEntryVal(e, flt.key);
    if (cmp === undefined) cmp = salesWeekdayCompare(hist, idx, flt.key);
    var cls = 'is-flat';
    var deltaHtml = '<strong>—</strong>';
    if (cmp) {
      cls = cmp.diffD > 0 ? 'is-up' : cmp.diffD < 0 ? 'is-down' : 'is-flat';
      var dVal = (cmp.diffD > 0 ? '+' : cmp.diffD < 0 ? '−' : '') + fmt1(Math.abs(cmp.diffD)) + ' 드럼';
      var dPct = (cmp.pct > 0 ? '+' : cmp.pct < 0 ? '−' : '') + Math.abs(cmp.pct).toFixed(1) + '%';
      deltaHtml = '<strong>' + dVal + '</strong><span>' + dPct + '</span>' +
        '<span class="sales-row-delta-src">' + esc(cmp.srcLabel) + '</span>';
    }
    return '<div class="sales-row">' +
      '<div class="sales-row-date"><strong>' + esc(dp.md + (dp.wd ? ' (' + dp.wd + ')' : '')) + '</strong><span>' + esc(end ? '→ ' + end : e.date) + '</span></div>' +
      '<div class="sales-row-qty"><strong>' + fmtDrums(v) + ' 드럼</strong><span>' + fmt(v) + ' L</span></div>' +
      '<div class="sales-row-delta ' + cls + '"' + (cmp ? ' title="' + esc(cmp.refTitle) + '"' : '') + '>' + deltaHtml + '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ */
  
  /*   - v0.1.101: 양 지점 정식 오픈 · 각 지점의 salesHistory(일일 판매량) */
  /*     + monthlyPnL(전월 판매량) 만으로 판정하고, 비교 자료가 없으면     */
  /*     조용히 생략한다(가짜·더미 수치 없음).                            */
  /*   - 중복 방지 seen key 는 지점 ID prefix 포함(dolgorae:/gonjiam:) —  */
  /*     한 기기에서 두 지점을 오가도 서로 막지 않는다.                   */
  /*   - 일상 달성(chip · 폭죽 OFF): 전주 같은 요일 돌파 · 어제보다 상승 ·  */
  /*     기세 좋은 날(+10% 이상 ~ +20% 미만) (v0.1.95)                      */
  /*   - 빅 어워드(big · 폭죽 ON): 이달 최고 신기록(8일째+ · +5% 이상) ·    */
  /*     역대 최고 신기록 · 3일/5일 연속 돌파 · 당월 누적 전월 100% 돌파 ·  */
  /*     오늘 대박!(+20% 이상) (v0.1.95)                                    */
  /*   - localStorage: ksj_awards_enabled_v1 ('0' = OFF · 기본 ON)         */
  /*                   ksj_awards_seen_v1 (발동한 award key — 딱 1회)       */
  /* ------------------------------------------------------------------ */
  var AWARDS_ENABLED_KEY = 'ksj_awards_enabled_v1';
  var AWARDS_SEEN_KEY = 'ksj_awards_seen_v1';
  var AWARD_FX_COLORS = ['#006B3F', '#34D399', '#F5B800', '#FFD54A', '#EF4444', '#3B82F6', '#F472B6', '#FFFFFF'];

  
  function isAwardStationId(id) { return id === 'dolgorae' || id === 'gonjiam'; }
  
  function awardScopedKey(stationId, key) {
    var sid = (stationId === 'gonjiam') ? 'gonjiam' : 'dolgorae';
    return sid + ':' + String(key == null ? '' : key);
  }
  function awardStationOf(store) {
    if (store && isAwardStationId(store.id)) return store.id;
    return currentStationId() === 'gonjiam' ? 'gonjiam' : 'dolgorae';
  }

  function awardsEnabledRead() {
    try { return localStorage.getItem(AWARDS_ENABLED_KEY) !== '0'; } catch (err) { return true; }
  }
  function awardsEnabledWrite(on) {
    try { localStorage.setItem(AWARDS_ENABLED_KEY, on ? '1' : '0'); } catch (err) { /* ignore */ }
  }
  function awardsSeenRead() {
    try {
      var raw = localStorage.getItem(AWARDS_SEEN_KEY);
      if (!raw) return {};
      var obj = JSON.parse(raw);
      if (Array.isArray(obj)) {
        var arrMap = {};
        obj.forEach(function (k) { if (k) arrMap[String(k)] = 1; });
        return arrMap;
      }
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (err) { return {}; }
  }
  function awardsSeenWrite(map) {
    try {
      var src = map || {};
      var keys = Object.keys(src);
      if (keys.length > 120) {
        var cut = {};
        keys.slice(keys.length - 120).forEach(function (k) { cut[k] = 1; });
        src = cut;
      }
      localStorage.setItem(AWARDS_SEEN_KEY, JSON.stringify(src));
    } catch (err) { /* ignore */ }
  }

  /* 날짜 유틸 — 'YYYY-MM-DD' 를 UTC 자정 기준으로 계산(한국 시간대 영향 없음) */
  function awardDateMs(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return NaN;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  function awardDateShift(dateStr, deltaDays) {
    var t = awardDateMs(dateStr);
    if (!isFinite(t)) return '';
    var d = new Date(t + deltaDays * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }
  function awardPrevMonthKey(ym) {
    var m = /^(\d{4})-(\d{2})$/.exec(String(ym || ''));
    if (!m) return '';
    var y = Number(m[1]);
    var mo = Number(m[2]) - 1;
    if (mo < 1) { mo = 12; y -= 1; }
    return y + '-' + pad2(mo);
  }
  function awardMonthNum(ym) {
    var m = /^(\d{4})-(\d{2})$/.exec(String(ym || ''));
    return m ? String(Number(m[2])) : String(ym || '');
  }
  
  function awardDrumCountText(liters) {
    var d = round1(toDrums(liters));
    return (Math.abs(d - Math.round(d)) < 1e-9) ? fmt(d) : fmt1(d);
  }

  /* 연속 전주 같은 요일 돌파 일수 — 마지막 기록부터 하루씩 거슬러 올라가며
     7일 전 같은 요일 기록보다 많이 팔았는지 센다(빠진 날이 있으면 거기서 멈춤). */
  function awardStreak(list) {
    if (!Array.isArray(list) || !list.length) return 0;
    var byDate = {};
    list.forEach(function (e) { byDate[String(e.date)] = e; });
    var streak = 0;
    var idx = list.length - 1;
    while (idx >= 0) {
      var cur = list[idx];
      if (idx < list.length - 1 && awardDateShift(list[idx + 1].date, -1) !== String(cur.date)) break;
      var prev = byDate[awardDateShift(cur.date, -7)];
      if (!prev) break;
      var pv = salesEntryVal(prev, 'total');
      if (!(pv > 0)) break;
      if (salesEntryVal(cur, 'total') > pv) { streak++; idx--; continue; }
      break;
    }
    return streak;
  }

  /* 평소 일평균(순수 함수) — 오늘을 제외한 직전 일일 기록 최대 30일 · 최소 7일 표본.
     표본이 7일 미만이면 null(판정 생략). */
  function awardUsualDaily(list, lastIdx) {
    var prior = list.slice(0, lastIdx).slice(-30);
    var sum = 0, n = 0;
    prior.forEach(function (e) {
      var v = salesEntryVal(e, 'total');
      if (v > 0) { sum += v; n++; }
    });
    if (n < 7) return null;
    return { avg: sum / n, days: n };
  }

  /* 판매 어워드 판정(순수 함수). 마지막(최신) 마감 기록 하나를 기준으로 계산하고,
     비교할 자료가 없는 항목은 만들지 않는다. 반환: { latest, awards[], streak, monthSum, prevMonthVolume, monthPct } */
  function salesAwardsEvaluate(hist, monthlyPnL) {
    var list = (Array.isArray(hist) ? hist : []).filter(function (e) {
      return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
    }).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });
    var out = { latest: null, awards: [], streak: 0, monthSum: 0, prevMonthVolume: null, monthPct: null };
    if (!list.length) return out;

    var lastIdx = list.length - 1;
    var cur = list[lastIdx];
    var curDate = String(cur.date);
    var curTotal = salesEntryVal(cur, 'total');
    var curMonth = curDate.slice(0, 7);
    var curDp = salesDateParts(curDate);
    var curDrums = fmt1(toDrums(curTotal));
    out.latest = cur;

    /* 1) 🔥 전주 같은 요일 돌파 — 정확히 7일 전 같은 요일 기록이 있을 때만 */
    var wdPrev = salesPrevSameWeekday(list, lastIdx);
    var lastWeek = null;
    for (var i = 0; i < wdPrev.length; i++) {
      if (awardDateShift(curDate, -7) === String(wdPrev[i].date)) { lastWeek = wdPrev[i]; break; }
    }
    if (lastWeek) {
      var lwTotal = salesEntryVal(lastWeek, 'total');
      if (lwTotal > 0 && curTotal > lwTotal) {
        out.awards.push({
          id: 'weekday-beat', tier: 'chip', icon: '🔥',
          label: '지난주 ' + curDp.wd + '요일 돌파',
          detail: '+' + fmt1(toDrums(curTotal - lwTotal)) + ' 드럼',
          key: curDate + ':weekday-beat',
          value: curTotal - lwTotal
        });
      }
    }

    /* 2) 📈 어제보다 상승 — 바로 전날 기록이 있을 때만 */
    var yest = (lastIdx > 0 && String(list[lastIdx - 1].date) === awardDateShift(curDate, -1)) ? list[lastIdx - 1] : null;
    if (yest) {
      var yTotal = salesEntryVal(yest, 'total');
      if (yTotal > 0 && curTotal > yTotal) {
        out.awards.push({
          id: 'day-up', tier: 'chip', icon: '📈',
          label: '어제보다 +' + fmt1(toDrums(curTotal - yTotal)) + ' 드럼',
          detail: '',
          key: curDate + ':day-up',
          value: curTotal - yTotal
        });
      }
    }

    /* 3) 평소 일평균 대비 상승 (v0.1.95) — 오늘 제외 직전 최대 30일 · 최소 7일 표본
          +20% 이상 → 🎉 오늘 대박! (big · 폭죽 ON) · +10% 이상 ~ +20% 미만 → 💪 기세 좋은 날 (chip · 폭죽 OFF) */
    var usual = awardUsualDaily(list, lastIdx);
    if (usual) {
      var usualRaw = (curTotal - usual.avg) / usual.avg * 100;
      var usualPct = Math.round(usualRaw * 10) / 10;
      if (usualRaw >= 10 - 1e-9) {
        var usualDetail = '평소 ' + fmt1(toDrums(usual.avg)) + '드럼 대비 +' + usualPct.toFixed(1) + '%';
        if (usualRaw >= 20 - 1e-9) {
          out.awards.push({
            id: 'daily-big-20', tier: 'big', icon: '🎉',
            label: '오늘 대박!',
            hero: curDrums + ' 드럼',
            sub: '평소 ' + fmt1(toDrums(usual.avg)) + '드럼 대비 +' + usualPct.toFixed(1) + '%',
            tone: 'emerald',
            detail: usualDetail,
            key: curDate + ':daily-big-20',
            value: usualPct
          });
        } else {
          out.awards.push({
            id: 'daily-good-10', tier: 'chip', icon: '💪',
            label: '기세 좋은 날',
            detail: usualDetail,
            key: curDate + ':daily-good-10',
            value: usualPct
          });
        }
      }
    }

    /* 4) 🏆 이달 최고 신기록 (v0.1.95 최종 기준)
          - 초반 유예: 매달 1~7일(day <= 7)은 아예 판정하지 않음(8일째부터)
          - 쿨다운: 직전 당월 최고치 대비 +5% 이상 높을 때만 발동(살짝 넘은 날은 조용히 기록만 넘김)
          - v0.1.104: 같은 마감일에 👑 역대 최고 신기록(alltime-high)이 달성되면 상위 기록인
            역대 최고 1개만 표시하고 이달 최고는 넣지 않는다(중복 표시 제거). */
    var allPriorMax = list.slice(0, lastIdx).reduce(function (m, e) { return Math.max(m, salesEntryVal(e, 'total')); }, -1);
    var isAllTimeHigh = list.length >= 2 && curTotal > allPriorMax;
    var monthPrior = list.slice(0, lastIdx).filter(function (e) { return String(e.date).slice(0, 7) === curMonth; });
    var monthPriorMax = monthPrior.reduce(function (m, e) { return Math.max(m, salesEntryVal(e, 'total')); }, -1);
    var curDayNum = Number(curDate.slice(8, 10));
    var monthHighGain = (monthPriorMax > 0) ? (curTotal - monthPriorMax) / monthPriorMax * 100 : -1;
    if (!isAllTimeHigh && curDayNum >= 8 && monthPrior.length && monthHighGain >= 5 - 1e-9) {
      out.awards.push({
        id: 'monthly-high', tier: 'big', icon: '🏆',
        label: '이달 최고 신기록',
        hero: curDrums + ' 드럼',
        sub: '이전 최고 대비 +' + monthHighGain.toFixed(1) + '%',
        detail: curDp.md + ' ' + curDrums + ' 드럼',
        key: curDate + ':monthly-high',
        value: curTotal
      });
    }

    /* 5) 👑 역대 최고 신기록 — 보유 기록 전체(2일 이상) 중 최고 (날짜 무관 · 즉시 발동) */
    if (isAllTimeHigh) {
      out.awards.push({
        id: 'alltime-high', tier: 'big', icon: '👑',
        label: '역대 최고 신기록',
        hero: curDrums + ' 드럼',
        sub: fmt(curTotal) + ' L',
        detail: curDp.md + ' ' + curDrums + ' 드럼',
        key: curDate + ':alltime-high',
        value: curTotal
      });
    }

    /* 6) 🔥 3일 / 5일 연속 전주 같은 요일 돌파 스트릭 — 기준 key 는 그 마일스톤을
          이룬 날(3일째·5일째)의 날짜라, 연속일이 더 늘어도 같은 기록으로 본다. */
    var streak = awardStreak(list);
    out.streak = streak;
    if (streak >= 3) {
      var step = streak >= 5 ? 5 : 3;
      var markDate = String(list[lastIdx - (streak - step)].date);
      var startDp = salesDateParts(list[lastIdx - streak + 1].date);
      out.awards.push({
        id: streak >= 5 ? 'streak-5' : 'streak-3', tier: 'big', icon: '🔥',
        label: streak + '일 연속 돌파',
        hero: streak + '일 연속',
        sub: '지난주 같은 요일 대비 상승',
        detail: startDp.md + '~' + curDp.md,
        key: markDate + ':streak-' + step,
        value: streak
      });
    }

    /* 7) 🎯 당월 누적 판매량 — 전월 전체 판매량(monthlyPnL.volume)의 100% 돌파만.
          월별 일별 자료가 없어 '전월 동기간 대비'는 계산할 수 없다.
          v0.1.94: 전월 50% 돌파는 시기에 따라 기분이 갈릴 수 있다는 사용자 피드백으로 제거 — 100% 만 유지. */
    var monthEntries = list.filter(function (e) { return String(e.date).slice(0, 7) === curMonth; });
    var monthSum = monthEntries.reduce(function (s, e) { return s + salesEntryVal(e, 'total'); }, 0);
    out.monthSum = monthSum;
    var prevKey = awardPrevMonthKey(curMonth);
    var prevVol = null;
    (Array.isArray(monthlyPnL) ? monthlyPnL : []).forEach(function (m) {
      if (m && String(m.key) === prevKey && Number(m.volume) > 0) prevVol = Number(m.volume);
    });
    out.prevMonthVolume = prevVol;
    if (prevVol && monthSum > 0) {
      var pct = monthSum / prevVol * 100;
      out.monthPct = Math.round(pct * 10) / 10;
      var cumDetail = awardMonthNum(curMonth) + '월 누적 ' + fmt(monthSum) + ' L · ' + out.monthPct.toFixed(1) + '%';
      if (pct >= 100) {
        out.awards.push({
          id: 'prev-month-100', tier: 'big', icon: '🏆',
          label: '지난달 기록 돌파!',
          hero: out.monthPct.toFixed(1) + '%',
          sub: awardMonthNum(curMonth) + '월 누적 ' + awardDrumCountText(monthSum) + '드럼 (' + fmt(monthSum) + ' L)',
          detail: cumDetail,
          key: curMonth + ':prev-month-100',
          value: out.monthPct
        });
      }
    }
    return out;
  }

  /* 자동 발동 판정(순수 함수) — ON 이고, 아직 안 본 빅 어워드가 있을 때만 fire.
     발동하면 현재 어워드 key 전부를 seen 에 넣어, 같은 기록은 다시 울리지 않는다.
     v0.1.101: stationId 별 prefix(dolgorae:/gonjiam:) 로 분리 저장 · 돌고래는 예전
     prefix 없는 key 도 fallback 으로 확인해 업데이트 직후 중복 폭죽 0건. */
  function awardsAutoDecision(res, enabled, seenMap, stationId) {
    var seen = (seenMap && typeof seenMap === 'object') ? seenMap : {};
    var sid = (stationId === 'gonjiam') ? 'gonjiam' : 'dolgorae';
    var next = {};
    Object.keys(seen).forEach(function (k) { next[k] = seen[k]; });
    if (!enabled || !res || !Array.isArray(res.awards) || !res.awards.length) {
      return { fire: false, fresh: [], seen: next, changed: false };
    }
    function wasSeen(key) {
      if (next[awardScopedKey(sid, key)]) return true;
      if (sid === 'dolgorae' && next[key]) return true;   // v0.1.101: 구버전 prefix 없는 돌고래 key 호환
      return false;
    }
    var big = res.awards.filter(function (a) { return a.tier === 'big'; });
    var fresh = big.filter(function (a) { return !wasSeen(a.key); });
    if (!fresh.length) return { fire: false, fresh: [], seen: next, changed: false };
    res.awards.forEach(function (a) { next[awardScopedKey(sid, a.key)] = 1; });
    return { fire: true, fresh: fresh, seen: next, changed: true };
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 낮 시간대 08:00~20:59 KST 만 활성 · 밤 21:00~07:59 KST 자동 무음  */
  /*   - 🔥 마감 전 조기 돌파!(big · 폭죽 ON · 하루 1회): 오늘 마감(14시)  */
  /*     전 진행 중 누적 판매량이 지난주 같은 요일 마감(date-7, 없으면   */
  /*     어제 마감 date-1)을 넘은 순간 · key YYYY-MM-DD:intraday-early-beat */
  /*   - 💰 오늘 마진 좋아요!(chip · 폭죽 OFF): 실시간 추정 순마진        */
  /*     (liveMargin.weightedMarginPerL) >= 18.0원/L                      */
  /*     (live.json 에 마진 히스토리가 없어 절대 기준 · README v0.1.96 참조)*/
  /* ------------------------------------------------------------------ */
  var MARGIN_GOOD_MIN_PER_L = 18.0;

  /* KST 시계(연·월·일·시·분) — nowMs 없으면 현재 시각 */
  function awardKstClock(nowMs) {
    var t = (nowMs != null && isFinite(Number(nowMs))) ? Number(nowMs) : Date.now();
    var d = new Date(t + 9 * 3600 * 1000);
    return {
      y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
      h: d.getUTCHours(), min: d.getUTCMinutes()
    };
  }
  
  function awardsDaytimeKst(nowMs) {
    var h = awardKstClock(nowMs).h;
    return h >= 8 && h < 21;
  }
  function awardClockDateKey(nowMs) {
    var c = awardKstClock(nowMs);
    return c.y + '-' + pad2(c.m) + '-' + pad2(c.d);
  }
  function awardClockTimeLabel(nowMs) {
    var c = awardKstClock(nowMs);
    return pad2(c.h) + ':' + pad2(c.min);
  }
  /* '12/29 12:40' → '12:40' (없으면 현재 KST 시각) */
  function awardAsOfTimeLabel(asOf, nowMs) {
    var m = /(\d{1,2}):(\d{2})\s*$/.exec(String(asOf || ''));
    if (m) return pad2(Number(m[1])) + ':' + m[2];
    return awardClockTimeLabel(nowMs);
  }

  /* 🔥 마감 전 조기 돌파! — 순수 함수(돌고래·곤지암 공통). 해당 없으면 null. */
  function intradayEarlyBeatEvaluate(store, nowMs) {
    if (!store || !isAwardStationId(store.id)) return null;
    if (!awardsDaytimeKst(nowMs)) return null;
    var data = store.intradaySales;
    if (!data || !data.baseAt) return null;
    if (data.transferDetected) return null;   /* v0.1.108: 탱크 간 이송 감지 중에는 낮 축하 팝업 보류 */
    var total = Math.max(0, Number(data.total) || 0);
    if (!(total > 0)) return null;
    var closeKey = intradayCloseDateKey(data, nowMs);   // 진행 중 영업일의 마감 예정일(baseAt+1일)
    /* 아직 오늘 마감이 끝나기 전(진행 중) = 이 집계의 마감 예정일이 오늘(KST) */
    if (closeKey !== awardClockDateKey(nowMs)) return null;
    var hist = (Array.isArray(store.salesHistory) ? store.salesHistory : []).filter(function (e) {
      return e && /^\d{4}-\d{2}-\d{2}$/.test(String(e.date || ''));
    });
    var byDate = {};
    hist.forEach(function (e) { byDate[String(e.date)] = e; });
    var cmpDate = awardDateShift(closeKey, -7);
    var cmpSrc = 'lastweek';
    var cmp = byDate[cmpDate];
    if (!cmp || !(salesEntryVal(cmp, 'total') > 0)) {
      cmpDate = awardDateShift(closeKey, -1);
      cmpSrc = 'yesterday';
      cmp = byDate[cmpDate];
      if (!cmp || !(salesEntryVal(cmp, 'total') > 0)) return null;
    }
    var cmpTotal = salesEntryVal(cmp, 'total');
    if (!(total > cmpTotal)) return null;
    var cmpDp = salesDateParts(cmpDate);
    var cmpLabel = (cmpSrc === 'lastweek') ? ('지난주 ' + cmpDp.wd + '요일') : '어제 마감';
    var ebTime = awardAsOfTimeLabel(data.asOf, nowMs);
    return {
      id: 'intraday-early-beat', tier: 'big', icon: '🔥',
      label: '마감 전 조기 돌파!',
      hero: fmt1(toDrums(total)) + ' 드럼',
      sub: ebTime + ' 기준 · ' + cmpLabel + '(' + fmt1(toDrums(cmpTotal)) + '드럼) 추월',
      detail: ebTime + ' 기준 ' + fmt1(toDrums(total)) + '드럼 · ' +
        cmpLabel + '(' + fmt1(toDrums(cmpTotal)) + '드럼) 추월!',
      key: closeKey + ':intraday-early-beat',
      value: total - cmpTotal,
      dayKey: closeKey
    };
  }

  /* 💰 오늘 마진 좋아요! — 순수 함수(폭죽 OFF 배지 칩 · 호출부 liveAwardsEvaluate 에서
     liveMarginAllowed() 가 true 일 때만 호출 — 곤지암·?mode=ops·?mode=s·PIN 잠금 절대 미노출).
     live.json 에 마진 히스토리가 없어 절대 기준: weightedMarginPerL >= 18.0원/L. */
  function marginGoodEvaluate(store, nowMs) {
    if (!store || !isAwardStationId(store.id)) return null;
    if (!awardsDaytimeKst(nowMs)) return null;
    var lm = store.liveMargin;
    if (!lm || lm.weightedMarginPerL == null) return null;
    var w = Number(lm.weightedMarginPerL);
    if (!isFinite(w) || !(w >= MARGIN_GOOD_MIN_PER_L - 1e-9)) return null;
    var detail = '추정 평균 ' + fmt1(w) + '원/L';
    if (lm.dailyEstProfit != null && isFinite(Number(lm.dailyEstProfit))) {
      var day = Number(lm.dailyEstProfit);
      detail += ' · 일 약 ' + (day < 0 ? '−' : '') + fmt(Math.abs(day)) + '원';
    }
    return {
      id: 'margin-good', tier: 'chip', icon: '💰',
      label: '오늘 마진 좋아요!', detail: detail,
      key: 'margin-good', value: w
    };
  }

  /* 낮 시간 실시간 배지 묶음(돌고래·곤지암 공통 · renderAwards 에서 사용).
     margin 은 손익 PIN 잠금·간편 보기·?mode=ops·곤지암에서는 노출하지 않는다(liveMarginAllowed). */
  function liveAwardsEvaluate(store, nowMs) {
    var out = { awards: [], liveDayKey: '' };
    if (!store || !isAwardStationId(store.id)) return out;
    if (!awardsDaytimeKst(nowMs)) return out;
    var eb = intradayEarlyBeatEvaluate(store, nowMs);
    if (eb) { out.awards.push(eb); out.liveDayKey = eb.dayKey; }
    var allowMargin = false;
    try { allowMargin = (typeof liveMarginAllowed === 'function') && liveMarginAllowed(); } catch (err) { allowMargin = false; }
    if (allowMargin) {
      var mg = marginGoodEvaluate(store, nowMs);
      if (mg) {
        out.awards.push(mg);
        if (!out.liveDayKey) out.liveDayKey = awardClockDateKey(nowMs);
      }
    }
    return out;
  }

  function awardChipHtml(a) {
    return '<div class="award-chip ' + (a.tier === 'big' ? 'is-big' : 'is-small') + '" data-award="' + esc(a.id) + '">' +
      '<span class="award-chip-icon" aria-hidden="true">' + esc(a.icon || '🏆') + '</span>' +
      '<span class="award-chip-text">' +
        '<strong class="award-chip-label">' + esc(a.label) + '</strong>' +
        (a.detail ? '<span class="award-chip-detail">' + esc(a.detail) + '</span>' : '') +
      '</span>' +
    '</div>';
  }

  function renderAwards(store, opts) {
    var card = $('awardCard');
    if (!card) return;
    
    if (!store || !isAwardStationId(store.id)) {
      card.hidden = true;
      $('awardList').innerHTML = '';
      return;
    }
    var stationId = awardStationOf(store);
    var res = salesAwardsEvaluate(store.salesHistory, store.monthlyPnL);
    var liveRes = liveAwardsEvaluate(store, Date.now());   // v0.1.96: 낮 시간대 실시간 배지 2종
    var allAwards = (res.awards || []).concat(liveRes.awards || []);
    var latest = res.latest;
    if (!latest && !allAwards.length) {
      card.hidden = true;
      $('awardList').innerHTML = '';
      return;
    }
    if (!allAwards.length) {
      card.hidden = true;
      $('awardList').innerHTML = '';
      return;
    }
    card.hidden = false;
    var headDate = liveRes.liveDayKey || (latest ? latest.date : '');
    var dp = salesDateParts(headDate);
    $('awardDate').textContent = dp.md + (dp.wd ? ' (' + dp.wd + ')' : '') + (liveRes.liveDayKey ? ' 진행 중' : ' 마감');
    var bigs = allAwards.filter(function (a) { return a.tier === 'big'; });
    var chips = allAwards.filter(function (a) { return a.tier !== 'big'; });
    $('awardList').innerHTML =
      (bigs.length ? '<div class="award-bigs">' + bigs.map(awardChipHtml).join('') + '</div>' : '') +
      (chips.length ? '<div class="award-chips">' + chips.map(awardChipHtml).join('') + '</div>' : '');

    /* 자동 발동은 실시간 동기화가 한 번 끝난 뒤(liveSync.at) 최신 기록으로만 판정한다 —
       시작 직후 저장돼 있던 어제 기록으로 먼저 울려 숫자가 묵은 값으로 보이는 것을 막는다.
       opts.noAuto: 손익 PIN 해제/잠금 때 카드만 다시 그릴 때(중복 발동 방지). */
    if (liveSync && liveSync.at != null && !(opts && opts.noAuto)) {
      var dec = awardsAutoDecision({ awards: allAwards }, awardsEnabledRead(), awardsSeenRead(), stationId);
      if (dec.changed) awardsSeenWrite(dec.seen);
      if (dec.fire) showAwardCelebration(dec.fresh);
    }
  }

  /* ---------- 🎉 축하(컨페티) 오버레이 + Canvas 폭죽 (외부 라이브러리 없음) ---------- */
  var awardFx = { raf: 0, pendingBursts: 0, burstTimers: [], particles: [], ctx: null, w: 0, h: 0, dpr: 1, last: 0 };

  function awardCelebrationVisible() {
    var ov = $('awardCelebrate');
    return !!(ov && !ov.hidden);
  }
  function awardFxResize() {
    var cv = $('awardCanvas');
    if (!cv) return;
    var w = window.innerWidth || 390;
    var h = window.innerHeight || 844;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(w * dpr));
    cv.height = Math.max(1, Math.round(h * dpr));
    awardFx.w = w; awardFx.h = h; awardFx.dpr = dpr;
    var ctx = cv.getContext ? cv.getContext('2d') : null;
    awardFx.ctx = ctx;
    if (ctx) { try { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); } catch (err) { /* ignore */ } }
  }
  function awardFxBurst(originX, originY, dirDeg, count, speed, spreadRad) {
    var base = dirDeg * Math.PI / 180;
    var spread = spreadRad == null ? 0.5 : spreadRad;
    for (var i = 0; i < count; i++) {
      var a = base + (Math.random() - 0.5) * 2 * spread;
      var v = speed * (0.55 + Math.random() * 0.75);
      awardFx.particles.push({
        x: originX, y: originY,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        g: 760 + Math.random() * 260,
        size: 5 + Math.random() * 6,
        color: AWARD_FX_COLORS[Math.floor(Math.random() * AWARD_FX_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        shape: Math.random() < 0.3 ? 'circle' : 'ribbon',
        life: 0, ttl: 2200 + Math.random() * 1400
      });
    }
  }
  function awardFxTick(ts) {
    if (!awardCelebrationVisible()) return;
    var fx = awardFx;
    var now = Number(ts) || 0;
    if (!fx.last) fx.last = now;
    var dt = Math.min(0.04, Math.max(0.001, (now - fx.last) / 1000));
    fx.last = now;
    var ctx = fx.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, fx.w, fx.h);
    var keep = [];
    for (var i = 0; i < fx.particles.length; i++) {
      var p = fx.particles[i];
      p.life += dt * 1000;
      if (p.life > p.ttl) continue;
      keep.push(p);
      p.vy += p.g * dt;
      p.vx *= Math.max(0, 1 - 0.9 * dt);
      p.vy *= Math.max(0, 1 - 0.25 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      var alpha = Math.min(1, Math.max(0, (p.ttl - p.life) / 500));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
      }
      ctx.restore();
    }
    fx.particles = keep;
    if (keep.length || fx.pendingBursts > 0) {
      fx.raf = requestAnimationFrame(awardFxTick);
    } else {
      
      fx.raf = 0;
      fx.last = 0;
      try { ctx.clearRect(0, 0, fx.w, fx.h); } catch (err) { /* ignore */ }
    }
  }
  function awardFxStop() {
    if (awardFx.raf) { cancelAnimationFrame(awardFx.raf); awardFx.raf = 0; }
    awardFx.burstTimers.forEach(function (t) { clearTimeout(t); });
    awardFx.burstTimers = [];
    awardFx.pendingBursts = 0;
    awardFx.particles = [];
    awardFx.last = 0;
    var ctx = awardFx.ctx;
    if (ctx) { try { ctx.clearRect(0, 0, awardFx.w, awardFx.h); } catch (err) { /* ignore */ } }
  }
  function awardFxStart() {
    awardFxStop();
    var cv = $('awardCanvas');
    if (!cv) return;
    awardFxResize();
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (err) { reduce = false; }
    if (reduce) return;   // 모션 최소화 설정이면 말풍선만 보여 준다
    var w = awardFx.w || 390;
    var h = awardFx.h || 844;
    /* 빠빵! — 좌우 아래 모서리에서 위쪽 안쪽으로 두 발, 가운데 위쪽서 한 번 더 */
    awardFxBurst(w * 0.02, h * 0.97, -58, 70, Math.max(520, h * 1.05), 0.42);
    awardFxBurst(w * 0.98, h * 0.97, -122, 70, Math.max(520, h * 1.05), 0.42);
    awardFx.pendingBursts += 2;
    awardFx.burstTimers.push(setTimeout(function () {
      awardFx.pendingBursts = Math.max(0, awardFx.pendingBursts - 1);
      awardFxBurst(w * 0.5, h * 0.30, -90, 46, Math.max(360, h * 0.72), Math.PI);
    }, 220));
    awardFx.burstTimers.push(setTimeout(function () {
      awardFx.pendingBursts = Math.max(0, awardFx.pendingBursts - 1);
      awardFxBurst(w * 0.18, h * 0.92, -72, 34, Math.max(420, h * 0.86), 0.4);
      awardFxBurst(w * 0.82, h * 0.92, -108, 34, Math.max(420, h * 0.86), 0.4);
    }, 520));
    awardFx.raf = requestAnimationFrame(awardFxTick);
  }
  function awardCheerItemsHtml(awards) {
    return (awards || []).map(function (a) {
      var hero = (a.hero != null && a.hero !== '') ? String(a.hero) : '';
      var sub = (a.sub != null && a.sub !== '') ? String(a.sub) : (a.detail ? String(a.detail) : '');
      var cls = 'award-cheer-item' + (hero ? ' has-hero' : '') + (a.tone ? ' is-' + esc(a.tone) : '');
      return '<div class="' + cls + '">' +
        '<span class="award-cheer-icon" aria-hidden="true">' + esc(a.icon || '🏆') + '</span>' +
        '<span class="award-cheer-text">' +
          '<strong class="award-cheer-label">' + esc(a.label) + '</strong>' +
          (hero ? '<span class="award-cheer-hero">' + esc(hero) + '</span>' : '') +
          (sub ? '<em class="award-cheer-sub">' + esc(sub) + '</em>' : '') +
        '</span>' +
      '</div>';
    }).join('');
  }
  function awardClose() {
    awardFxStop();
    var ov = $('awardCelebrate');
    if (ov) ov.hidden = true;
  }
  



  /* v0.1.112: 곤지암(공용) 캐릭터는 v0.1.111 이전 캐릭터로 복원 · 돌고래 전용(dolgorae-*·ksj-char-*)은 v0.1.111 새 3D 캐릭터 유지 … 곤지암 어워드 팝업은 이전 공용 header-avatar(?v=4) · 돌고래 어워드 팝업은 새 ksj-char(?v=2) */
  var AWARD_CHAR_BY_ID = {
    'alltime-high': 'icons/ksj-char-green-wink.png?v=2',
    'monthly-high': 'icons/ksj-char-green-wink.png?v=2',
    'daily-big-20': 'icons/ksj-char-green-wink.png?v=2',
    'prev-month-100': 'icons/ksj-char-yellow-gauge.png?v=2',
    'intraday-early-beat': 'icons/ksj-char-yellow-gauge.png?v=2',
    'streak-5': 'icons/ksj-char-mint-thumb.png?v=2',
    'streak-3': 'icons/ksj-char-mint-thumb.png?v=2'
  };
  var AWARD_CHAR_PRIORITY = ['alltime-high', 'monthly-high', 'daily-big-20', 'prev-month-100', 'intraday-early-beat', 'streak-5', 'streak-3'];
  var AWARD_CHAR_DEFAULT = 'icons/dolgorae-header-avatar.png?v=2';
  var AWARD_CHAR_GONJIAM = 'icons/header-avatar.png?v=4';
  function awardCharSrc(awards) {
    var ids = {};
    (Array.isArray(awards) ? awards : []).forEach(function (a) { if (a && a.id) ids[a.id] = 1; });
    for (var i = 0; i < AWARD_CHAR_PRIORITY.length; i++) {
      if (ids[AWARD_CHAR_PRIORITY[i]]) return AWARD_CHAR_BY_ID[AWARD_CHAR_PRIORITY[i]];
    }
    return AWARD_CHAR_DEFAULT;
  }
  function showAwardCelebration(awards) {
    var ov = $('awardCelebrate');
    if (!ov) return false;
    var list = (Array.isArray(awards) ? awards : []).filter(function (a) { return a && a.label; });
    if (!list.length) return false;
    var title = $('awardCelebrateTitle');
    if (title) title.textContent = '사장님, 축하해요!';
    var isDolgorae = (typeof isGonjiamStation === 'function') ? !isGonjiamStation() : true;
    var avatar = $('awardAvatar');
    if (avatar) avatar.src = isDolgorae ? awardCharSrc(list) : AWARD_CHAR_GONJIAM;
    if (ov.classList) {
      if (isDolgorae) ov.classList.add('is-dolgorae-char');
      else ov.classList.remove('is-dolgorae-char');
    }
    var host = $('awardBubbleList');
    if (host) host.innerHTML = awardCheerItemsHtml(list);
    ov.hidden = false;
    awardFxStart();   // v0.1.94: 폭죽만 자연 종료 · 오버레이는 확인 버튼(·Esc)을 누를 때까지 유지
    return true;
  }

  /* 설정 탭 — 판매 축하 알림·효과 ON/OFF (v0.1.102: 미리보기 버튼 제거) */
  function applyAwardsToggleUi() {
    var chk = $('awardsToggle');
    if (!chk) return;
    var on = awardsEnabledRead();
    chk.checked = on;
    chk.setAttribute('aria-checked', on ? 'true' : 'false');
    var st = $('awardsToggleState');
    if (st) st.textContent = on ? '새 기록을 세우면 폭죽으로 축하해요' : '축하 효과가 꺼져 있어요';
  }
  function initAwards() {
    var chk = $('awardsToggle');
    if (chk) {
      chk.addEventListener('change', function () {
        awardsEnabledWrite(!!chk.checked);
        applyAwardsToggleUi();
        toast(chk.checked ? '판매 축하 효과를 켰어요' : '판매 축하 효과를 껐어요');
      });
    }
    

    var closeBtn = $('awardCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', awardClose);
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && awardCelebrationVisible()) awardClose();
    });
    window.addEventListener('resize', function () { if (awardCelebrationVisible()) awardFxResize(); });
    applyAwardsToggleUi();
  }

  function renderPrices(store) {
    var p = store.prices || { rows: [] };
    var upd = $('priceUpdated');
    var label = (p.updated ? p.updated + ' · ' : '') + '원/L';
    if (p.liveApi) {
      upd.innerHTML = esc(label) + ' <span class="api-badge" title="서버가 오피넷 API로 매시간 자동 갱신">실시간 API</span>';
    } else {
      upd.textContent = label;
    }
    

    var stEl = $('priceStation');
    if (stEl) {
      stEl.textContent = '';
      stEl.hidden = true;
      if (stEl.parentNode) stEl.parentNode.removeChild(stEl);
    }
    var rows = p.rows || [];
    if (!rows.length) {
      $('priceRows').innerHTML = '<p class="footnote" style="margin:0;padding:10px 2px;">아직 불러온 주변 유가가 없어요.</p>';
      return;
    }
    var mins = {};
    ['gasoline', 'diesel', 'premium'].forEach(function (k) {
      var vals = rows.map(function (r) { return r[k]; }).filter(function (v) { return typeof v === 'number' && v > 0; });
      mins[k] = vals.length ? Math.min.apply(null, vals) : null;
    });
    $('priceRows').innerHTML = rows.map(function (r) {
      function cell(key) {
        var v = r[key];
        if (typeof v !== 'number' || v <= 0) return '<span class="price-val">—</span>';
        var best = mins[key] != null && v === mins[key];
        return '<span class="price-val' + (best ? ' is-best' : '') + '">' + fmt(v) + '</span>';
      }
      return '<div class="price-row' + (r.mine ? ' mine' : '') + '">' +
        '<span class="price-name">' + (r.mine ? '<span class="mine-dot"></span>' : '') + esc(r.name) + '</span>' +
        cell('gasoline') + cell('diesel') + cell('premium') +
      '</div>';
    }).join('');
  }

  function renderConnections(store) {
    // v0.1.64: 설정 탭에서 '계정 연결 상태' 카드를 제거 — 카드가 없으면 조용히 넘어간다
    var connListEl = $('connList');
    if (!connListEl) return;
    var items = (store.connections || []).slice();
    // v0.1.23: 오피넷 유가 API(매시간 자동 갱신)도 연결 상태에 함께 표시
    if (store.id === 'dolgorae') {
      var apiOk = !!(store.prices && store.prices.liveApi);
      items.push({
        icon: '⛽',
        name: '오피넷 API',
        desc: '주변 유가 매시간 자동 갱신',
        status: apiOk ? '자동' : '확인 중',
        ok: apiOk
      });
    }
    connListEl.innerHTML = items.map(function (c) {
      return '<div class="conn-item">' +
        '<span class="conn-icon" aria-hidden="true">' + esc(c.icon) + '</span>' +
        '<div class="conn-info"><div class="conn-name">' + esc(c.name) + '</div><div class="conn-desc">' + esc(c.desc) + '</div></div>' +
        '<span class="tag ' + (c.ok ? 'tag-ok' : 'tag-neutral') + '">' + esc(c.status) + '</span>' +
      '</div>';
    }).join('');
    var syncTimeEl = $('syncTime');
    if (syncTimeEl) syncTimeEl.textContent = syncTimeLabel(store);
  }

  /* ------------------------------------------------------------------ */
  /* TAB 2: 주문·입금                                                    */
  /* ------------------------------------------------------------------ */
  function populateDeposit(store) {
    var d = store.deposit || { creditLimit: 0, arBalance: 0, waitAmount: 0 };
    setCommaValue($('depCreditLimit'), d.creditLimit);
    setCommaValue($('depAr'), d.arBalance, true);
    setCommaValue($('depWait'), d.waitAmount);
  }

  function updateDeposit() {
    var store = activeStore();
    var lim = numFrom('depCreditLimit');
    var ar = numFrom('depAr');
    var wait = numFrom('depWait');
    var excess = Math.max(0, wait - lim);
    var dep = ar + excess;
    $('depOut').innerHTML = fmt(dep) + '<span class="unit">원</span>';
    if ($('depFormula')) $('depFormula').textContent = '채권잔액 ' + fmt(ar) + '원 + 초과분 max(0, 출하대기 ' + fmt(wait) + ' − 여신한도 ' + fmt(lim) + ') = ' + fmt(excess) + '원';
    store.deposit = { creditLimit: lim, arBalance: ar, waitAmount: wait };
    saveState();
    renderServerBanners();
    // 주문 확인 팝업이 열려 있으면 입금액도 새 값으로 다시 계산
    updateOcDeposit();
  }

  // v0.1.57: 최근 주문 설명 정리 — 배차대기 항목의 'e-Biz 배차대기'와 '당초 … 변경' 괄호를 지우고
  //          주문번호만 남긴다 (예: '성남 · S-OIL수송 · 21434897'). data/live.json 은 그대로 둔다.
  // v0.1.57: 화면 표기 통일 — 4대 유종 이름은 두 글자로만 (경유 · 무연 · 고급 · 등유).
  //          데이터 키·enum·data/live.json 은 건드리지 않고 출력 문자열만 치환한다.
  function shortFuelLabel(s) {
    return String(s == null ? '' : s)
      .replace(/고급휘발유/g, '고급')
      .replace(/휘발유/g, '무연')
      .replace(/휘발주/g, '무연')
      .replace(/휘발(?!유)/g, '무연')
      .replace(/경유주|경유보/g, '경유');
  }
  function tankLabelShort(s) {
    return shortFuelLabel(s).trim();
  }

  












  function inboundTankIds(order, desc) {
    var ids = [];
    function addText(v) {
      var re = /T\d+/g, m;
      while ((m = re.exec(String(v == null ? '' : v))) !== null) {
        if (ids.indexOf(m[0]) === -1) ids.push(m[0]);
      }
    }
    function addVal(v) {
      if (v == null || v === '') return;
      if (typeof v === 'object') {
        if (Object.prototype.toString.call(v.tanks) === '[object Array]') {
          for (var k = 0; k < v.tanks.length; k++) addVal(v.tanks[k]);
          return;
        }
        addText(v.id != null ? v.id : (v.tank != null ? v.tank : (v.name != null ? v.name : v.label)));
      } else {
        addText(v);
      }
    }
    if (order && order.tanks != null && order.tanks !== '') {
      if (Object.prototype.toString.call(order.tanks) === '[object Array]') {
        for (var i = 0; i < order.tanks.length; i++) addVal(order.tanks[i]);
      } else {
        addText(order.tanks);
      }
    }
    if (!ids.length && order && order.note != null && /T\d+/.test(String(order.note))) addText(order.note);
    if (!ids.length) addText(desc);
    return ids;
  }
  



  function inboundTankGroups(order, desc) {
    function normGroup(g) {
      if (!g || typeof g !== 'object') return null;
      var raw = g.tanks != null ? g.tanks : g.ids;
      if (raw == null) return null;
      var ids = [];
      var arr = Object.prototype.toString.call(raw) === '[object Array]' ? raw : [raw];
      for (var i = 0; i < arr.length; i++) {
        var v = arr[i];
        var txt = (v && typeof v === 'object') ? (v.id != null ? v.id : (v.tank != null ? v.tank : v.label)) : v;
        var m = String(txt == null ? '' : txt).match(/T\d+/g);
        if (m) { for (var j = 0; j < m.length; j++) { if (ids.indexOf(m[j]) === -1) ids.push(m[j]); } }
      }
      if (!ids.length) return null;
      return { fuel: g.fuel != null ? String(g.fuel) : '', ids: ids };
    }
    var out = [];
    if (order) {
      var src = null;
      if (Object.prototype.toString.call(order.tanksByFuel) === '[object Array]') {
        src = order.tanksByFuel;
      } else if (Object.prototype.toString.call(order.tanks) === '[object Array]') {
        var grouped = false;
        for (var k = 0; k < order.tanks.length; k++) {
          var t = order.tanks[k];
          if (t && typeof t === 'object' && t.fuel != null && (t.tanks != null || t.ids != null)) { grouped = true; break; }
        }
        if (grouped) src = order.tanks;
      }
      if (src) {
        for (var i = 0; i < src.length; i++) {
          var g = normGroup(src[i]);
          if (g) out.push(g);
        }
      }
      if (out.length) return out;
      /* 구조화된 묶음이 없으면 order.tanks · order.note 의 T번호를 단일 묶음으로 */
      var own = inboundTankIds(order, '');
      if (own.length) return [{ fuel: '', ids: own }];
    }
    if (desc != null) {
      var segs = String(desc).split(/\s+·\s+/);
      var descGroups = [];
      for (var s = 0; s < segs.length; s++) {
        var mm = segs[s].match(/T\d+/g);
        if (mm && mm.length) {
          var u = [];
          for (var q = 0; q < mm.length; q++) { if (u.indexOf(mm[q]) === -1) u.push(mm[q]); }
          descGroups.push({ fuel: '', ids: u });
        }
      }
      if (descGroups.length) return descGroups;
    }
    return null;
  }
  function inboundTankText(order, desc) {
    var groups = inboundTankGroups(order, desc);
    if (groups) {
      var allSplit = true;
      var texts = groups.map(function (g) {
        if (g.ids.length < 2) allSplit = false;
        return g.ids.join('·');
      });
      /* 묶음이 2개 이상이면 각 묶음을 ` · ` 로 잇는다. 모든 묶음이 2탱크 이상 분할일 때만 끝에 ` 분할`.
         예) 경유 T1·T6 + 휘발유 T2·T5 → `T1·T6 · T2·T5 분할` · 경유 T2·T3 + 등유 T7 → `T2·T3 · T7` */
      return texts.join(' · ') + (allSplit ? ' 분할' : '');
    }
    var ids = inboundTankIds(order, desc);
    if (!ids.length) return '';
    if (ids.length === 1) return ids[0];
    return ids.join('·') + ' 분할';
  }
  




  function inboundOrderQtyText(desc) {
    var s = desc == null ? '' : String(desc);
    var mEq = s.match(/각\s*[0-9][0-9,]*L\s*주문/);
    if (mEq) return mEq[0];
    var mMix = s.match(/(?:[가-힣A-Za-z]+\s*[0-9][0-9,]*)(?:·[가-힣A-Za-z]+\s*[0-9][0-9,]*)+L\s*주문/);
    if (mMix) return mMix[0];
    var re = /(?:([가-힣A-Za-z]+)\s+)?주문\s*([0-9][0-9,]*)\s*L/g, m;
    var list = [];
    while ((m = re.exec(s)) !== null) {
      list.push({ fuel: m[1] || '', qty: m[2] });
    }
    if (!list.length) {
      var m2 = s.match(/([0-9][0-9,]*)\s*L\s*주문/);
      if (m2) list.push({ fuel: '', qty: m2[1] });
    }
    if (!list.length) return '';
    if (list.length === 1) return list[0].qty + 'L 주문';
    var firstNorm = list[0].qty.replace(/,/g, '');
    var allSame = true, allLabeled = true;
    for (var i = 0; i < list.length; i++) {
      if (list[i].qty.replace(/,/g, '') !== firstNorm) allSame = false;
      if (!list[i].fuel) allLabeled = false;
    }
    if (allSame) return '각 ' + list[0].qty + 'L 주문';
    if (allLabeled) {
      return list.map(function (e) { return e.fuel + ' ' + e.qty; }).join('·') + 'L 주문';
    }
    return list[0].qty + 'L 주문';
  }

  function cleanInboundDesc(desc, status, order) {
    var s = desc == null ? '' : String(desc);
    if (!s) return '';
    var st = status == null ? '' : String(status);
    if (st.indexOf('입고완료') === -1) return s;
    /* 주문량: desc 의 `주문 N L` (유종이 여러 개면 `각 28,000L 주문` · `경유 24,000·등유 4,000L 주문`) */
    var orderQty = inboundOrderQtyText(s);
    /* 출하지: 첫 ' · ' 구간에서 뒤에 붙은 시각·적재 문구를 떼고 이름만 (예: '인천 06:30 적재' → '인천') */
    var first = s.split(/\s+·\s+/)[0].replace(/\s*\d{1,2}:\d{2}.*$/, '').trim();
    if (/실출하량|반영|탱크/.test(first)) first = '';
    var parts = [];
    if (first) parts.push(first);
    if (orderQty) parts.push(orderQty);
    var tankText = inboundTankText(order, s);
    if (tankText) parts.push(tankText);
    if (parts.length) return parts.join(' · ');
    /* 출하지·주문량을 못 찾은 예외 형식은 탱크 반영 로그·주문번호 꼬리만 걷어내고 원문 유지 */
    var t = s.replace(/\s*·?\s*(?:(?:\d{1,2}\/\d{1,2}\s+)?\d{1,2}:\d{2}(?:\s*~\s*\d{1,2}:\d{2})?\s*)?(?:(?:탱크|T\d+)(?:\s*[·,]\s*T\d+)*\s*)?반영\s*완료\s*(?:\(\s*\d{5,}\s*\))?/g, '');
    return t.replace(/\s*\(\s*\d{5,}\s*\)\s*$/g, '').replace(/\s*·\s*$/g, '').trim();
  }

  function cleanOrderDesc(desc, status, order) {
    var s = desc == null ? '' : String(desc);
    if (status !== '배차대기' && s.indexOf('배차대기') === -1) return cleanInboundDesc(s, status, order);
    s = s.replace(/e-Biz\s*배차대기/g, '');
    s = s.replace(/\(([^()]*)\)/g, function (_, inner) {
      var m = inner.match(/\d{5,}/);
      return m ? (' ' + m[0] + ' ') : ' ';
    });
    return s.split('·').map(function (p) { return p.trim(); }).filter(function (p) { return p; }).join(' · ');
  }

  



  var recentOrdersShowAll = false;

  function isCancelledOrderStatus(status) {
    return /취소|cancel/i.test(String(status == null ? '' : status));
  }

  /* 주문 제목의 `M/D` 를 오늘(KST) 기준 일수 차이로 — 미래(예정)면 음수, 해석 불가면 null */
  function recentOrderDayDiffKst(title, nowMs) {
    var md = autoOrderMonthDay(title);
    if (!md) return null;
    var kd = new Date((nowMs != null && isFinite(Number(nowMs)) ? Number(nowMs) : Date.now()) + 9 * 3600 * 1000);
    var y = kd.getUTCFullYear();
    var today = Date.UTC(y, kd.getUTCMonth(), kd.getUTCDate());
    var t = Date.UTC(y, md.mo - 1, md.d);
    var diff = Math.round((today - t) / 86400000);
    /* 연말·연초 보정: 30일 넘게 과거면 내년 예정, 30일 넘게 미래면 지난해 날짜 */
    if (diff > 30) diff = Math.round((today - Date.UTC(y + 1, md.mo - 1, md.d)) / 86400000);
    else if (diff < -30) diff = Math.round((today - Date.UTC(y - 1, md.mo - 1, md.d)) / 86400000);
    return diff;
  }

  function recentOrderRowHtml(o, autoList) {
    

    var m = autoReceiveMatch(o, autoList);
    var status = m ? m.status : o.status;
    var cls = m ? m.cls : (o.cls || 'tag-neutral');
    
    var desc = m ? autoReceiveDesc(m.deltaLiters) : cleanInboundDesc(o.desc, status, o);
    return '<div class="row-item">' +
      '<div><div class="row-title">' + esc(shortFuelLabel(o.title)) + '</div><div class="row-desc">' + esc(shortFuelLabel(desc)) + '</div></div>' +
      '<span class="tag ' + esc(cls) + '">' + esc(status) + '</span>' +
    '</div>';
  }

  function renderRecentOrders(store) {
    var el = $('recentOrders');
    var emptyHtml = '<p class="footnote" style="margin-top:0;">아직 주문·입고 내역이 없어요.</p>';
    if (!store.recentOrders || !store.recentOrders.length) {
      el.innerHTML = emptyHtml;
      return;
    }
    var autoList = store.autoDeliveries || [];
    var rows = [];
    for (var i = 0; i < store.recentOrders.length; i++) {
      var o = store.recentOrders[i];
      if (!o) continue;
      if (isCancelledOrderStatus(o.status)) continue;   /* v0.1.103: 취소 건 숨김 */
      rows.push(o);
    }
    if (!rows.length) {
      el.innerHTML = emptyHtml;
      return;
    }
    var recent = [], older = [];
    for (var j = 0; j < rows.length; j++) {
      var diff = recentOrderDayDiffKst(rows[j].title);
      /* 최근 7일(오늘 포함 6일 전까지) · 예정(미래) · 날짜 해석 불가 건은 기본 표시 */
      if (diff === null || diff <= 6) recent.push(rows[j]);
      else older.push(rows[j]);
    }
    var shown = recentOrdersShowAll ? recent.concat(older) : recent;
    var html = shown.map(function (o) { return recentOrderRowHtml(o, autoList); }).join('');
    if (older.length) {
      html += '<button type="button" class="list-more-btn" id="recentOrdersMoreBtn">' +
        (recentOrdersShowAll ? '접기' : ('더 보기 (' + older.length + '건)')) + '</button>';
    }
    el.innerHTML = html;
    var moreBtn = $('recentOrdersMoreBtn');
    if (moreBtn && moreBtn.addEventListener) {
      moreBtn.addEventListener('click', function () {
        recentOrdersShowAll = !recentOrdersShowAll;
        renderRecentOrders(store);
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* TAB 3: 손익·지출 — v0.1.28 월별 넘겨보기(monthlyPnL) · 전용 보기        */
  /* ------------------------------------------------------------------ */
  function numOrNull(v) {
    if (v == null || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function normalizeMonthlyPnLItem(m) {
    if (!m || typeof m !== 'object') return null;
    var key = String(m.key || '').trim();
    if (!key) return null;
    var tok = key.split('-');
    var year = Number(tok[0]) || 0;
    var mon = Number(tok[1]) || 0;
    var shortLabel = m.shortLabel ? String(m.shortLabel) : ((year ? year + '년 ' : '') + (mon ? mon + '월' : key));
    var pos = (m.pos && typeof m.pos === 'object') ? { margin: numOrNull(m.pos.margin), sub: m.pos.sub != null ? String(m.pos.sub) : '' } : null;
    var opinet = (m.opinet && typeof m.opinet === 'object') ? { margin: numOrNull(m.opinet.margin), sub: m.opinet.sub != null ? String(m.opinet.sub) : '' } : null;
    var pending = [];
    if (Array.isArray(m.pendingExpenses)) {
      pending = m.pendingExpenses.filter(function (e) { return e && e.name; }).map(function (e) {
        return { name: String(e.name), amount: Math.max(0, Number(e.amount) || 0), note: e.note != null ? String(e.note) : '' };
      });
    }
    var fallbackDays = (year && mon) ? new Date(year, mon, 0).getDate() : 30;
    return {
      key: key,
      monthLabel: m.monthLabel ? String(m.monthLabel) : (shortLabel + ' 월별 손익'),
      shortLabel: shortLabel,
      status: m.status ? String(m.status) : '',
      statusNote: m.statusNote ? String(m.statusNote) : '',
      days: Number(m.days) > 0 ? Number(m.days) : fallbackDays,
      volume: numOrNull(m.volume),
      revenue: numOrNull(m.revenue),
      txCount: numOrNull(m.txCount),
      stockDrop: numOrNull(m.stockDrop),
      stockCost: numOrNull(m.stockCost),
      pos: pos,
      opinet: opinet,
      incentive: numOrNull(m.incentive),
      cardFee: numOrNull(m.cardFee),
      cardFeeNote: m.cardFeeNote != null ? String(m.cardFeeNote) : '1.5%',
      warSupport: numOrNull(m.warSupport),
      warBasis: m.warBasis != null ? String(m.warBasis) : '',
      cashback: numOrNull(m.cashback),
      pendingExpenses: pending,
      footnote: m.footnote != null ? String(m.footnote) : ''
    };
  }

  function normalizeMonthlyPnL(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (m) {
      var n = normalizeMonthlyPnLItem(m);
      if (n) out.push(n);
    });
    out.sort(function (a, b) { return String(a.key) < String(b.key) ? -1 : String(a.key) > String(b.key) ? 1 : 0; });
    return out;
  }

  function hasPnlFigures(m) {
    return !!(m && m.pos && m.pos.margin != null && isFinite(Number(m.pos.margin)));
  }

  function monthlyListFor(store) {
    var list = normalizeMonthlyPnL(store && store.monthlyPnL);
    if (list.length) return list;
    // 하위 호환: monthlyPnL 없이 예전 store.profit 객체만 있는 경우
    if (store && store.profit && store.profit.pos) {
      var legacy = clone(store.profit);
      if (!legacy.key) legacy.key = '2026-11';
      if (!legacy.shortLabel) legacy.shortLabel = '2026년 11월';
      if (!legacy.monthLabel) legacy.monthLabel = '2026년 11월 월별 손익';
      if (!legacy.status) legacy.status = '확정';
      var one = normalizeMonthlyPnLItem(legacy);
      if (one) return [one];
    }
    return [];
  }

  var profitMonthKey = null;   // 사용자가 ◀ ▶로 고른 월 key (없으면 최근 확정월)
  function pickProfitMonthIndex(list) {
    if (!list || !list.length) return -1;
    if (profitMonthKey) {
      for (var i = 0; i < list.length; i++) if (list[i].key === profitMonthKey) return i;
    }
    for (var j = list.length - 1; j >= 0; j--) {
      if (hasPnlFigures(list[j])) return j;
    }
    return list.length - 1;
  }

  function profitRow(label, value, tone, extra) {
    return '<div class="pnl-row' + (extra ? ' ' + extra : '') + '">' +
      '<span class="lbl">' + label + '</span>' +
      '<span class="val ' + (tone || '') + '">' + value + '</span>' +
    '</div>';
  }

  /* 2026-12처럼 아직 정산 전(매출·매입 집계 중)인 달 — 숫자를 지어내지 않고 예정 지출만 먼저 보여 준다. */
  function renderProfitPending(store, m) {
    var seg = $('profitModeSeg');
    if (seg) seg.hidden = true;
    var simple = isSimpleView();

    var netEl = $('netProfitDisplay');
    netEl.innerHTML = '집계 중';
    netEl.classList.remove('is-negative', 'is-positive');
    $('profitSub').textContent = '';   // v0.1.57: 히어로 아래 중복 설명 제거

    $('statVolume').textContent = '집계 중';
    $('statRevenue').textContent = '집계 중';
    $('statStock').textContent = '집계 중';
    var warEl = $('statWar');
    if (warEl) warEl.textContent = '—';

    var days = profitDays(m);
    $('dailySalesDays').textContent = days + '일 기준';
    $('statDailyDrums').textContent = '—';
    $('statDailySub').textContent = '순판매량 집계 중';

    var expSum = totalExpenses(store);
    var rowsHtml = '';
    rowsHtml += profitRow('유류 차익 합계', '집계 중', 'muted', 'sub');
    rowsHtml += profitRow('카드수수료 (' + esc(m.cardFeeNote || '1.5%') + ')', '집계 중', 'muted', 'sub');
    rowsHtml += profitRow('월 고정지출', '−' + fmt(expSum) + '원', 'neg', 'sub');
    (m.pendingExpenses || []).forEach(function (pe) {
      rowsHtml += profitRow('예정 지출 · ' + esc(pe.name), '−' + fmt(pe.amount) + '원', 'neg', 'sub');
      if (pe.note) rowsHtml += '<div class="pnl-note">' + esc(simple ? simpleViewText(pe.note) : pe.note) + '</div>';
    });
    rowsHtml += profitRow('월 순이익', '집계 중', 'muted', 'total');
    $('pnlRows').innerHTML = rowsHtml;

    var warNoteEl = $('warNote');
    if (warNoteEl) {
      warNoteEl.textContent = simple ? '' : ((m.status ? m.status + ' · ' : '') + '이 달의 전쟁지원금은 정산 후 확정돼요');
    }
    var fnEl = $('profitFootnote');
    if (fnEl) fnEl.textContent = simple ? simpleViewText(m.footnote || '') : (m.footnote || '');
  }

  

  function renderGonjiamPnl(store) {
    store = store || activeStore();
    var p = store.simplePnl || {};
    setCommaValue($('gpMargin'), Number(p.margin) || 0);
    setCommaValue($('gpCardFee'), Number(p.cardFee) || 0);
    setCommaValue($('gpOther'), Number(p.other) || 0);
    updateGonjiamPnl();
  }

  function updateGonjiamPnl() {
    var store = activeStore();
    var margin = numFrom('gpMargin');
    var fee = numFrom('gpCardFee');
    var other = numFrom('gpOther');
    store.simplePnl = { margin: margin, cardFee: fee, other: other };
    saveState();
    var pre = margin + other - fee;
    var after = Math.round(pre / 1.1);
    var exp = totalExpenses(store);
    var net = Math.round(after - exp);
    var preEl = $('gpPreVat'), afterEl = $('gpAfterVat'), expEl = $('gpExpense'), netEl = $('gpNet');
    if (preEl) { preEl.textContent = fmtSigned(pre) + '원'; preEl.classList.toggle('pos', pre >= 0); preEl.classList.toggle('neg', pre < 0); }
    if (afterEl) { afterEl.textContent = fmtSigned(after) + '원'; afterEl.classList.toggle('pos', after >= 0); afterEl.classList.toggle('neg', after < 0); }
    if (expEl) expEl.textContent = '−' + fmt(exp) + '원';
    if (netEl) {
      netEl.innerHTML = (net < 0 ? '−' : '+') + fmt(Math.abs(net)) + '<span class="unit">원</span>';
      netEl.classList.toggle('is-negative', net < 0);
      netEl.classList.toggle('is-positive', net >= 0);
    }
  }

  



  function renderGonjiamMonthlyPnl(store) {
    var card = $('gonjiamMonthlyPnlCard');
    if (!card) return;
    if (!isGonjiamStation()) { card.hidden = true; return; }
    store = store || activeStore();
    var list = Array.isArray(store.monthlyPnL) ? store.monthlyPnL.filter(function (m) {
      return m && /^\d{4}-\d{2}$/.test(String(m.key || '')) && m.marginTotal != null;
    }) : [];
    list.sort(function (a, b) { return a.key < b.key ? 1 : a.key > b.key ? -1 : 0; });
    var m = list[0];
    if (!m) { card.hidden = true; return; }
    card.hidden = false;

    var marginTotal = Number(m.marginTotal) || 0;
    var supply = Number(m.marginSupply) || 0;
    var inc = m.incentives && typeof m.incentives === 'object' ? m.incentives : null;
    var incItems = inc && Array.isArray(inc.items) ? inc.items : [];
    var incTotal = inc ? (Number(inc.total) || 0) : 0;
    var cardFee = (m.cardFee != null && isFinite(Number(m.cardFee))) ? Number(m.cardFee) : null;
    var afterFeeVat = cardFee != null ? (marginTotal - cardFee) : supply;
    var netBeforeFixed = cardFee != null
      ? (m.netProfit != null && isFinite(Number(m.netProfit)) ? Number(m.netProfit) : Math.round(afterFeeVat / 1.1))
      : supply;

    $('gmpTitle').textContent = '📊 ' + (m.monthLabel || (m.key + ' 유류 손익'));
    var subParts = [];
    if (m.basis) subParts.push(m.basis);
    if (m.volume != null) subParts.push((m.volumeLabel || 'e\u2011Biz 출하') + ' ' + fmt(m.volume) + ' L');
    $('gmpSub').textContent = subParts.join(' · ');
    if ($('gmpTag')) $('gmpTag').textContent = m.tag || '수급보고 정밀';

    if ($('gmpHeroLabel')) $('gmpHeroLabel').innerHTML = '지출 전 순이익 <em>(공급가 기준)</em>';
    var hero = $('gmpMargin');
    hero.innerHTML = (netBeforeFixed < 0 ? '−' : '+') + fmt(Math.abs(netBeforeFixed)) + '<span class="unit">원</span>';
    hero.classList.toggle('is-negative', netBeforeFixed < 0);
    $('gmpMarginSub').textContent = cardFee != null
      ? ('카드수수료 차감 후 · VAT 포함 ' + fmtSigned(afterFeeVat) + '원')
      : ('공급가 기준 ' + fmtSigned(supply) + '원');

    var bdEl = $('gmpBreakdown');
    if (bdEl) {
      var rows = '';
      rows += '<div class="pnl-row"><span class="lbl">유류 차익 <em>(VAT 포함)</em></span><span class="val ' + (marginTotal >= 0 ? 'pos' : 'neg') + '">' + fmtSigned(marginTotal) + '원</span></div>';
      if (cardFee != null) {
        rows += '<div class="pnl-row"><span class="lbl">카드수수료 <em>(1.5% 추정)</em></span><span class="val neg">' + fmtSigned(-cardFee) + '원</span></div>';
        if (m.cardFeeNote) rows += '<div class="pnl-note gmp-fee-note">' + esc(m.cardFeeNote) + '</div>';
        rows += '<div class="pnl-row sub"><span class="lbl">카드수수료 차감 후 <em>(VAT 포함)</em></span><span class="val ' + (afterFeeVat >= 0 ? 'pos' : 'neg') + '">' + fmtSigned(afterFeeVat) + '원</span></div>';
        rows += '<div class="pnl-row sub total"><span class="lbl">부가세 환산 (÷1.1)</span><span class="val ' + (netBeforeFixed >= 0 ? 'pos' : 'neg') + '">' + fmtSigned(netBeforeFixed) + '원</span></div>';
      }
      bdEl.innerHTML = rows;
    }
    if ($('gmpGuide')) $('gmpGuide').textContent = m.fixedCostNote || '임대료 · 인건비 등 고정지출은 빼지 않은 숫자예요. 고정지출을 빼면 최종 순이익이에요.';

    $('gmpRevenue').textContent = m.estRevenue != null ? fmt(m.estRevenue) + '원' : '—';
    var costVal = m.costAdjusted != null ? m.costAdjusted : m.purchaseTotal;
    $('gmpPurchase').textContent = costVal != null ? fmt(costVal) + '원' : '—';
    if ($('gmpPurchaseSub')) {
      $('gmpPurchaseSub').textContent = (m.stockAdj != null && m.purchaseTotal != null)
        ? ('매입 ' + fmt(m.purchaseTotal) + '원 + 재고보정 ' + fmtSigned(m.stockAdj) + '원')
        : '';
    }
    $('gmpVolume').textContent = m.volume != null ? fmt(m.volume) + ' L' : '—';
    if ($('gmpVolumeSub')) {
      $('gmpVolumeSub').textContent = m.inboundVolume != null ? ('입하 ' + fmt(m.inboundVolume) + ' L · e\u2011Biz 일치') : '';
    }
    if ($('gmpPerLiter')) $('gmpPerLiter').textContent = m.marginPerLiter != null ? Number(m.marginPerLiter).toFixed(2) + '원/L' : '—';

    var fuelsEl = $('gmpFuels');
    if (fuelsEl) {
      fuelsEl.innerHTML = (m.fuels || []).map(function (f) {
        var fu = FUELS[f.fuel] || FUELS.diesel;
        var amt = Number(f.margin) || 0;
        return '<div class="gmp-fuel">' +
          '<div class="gmp-fuel-top">' +
            '<span class="gmp-fuel-name"><span class="fuel-dot ' + fu.className + '"></span>' + esc(shortFuelLabel(f.label)) + '</span>' +
            '<strong class="gmp-fuel-margin ' + (amt >= 0 ? 'pos' : 'neg') + '">' + fmtSigned(amt) + '원</strong>' +
          '</div>' +
          '<div class="gmp-fuel-sub">' + (f.perLiter != null
            ? ('판매 ' + fmt(f.volume) + ' L · ' + Number(f.perLiter).toFixed(2) + '원/L')
            : (fmt(f.volume) + ' L × ' + fmt(f.price) + '원/L')) + '</div>' +
        '</div>';
      }).join('');
    }

    var incSection = $('gmpIncSection');
    var incEl = $('gmpIncentives');
    var showInc = !!(inc && incItems.length);
    if (incSection) incSection.hidden = !showInc;
    if (incEl && showInc) {
      incEl.innerHTML = incItems.map(function (it) {
        return '<div class="gmp-inc-row"><span>' + esc(it.name) + '</span><strong>+' + fmt(it.amount) + '원</strong></div>';
      }).join('');
    }
    if ($('gmpIncTotal')) $('gmpIncTotal').textContent = '+' + fmt(incTotal) + '원';
    
    var salesInc = (m.salesIncentive != null && isFinite(Number(m.salesIncentive))) ? Number(m.salesIncentive) : 0;
    var combinedBox = document.querySelector('#gonjiamMonthlyPnlCard .gmp-combined');
    var showCombined = !!(showInc && cardFee != null && salesInc > 0);
    if (combinedBox) combinedBox.hidden = !showCombined;
    if (showCombined) {
      var withSales = (m.netProfitWithSalesIncentive != null && isFinite(Number(m.netProfitWithSalesIncentive)))
        ? Number(m.netProfitWithSalesIncentive)
        : Math.round((marginTotal + salesInc - cardFee) / 1.1);
      var withAll = (m.netProfitWithAllIncentives != null && isFinite(Number(m.netProfitWithAllIncentives)))
        ? Number(m.netProfitWithAllIncentives)
        : Math.round((marginTotal + incTotal - cardFee) / 1.1);
      if ($('gmpCombined')) $('gmpCombined').textContent = fmtSigned(withSales) + '원';
      if ($('gmpCombinedFormula')) {
        $('gmpCombinedFormula').textContent = '지출 전 순이익 ' + fmt(netBeforeFixed) + '원 + 판매장려금 ' + fmt(salesInc) + '원 ÷ 1.1' +
          (incTotal > salesInc ? ' · 전체 장려금 포함하면 ' + fmtSigned(withAll) + '원' : '');
      }
    }
    var fnEl = $('gmpFootnote');
    if (fnEl) {
      var fn = m.footnote || '';
      if (inc && inc.note) fn += (fn ? ' · ' : '') + inc.note;
      fnEl.textContent = fn;
    }
  }

  function renderProfit(store) {
    store = store || activeStore();
    if (isGonjiamStation()) {
      // v0.1.43: 곤지암 업장이 활성이면(gonjiam.html · 대표님 앱 스위처 · ?mode=s 스위처) 돌고래 POS 손익 대신 곤지암 손익 카드
      if (!isGonjiamOpsMode()) renderGonjiamPnl(store);
      // v0.1.61: 11월 단일 유류 손익 카드는 📊 2026년 월별 손익 카드(#pnlHistCard)로 통합 — 숨김 유지
      var gmpCard = $('gonjiamMonthlyPnlCard');
      if (gmpCard) gmpCard.hidden = true;
      return;
    }
    var list = monthlyListFor(store);
    var idx = pickProfitMonthIndex(list);
    var m = idx >= 0 ? list[idx] : null;
    var body = $('profitBody');
    var empty = $('profitEmpty');
    var seg = $('profitModeSeg');
    var nav = $('profitMonthNav');

    if (!m) {
      $('profitMonthLabel').textContent = '월별 손익';
      seg.hidden = true;
      body.hidden = true;
      empty.hidden = false;
      if (nav) nav.hidden = true;
      return;
    }
    empty.hidden = true;
    body.hidden = false;
    if (nav) nav.hidden = false;

    if ($('profitMonthNavLabel')) $('profitMonthNavLabel').textContent = m.shortLabel || m.key;
    if ($('profitPrevBtn')) $('profitPrevBtn').disabled = idx <= 0;
    if ($('profitNextBtn')) $('profitNextBtn').disabled = idx >= list.length - 1;
    $('profitMonthLabel').textContent = m.monthLabel || '월별 손익';
    if ($('profitStatusLine')) {
      var statusText = m.status || (hasPnlFigures(m) ? '확정' : '정산 예정');
      $('profitStatusLine').textContent = statusText;
      $('profitStatusLine').classList.toggle('is-pending', !hasPnlFigures(m));
    }
    if ($('profitStatusNote')) $('profitStatusNote').textContent = m.statusNote || '';

    if (!hasPnlFigures(m)) {
      renderProfitPending(store, m);
      return;
    }
    seg.hidden = false;

    var mode = store.profitMode === 'opinet' ? 'opinet' : 'pos';
    seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });

    var base = (mode === 'opinet' && m.opinet && m.opinet.margin != null) ? m.opinet : m.pos;
    var simple = isSimpleView();
    var expSum = totalExpenses(store);
    var incentive = Number(m.incentive) || 0;
    var cardFee = Number(m.cardFee) || 0;
    var preVat = base.margin + incentive - cardFee;
    var afterVat = Math.round(preVat / 1.1);
    var net = Math.round(afterVat - expSum);

    var netEl = $('netProfitDisplay');
    netEl.innerHTML = (net < 0 ? '−' : '+') + fmt(Math.abs(net)) + '<span class="unit">원</span>';
    netEl.classList.toggle('is-negative', net < 0);
    netEl.classList.toggle('is-positive', net >= 0);
    $('profitSub').textContent = '';   // v0.1.57: 히어로 아래 중복 설명 제거 (순매출·재고 보정은 아래 지표 카드에 표시)

    $('statVolume').textContent = m.volume != null ? fmt(m.volume) + ' L' : '—';
    $('statRevenue').textContent = m.revenue != null ? (m.revenue / 100000000).toFixed(2) + '억' : '—';
    $('statStock').textContent = m.stockDrop != null ? fmt(m.stockDrop) + ' L' : '—';
    var warEl = $('statWar');
    if (warEl) {
      warEl.textContent = m.warSupport != null
        ? Math.round(m.warSupport / 10000).toLocaleString('ko-KR') + '만'
        : '—';
    }

    // 일평균 판매 드럼 (1드럼 = 200L)
    var vol = m.volume != null ? Number(m.volume) : 0;
    var days = profitDays(m);
    var monthDrums = vol / 200;
    $('dailySalesDays').textContent = days + '일 기준';
    if (vol > 0) {
      $('statDailyDrums').textContent = fmt1(monthDrums / days) + ' 드럼';
      $('statDailySub').textContent = fmt(vol / days) + ' L · 월 ' + fmt1(monthDrums) + '드럼';
    } else {
      $('statDailyDrums').textContent = '—';
      $('statDailySub').textContent = '순판매량 데이터 없음';
    }

    var rowsHtml = '';
    if (simple) {
      // 전용 보기: '장려금' 성격의 줄은 그리지 않고 유류 차익·기타 수익 합계 한 줄로 합쳐 보여 준다 (합계·순이익 숫자는 그대로).
      rowsHtml += profitRow('유류 차익 · 기타 수익 합계', fmtSigned(base.margin + incentive) + '원', (base.margin + incentive) >= 0 ? 'pos' : 'neg');
    } else {
      rowsHtml += profitRow('유류 차익 합계', fmtSigned(base.margin) + '원', base.margin >= 0 ? 'pos' : 'neg');
      rowsHtml += profitRow('판매장려금 (당월 발생)', fmtSigned(incentive) + '원', incentive >= 0 ? 'pos' : 'neg');
    }
    rowsHtml +=
      profitRow('카드수수료 (' + esc(m.cardFeeNote || '1.5%') + ')', fmtSigned(-cardFee) + '원', 'neg') +
      profitRow('차감 전 합계', fmtSigned(preVat) + '원', preVat >= 0 ? 'pos' : 'neg', 'sub') +
      profitRow('부가세 환산 (÷ 1.1)', fmtSigned(afterVat) + '원', afterVat >= 0 ? 'pos' : 'neg', 'sub') +
      profitRow('월 고정지출', '−' + fmt(expSum) + '원', 'neg', 'sub');
    (m.pendingExpenses || []).forEach(function (pe) {
      rowsHtml += profitRow('예정 지출 · ' + esc(pe.name), '−' + fmt(pe.amount) + '원', 'neg', 'sub');
      if (pe.note) rowsHtml += '<div class="pnl-note">' + esc(simple ? simpleViewText(pe.note) : pe.note) + '</div>';
    });
    rowsHtml += profitRow('월 순이익', (net < 0 ? '−' : '+') + fmt(Math.abs(net)) + '원', net >= 0 ? 'pos' : 'neg', 'total');
    $('pnlRows').innerHTML = rowsHtml;

    var warNoteEl = $('warNote');
    if (warNoteEl) {
      var wn = (m.warSupport != null ? (m.warBasis || '') : '정산 후 확정') +
        ' · 캐시백 ' + fmt(m.cashback || 0) + '원';
      warNoteEl.textContent = simple ? simpleViewText(wn) : wn;
    }
    var fnEl = $('profitFootnote');
    if (fnEl) fnEl.textContent = simple ? simpleViewText(m.footnote || '') : (m.footnote || '');
  }

  function renderExpenses(store) {
    store = store || activeStore();
    var list = $('expenseList');
    if (!store.expenses || !store.expenses.length) {
      list.innerHTML = '<p class="quiet">지출 항목이 없어요. "＋ 항목 추가"로 추가해 보세요.</p>';
    } else {
      list.innerHTML = store.expenses.map(function (e, i) {
        return '<div class="expense-row" data-idx="' + i + '">' +
          '<input class="expense-name" type="text" value="' + esc(e.name) + '" aria-label="지출 항목 이름" maxlength="30">' +
          '<input class="expense-amount" type="text" inputmode="numeric" autocomplete="off" value="' + esc(withCommas(Number(e.amount) || 0)) + '" aria-label="' + esc(e.name) + ' 금액 (원)">' +
          '<button class="expense-del" type="button" aria-label="' + esc(e.name) + ' 삭제">✕</button>' +
        '</div>';
      }).join('');
    }
    $('expenseTotal').textContent = fmt(totalExpenses(store)) + '원';
  }

  /* ------------------------------------------------------------------ */
  /* 설정 탭: 주문 규칙 · 시간 (v0.1.23 규칙·시간 탭을 설정 탭 안으로 이동 · v0.1.64 설정 화면에서는 카드 제거, 계산용 값만 유지)       */
  /* ------------------------------------------------------------------ */
  function populateRules(store) {
    // v0.1.64: 설정 탭의 '자동주문 규칙' 카드 제거 — 입력칸이 없으면 건너뛴다 (store.rules 계산값은 그대로)
    if (!$('ruleMainMin')) return;
    var r = store.rules;
    $('ruleMainMin').value = r.mainMin;
    $('ruleBaseDiesel').value = r.baseDiesel;
    $('ruleBaseGasoline').value = r.baseGasoline;
    $('rulePremiumMin').value = r.premiumMin;
    $('rulePremiumDrums').value = String(r.premiumDrums);
    $('ruleKeroseneMin').value = r.keroseneMin;
    $('ruleKeroseneSet').value = r.keroseneSet === 'set' ? 'set' : 'report';
    $('ruleWeekendPre').checked = !!r.weekendPre;
    $('ruleDropMode').value = r.dropMode === 'base' ? 'base' : 'min';
  }

  function populateSettings(store) {
    // v0.1.64: 설정 탭의 '업장 시간 설정' 카드 제거 — 입력칸이 없으면 건너뛴다 (store.settings 값은 그대로)
    if (!$('setCutoff')) return;
    var s = store.settings;
    $('setCutoff').value = s.cutoff;
    $('setArrival').value = s.arrival;
    $('setChecks').value = s.checks;
    $('setPriceAm').value = s.priceAm;
    $('setPricePm').value = s.pricePm;
  }

  function renderTimeline(store) {
    // v0.1.64: 설정 탭의 '매일 자동 스케줄' 카드 제거 — 타임라인 컨테이너가 없으면 건너뛴다
    if (!$('timelineDaily')) return;
    store = store || activeStore();
    var s = store.settings;
    var daily = [];
    var checks = parseTimes(s.checks);
    var checkDesc = {
      '05:00': { title: '하이레벨 야간 재고 확인', desc: '밤사이 재고 · 야간 출고 점검' },
      '07:00': { title: '입고 검증', desc: '실출하량 · 탱크 실측 대조' },
      '11:00': { title: '재고 확인 + e-Biz 일일 주문 판단', desc: '하한 미달 유종 주문안 · 승인 후 실행' },
      '14:00': { title: '재고 확인 + 일일 출고 계산·보고', desc: '24시간 순출고 · 잔여일수 계산' }
    };
    checks.forEach(function (t) {
      var info = checkDesc[t] || { title: '하이레벨 재고 확인', desc: '탱크별 재고 확인' };
      daily.push({ time: t, title: info.title, desc: info.desc });
    });
    daily.push({ time: s.arrival, title: '주문분 입고', desc: '승인 주문 도착 · 실출하량 대조' });
    daily.push({ time: s.priceAm, title: '오피넷 오전 유가 모니터링', desc: '우리 가격 · 인근 5곳 비교' });
    daily.push({ time: '10:42', title: '주유소 메일함 확인', desc: 'S-OIL · 거래처 메일 확인' });
    daily.push({ time: s.pricePm, title: '오피넷 오후 유가 모니터링', desc: '오후 유가 변동 · 내일 예고' });
    daily.push({ time: s.cutoff, title: 'e-Biz 주문 마감', desc: '승인된 주문안만 이 시각 전 제출' });
    daily.sort(function (a, b) { return toMinutes(a.time) - toMinutes(b.time); });

    function tl(items) {
      return items.map(function (it) {
        return '<div class="tl-item">' +
          '<div class="tl-time">' + esc(it.time) + '</div>' +
          '<div class="tl-body"><div class="tl-title">' + esc(it.title) + '</div><div class="tl-desc">' + esc(it.desc) + '</div></div>' +
        '</div>';
      }).join('');
    }

    $('timelineDaily').innerHTML = tl(daily);
    $('timelinePeriodic').innerHTML = tl([
      { time: '월 10:00', title: '주간 수급보고 (oilreport)', desc: '전주 실적 · 일요일 마감 기준' },
      { time: '매월 7일', title: '월별 손익 정산', desc: '전월 POS 실측 · 고정지출 반영' },
      { time: '14·25·29·30일', title: '급여일', desc: '직원 급여 · 주말이면 직전 평일' },
      { time: '25일 전후', title: '최고가격제 차수 전환 확인', desc: '차수 전환 기준 주문 물량 조절' }
    ]);
  }

  /* ------------------------------------------------------------------ */
  /* 업장 목록 / 전환 / 추가                                              */
  /* ------------------------------------------------------------------ */
  function renderStoreList() {
    var list = $('storeList');
    list.innerHTML = state.stores.map(function (s) {
      var active = s.id === state.activeStoreId;
      var removable = DEFAULT_IDS.indexOf(s.id) === -1;
      return '<div class="store-item' + (active ? ' is-active' : '') + '">' +
        '<button class="store-item-main" type="button" data-store="' + esc(s.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          '<div class="store-item-name">' + esc(s.name) +
            '<span class="store-tag' + (s.mode === 'live' ? ' is-live' : '') + '">' + (s.mode === 'live' ? '실측' : '템플릿') + '</span>' +
          '</div>' +
          '<div class="store-item-meta">' + (s.region ? esc(s.region) + ' · ' : '') + '탱크 ' + s.tanks.length + '개 · ' +
            (s.mode === 'live' ? esc(s.updated) + ' 기준' : '직접 입력 가능') + '</div>' +
        '</button>' +
        (active ? '<span class="store-item-check" aria-label="현재 업장">✓</span>' : '') +
        (removable ? '<button class="store-item-del" type="button" data-del-store="' + esc(s.id) + '" aria-label="' + esc(s.name) + ' 삭제">삭제</button>' : '') +
      '</div>';
    }).join('');
  }

  function switchStore(id) {
    var target = state.stores.filter(function (s) { return s.id === id; })[0];
    if (!target) return;
    state.activeStoreId = id;
    // v0.1.43: 업장 시트에서 기본 두 지점을 고를 때도 헤더 스위처 기억값을 맞춘다 (다른 업장은 기억값 해제)
    try {
      if (id === 'dolgorae' || id === 'gonjiam') localStorage.setItem(STATION_PREF_KEY, id);
      else localStorage.removeItem(STATION_PREF_KEY);
    } catch (err) { /* ignore */ }
    saveState();
    renderStore();
    syncReportNoticeModal();
    syncPriceAdviceModal();
    pnlRelock();
    closeModal('storeSheet');
    toast(target.name + ' 업장으로 전환했어요');
    chatOnStationChanged();   // v0.1.49: 업장을 바꾸면 그 지점의 업무지시 목록·안 읽은 답글 배지로 갱신
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 곤지암 선택 시: 곤지암 업장 데이터(gonjiam 섹션) 렌더, 돌고래 POS 손익· */
  /*     규칙 설정 숨김, 전쟁지원금 문구 숨김, 튜토리얼 미노출                  */
  /*   - gonjiam.html(STATION_LOCK)은 기존 body.gonjiam-mode 그대로 유지       */
  /* ------------------------------------------------------------------ */
  var EXPENSE_FOOTNOTE_FULL = '순이익 = (유류 차익 + 판매장려금 − 카드수수료) ÷ 1.1 − 월 고정지출. 지출은 ÷1.1 하지 않고 그대로 차감해요.';
  var EXPENSE_FOOTNOTE_SIMPLE = '순이익 = (유류 차익 · 기타 수익 − 카드수수료) ÷ 1.1 − 월 고정지출. 지출은 ÷1.1 하지 않고 그대로 차감해요.';

  function applyStationUi() {
    if (isGonjiamMode()) return;
    var gon = currentStationId() === 'gonjiam';
    if (document.body) document.body.classList.toggle('station-gonjiam', gon);
    // v0.1.61: 곤지암 11월 단일 유류 손익 카드(#gonjiamMonthlyPnlCard)는 📊 2026년 월별 손익 카드로 통합 — 항상 숨김
    var gmp = $('gonjiamMonthlyPnlCard');
    if (gmp) gmp.hidden = true;
    // 대표님 앱·?mode=s 에서 보여 줄 곤지암 손익 카드는 간이 손익(#gonjiamPnlCard) 하나
    var gpnl = $('gonjiamPnlCard');
    if (gpnl) gpnl.hidden = !gon;
    var expFn = $('expenseFootnote');
    if (expFn) expFn.textContent = (gon || isSimpleView()) ? EXPENSE_FOOTNOTE_SIMPLE : EXPENSE_FOOTNOTE_FULL;
    applyPosTabVisibility();   // v0.1.116: 곤지암 전환·?mode=ops 면 하단 POS 탭 버튼 숨김(4탭 유지)
  }

  function renderStationSwitch() {
    var sw = $('stationSwitch');
    if (!sw) return;
    if (isGonjiamMode()) { sw.hidden = true; return; }
    sw.hidden = false;
    var cur = currentStationId();
    Array.prototype.forEach.call(sw.querySelectorAll('button[data-station]'), function (b) {
      var on = b.getAttribute('data-station') === cur;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setActiveStation(id) {
    if (isGonjiamMode()) return;
    if (id !== 'dolgorae' && id !== 'gonjiam') return;
    if (!state.stores.some(function (s) { return s.id === id; })) return;
    try { localStorage.setItem(STATION_PREF_KEY, id); } catch (err) { /* ignore */ }
    if (state.activeStoreId === id) { renderStationSwitch(); return; }
    state.activeStoreId = id;
    saveState();
    renderStore();
    syncReportNoticeModal();
    syncPriceAdviceModal();
    pnlRelock();
    toast(id === 'gonjiam' ? '곤지암셀프로 전환했어요' : '돌고래주유소로 전환했어요');
    chatOnStationChanged();   // v0.1.49: 지점을 바꾸면 그 지점의 업무지시 목록·안 읽은 답글 배지로 갱신
  }

  function createTemplateStore(name, region, kind, template) {
    var tanks;
    if (template === '4') {
      tanks = [
        { id: 'T1', label: '경유', fuel: 'diesel', role: 'dieselMain', vol: 0, cap: 30000 },
        { id: 'T2', label: '휘발유', fuel: 'gasoline', role: 'gasMain', vol: 0, cap: 30000 },
        { id: 'T3', label: '고급', fuel: 'premium', role: 'premium', vol: 0, cap: 20000 },
        { id: 'T4', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 0, cap: 10000 }
      ];
    } else {
      tanks = [
        { id: 'T1', label: '경유주', fuel: 'diesel', role: 'dieselMain', vol: 0, cap: 50000 },
        { id: 'T2', label: '휘발주', fuel: 'gasoline', role: 'gasMain', vol: 0, cap: 50000 },
        { id: 'T3', label: '고급', fuel: 'premium', role: 'premium', vol: 0, cap: 50000 },
        { id: 'T4', label: '경유보', fuel: 'diesel', role: 'aux', vol: 0, cap: 50000 },
        { id: 'T5', label: '휘발', fuel: 'gasoline', role: 'aux', vol: 0, cap: 50000 },
        { id: 'T6', label: '경유', fuel: 'diesel', role: 'aux', vol: 0, cap: 50000 },
        { id: 'T7', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 0, cap: 50000 }
      ];
    }
    return {
      id: 'store-' + Date.now(),
      name: name,
      region: region || '',
      kind: kind || '일반',
      mode: 'template',
      updated: '직접 입력',
      tanks: tanks,
      dailyAvg: null,
      prices: { updated: '미입력', rows: [{ name: name, mine: true, gasoline: null, diesel: null, premium: null }] },
      connections: [
        { icon: '🛢️', name: '탱크몬 (하이레벨)', desc: '연결하면 탱크 구성을 자동 인식해요', status: '미연결', ok: false },
        { icon: '🧾', name: 'S-OIL e-Biz', desc: '연결하면 여신 한도·주문을 읽어와요', status: '미연결', ok: false },
        { icon: '📋', name: 'oilreport 수급보고', desc: '연결하면 주간 보고를 자동화해요', status: '미연결', ok: false }
      ],
      settings: { cutoff: '18:00', arrival: '06:00', checks: '05:00, 07:00, 11:00, 14:00', priceAm: '09:12', pricePm: '18:12' },
      rules: { mainMin: 6000, baseDiesel: 28000, baseGasoline: 28000, premiumMin: 3000, premiumDrums: 80, keroseneMin: 2000, keroseneSet: 'set', weekendPre: true, dropMode: 'min' },
      deposit: { creditLimit: 0, arBalance: 0, waitAmount: 0 },
      expenses: [{ name: '임대료', amount: 0 }, { name: '인건비', amount: 0 }],
      profitMode: 'pos',
      profit: null,
      recentOrders: []
    };
  }

  /* ------------------------------------------------------------------ */
  /* 전체 렌더링                                                          */
  /* ------------------------------------------------------------------ */
  function renderStore() {
    var store = activeStore();
    applyStationUi();
    renderStationSwitch();
    document.title = (isGonjiamMode() ? '김소장 AI 곤지암 · ' : '김소장 AI · ') + store.name;
    renderStationSubtitle(store);
    if (!isGonjiamMode()) {
      populateRules(store);
      populateSettings(store);
    }
    populateDeposit(store);
    applyTheme();
    renderTanks(store);
    renderFuelSummary(store);
    renderIntradaySales(store);
    renderSales(store);
    renderAwards(store);   // v0.1.101: 🏆 판매 어워드 (돌고래·곤지암 양 지점 공통)
    renderPrices(store);
    renderPriceAdviceEntry();
    renderConnections(store);
    renderRecentOrders(store);
    renderProfit(store);
    renderExpenses(store);
    updateDeposit();
    if (!isGonjiamMode()) renderTimeline(store);
    renderStoreList();
    renderSyncStatus();
    $('appVersion').textContent = APP_VERSION;
    renderServerBanners();
    renderReportHistoryCard();
    renderMarketSignal();
    renderLiveMargin();   // v0.1.70: 💰 실시간 추정 마진 (대표 모드 · PIN 해제 전용)
    renderPnlHistory();
    renderPosTab();      // v0.1.116: 🧾 POS 전용 탭 (돌고래 · PIN 토큰 있을 때만)
  }

  /* ------------------------------------------------------------------ */
  /* 이벤트 바인딩                                                        */
  /* ------------------------------------------------------------------ */
  // v0.1.85: 업장 배너는 정적 배너 — 배너 클릭으로 업장 선택 시트(#storeSheet)를 여는 동작 제거
  //   (업장 전환은 바로 위 상단 헤더 [돌고래 | 곤지암] 토글 #stationSwitch 가 담당)

  // v0.1.43: 상단 헤더 지점 전환 스위처 (돌고래 | 곤지암) — index.html · ?mode=s 에서만 노출
  if ($('stationSwitch')) {
    $('stationSwitch').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-station]') : null;
      if (!b) return;
      setActiveStation(b.getAttribute('data-station'));
    });
  }
  $('storeList').addEventListener('click', function (e) {
    var del = e.target.closest('[data-del-store]');
    if (del) {
      var id = del.getAttribute('data-del-store');
      var target = state.stores.filter(function (s) { return s.id === id; })[0];
      if (!target) return;
      if (!window.confirm("'" + target.name + "' 업장을 삭제할까요?\n이 기기에 저장된 설정도 함께 지워져요.")) return;
      state.stores = state.stores.filter(function (s) { return s.id !== id; });
      if (state.activeStoreId === id) state.activeStoreId = state.stores[0].id;
      saveState();
      renderStore();
      toast('업장을 삭제했어요');
      return;
    }
    var main = e.target.closest('[data-store]');
    if (main) switchStore(main.getAttribute('data-store'));
  });

  // 새 주유소 추가 / 사전예약 모달
  $('addStoreBtn').addEventListener('click', function () {
    closeModal('storeSheet');
    setStoreModalMode('add');
    openModal('storeModal');
  });
  function setStoreModalMode(mode) {
    $('storeModalMode').querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });
    $('addStoreForm').hidden = mode !== 'add';
    $('reserveForm').hidden = mode !== 'reserve';
    $('storeModalTitle').textContent = mode === 'add' ? '새 주유소 추가' : '출시 사전예약';
  }
  $('storeModalMode').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-mode]');
    if (b) setStoreModalMode(b.dataset.mode);
  });
  $('addStoreForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('addName').value.trim();
    if (!name) { toast('업장명을 입력해 주세요'); $('addName').focus(); return; }
    var store = createTemplateStore(name, $('addRegion').value.trim(), $('addKind').value, $('addTemplate').value);
    state.stores.push(store);
    state.activeStoreId = store.id;
    saveState();
    $('addName').value = ''; $('addRegion').value = '';
    closeModal('storeModal');
    renderStore();
    toast(name + ' 업장을 추가했어요');
  });
  $('reserveForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('resName').value.trim();
    if (!name) { toast('업장명을 입력해 주세요'); $('resName').focus(); return; }
    state.reservations.push({
      name: name,
      owner: $('resOwner').value.trim(),
      contact: $('resContact').value.trim(),
      region: $('resRegion').value.trim(),
      memo: $('resMemo').value.trim(),
      createdAt: new Date().toISOString()
    });
    saveState();
    $('resName').value = ''; $('resOwner').value = ''; $('resContact').value = ''; $('resRegion').value = ''; $('resMemo').value = '';
    closeModal('storeModal');
    toast('사전예약이 이 기기에 저장되었어요');
  });

  // 탱크 재고 입력 모달 (v0.1.57: 화면의 '재고 입력' 버튼 제거 — 버튼이 있을 때만 바인딩)
  if ($('openTankEditBtn')) $('openTankEditBtn').addEventListener('click', function () {
    var store = activeStore();
    $('tankModalTitle').textContent = store.name + ' · 탱크 재고 입력';
    $('tankModalDesc').textContent = '탱크별 현재고(L)를 입력하세요. 변경값은 이 기기에만 저장돼요.';
    $('tankEditList').innerHTML = store.tanks.map(function (t, i) {
      return '<div class="tank-edit-row" data-idx="' + i + '">' +
        '<div class="tank-edit-info"><div class="tank-edit-name">' + esc(t.id) + ' · ' + esc(tankLabelShort(t.label)) + '</div>' +
        '<div class="tank-edit-sub">용량 ' + fmt(t.cap) + ' L</div></div>' +
        '<input class="inp" type="number" inputmode="numeric" min="0" max="' + Number(t.cap) + '" step="10" value="' + (Number(t.vol) || 0) + '" aria-label="' + esc(t.id + ' ' + tankLabelShort(t.label) + ' 재고') + '">' +
      '</div>';
    }).join('');
    openModal('tankModal');
  });
  $('tankEditSave').addEventListener('click', function () {
    var store = activeStore();
    var inputs = $('tankEditList').querySelectorAll('input');
    inputs.forEach(function (inp, i) {
      var val = Number(inp.value);
      if (!Number.isFinite(val) || val < 0) val = 0;
      store.tanks[i].vol = Math.round(val);
    });
    if (store.mode === 'template') store.updated = '직접 입력';
    if (isGonjiamMode()) {
      // v0.1.36: 곤지암에서 직접 고친 재고는 이후 live.json 동기화가 덮어쓰지 않게 표시
      var now = new Date();
      store.manualAt = now.toISOString();
      store.updated = pad2(now.getMonth() + 1) + '/' + pad2(now.getDate()) + ' ' + fmtClock(now);
    }
    saveState();
    closeModal('tankModal');
    renderTanks(store);
    renderFuelSummary(store);
    renderStationSubtitle(store);
    toast('탱크 재고를 저장했어요');
  });

  // 금액 입력칸 천 단위 콤마 포맷 바인딩 (입금액 계산기·고정지출)
  $('depAr').dataset.allowNegative = '1';
  ['depCreditLimit', 'depAr', 'depWait'
  ].forEach(function (id) { bindCommaInput($(id)); });

  // v0.1.36: 곤지암 간이 손익 입력 (유류 차익·카드수수료·기타 수익)
  ['gpMargin', 'gpCardFee', 'gpOther'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    bindCommaInput(el);
    el.addEventListener('input', updateGonjiamPnl);
  });

  // 자동주문 규칙
  function bindRule(id, key, isNumber, isSelect) {
    var el = $(id);
    if (!el) return;   // v0.1.64: 자동주문 규칙 카드 제거로 입력칸이 없음 → 바인딩 생략
    var evt = isSelect ? 'change' : 'input';
    el.addEventListener(evt, function () {
      var store = activeStore();
      store.rules[key] = isNumber ? Math.max(0, Number(el.value) || 0) : el.value;
      saveState();
      renderTanks(store);
    });
  }
  bindRule('ruleMainMin', 'mainMin', true, false);
  bindRule('ruleBaseDiesel', 'baseDiesel', true, false);
  bindRule('ruleBaseGasoline', 'baseGasoline', true, false);
  bindRule('rulePremiumMin', 'premiumMin', true, false);
  bindRule('rulePremiumDrums', 'premiumDrums', true, true);
  bindRule('ruleKeroseneMin', 'keroseneMin', true, false);
  bindRule('ruleKeroseneSet', 'keroseneSet', false, true);
  bindRule('ruleDropMode', 'dropMode', false, true);
  if ($('ruleWeekendPre')) $('ruleWeekendPre').addEventListener('change', function () {
    var store = activeStore();
    store.rules.weekendPre = $('ruleWeekendPre').checked;
    saveState();
  });

  // 입금액 계산기
  ['depCreditLimit', 'depAr', 'depWait'].forEach(function (id) {
    $(id).addEventListener('input', updateDeposit);
  });

  // 일일 판매량 추이 유종 필터 (현황 카드 · 전체 보기 모달 공용)
  ['salesFilter', 'salesAllFilter'].forEach(function (id) {
    var host = $(id);
    if (!host) return;
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-fuel]');
      if (!b) return;
      salesFilter = b.getAttribute('data-fuel') || 'total';
      renderSales(activeStore());
    });
  });

  // v0.1.28: '전체 보기 ›' — 전체 기간 일일 판매량 모달
  if ($('salesAllBtn')) {
    $('salesAllBtn').addEventListener('click', function () {
      renderSalesAll(activeStore());
      openModal('salesAllModal');
    });
  }

  // 손익 모드 전환
  $('profitModeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-mode]');
    if (!b) return;
    var store = activeStore();
    if (!monthlyListFor(store).length) return;
    store.profitMode = b.dataset.mode;
    saveState();
    renderProfit(store);
  });

  // v0.1.28: 월별 손익 넘겨보기 (◀ 2026년 11월 ▶)
  function shiftProfitMonth(delta) {
    var store = activeStore();
    var list = monthlyListFor(store);
    if (!list.length) return;
    var idx = pickProfitMonthIndex(list);
    var next = idx + delta;
    if (next < 0 || next >= list.length) return;
    profitMonthKey = list[next].key;
    renderProfit(store);
    var nav = $('profitMonthNav');
    if (nav && nav.scrollIntoView) { try { nav.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) { /* ignore */ } }
  }
  if ($('profitPrevBtn')) $('profitPrevBtn').addEventListener('click', function () { shiftProfitMonth(-1); });
  if ($('profitNextBtn')) $('profitNextBtn').addEventListener('click', function () { shiftProfitMonth(1); });


  /* ------------------------------------------------------------------ */
  
  /*   돌고래·곤지암 각 지점 데이터만 표시 · ?mode=ops 운영자 화면에서는 요청 자체를 하지 않는다 */
  /* ------------------------------------------------------------------ */
  var pnlHistory = { ok: false, data: null };
  var pnlHistMonthKey = null;

  function pnlHistStationKey() { return isGonjiamStation() ? 'gonjiam' : 'dolgorae'; }

  function pnlHistList() {
    var data = pnlHistory.data;
    if (!data) return [];
    var arr = data[pnlHistStationKey()];
    return Array.isArray(arr) ? arr.slice().sort(function (a, b) { return String(a.key) < String(b.key) ? -1 : 1; }) : [];
  }

  function pnlFetchHistory() {
    if (isGonjiamOpsMode() || !pnlTokenValid()) return Promise.resolve(false);
    return fetch(PNL_API_HISTORY, { cache: 'no-store', headers: pnlAuthHeaders() }).then(function (res) {
      if (res && res.status === 401) { pnlOnAuthLost(); return false; }
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      return res.json().then(function (data) {
        if (!data || !Array.isArray(data.gonjiam) || (!isGonjiamMode() && !Array.isArray(data.dolgorae))) throw new Error('bad data');   /* v0.1.113: 곤지암 응답은 곤지암 데이터만 */
        pnlHistory.data = data; pnlHistory.ok = true;   /* 메모리에만 보관 — localStorage 저장 안 함 */
        renderPnlHistory();
        return true;
      });
    }).catch(function () { return false; });
  }

  function pnlFetchLive() {
    if (isGonjiamOpsMode() || !pnlTokenValid()) return Promise.resolve(false);
    return fetch(PNL_API_LIVE, { cache: 'no-store', headers: pnlAuthHeaders() }).then(function (res) {
      if (res && res.status === 401) { pnlOnAuthLost(); return false; }
      if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'error'));
      return res.json().then(function (data) {
        if (data && data.ok) { pnlLiveData = data; pnlApplyPrivateLive(data); return true; }
        return false;
      });
    }).catch(function () { return false; });
  }

  /* ------------------------------------------------------------------ */
  /* v0.1.116: 🧾 돌고래 POS 전용 탭 — 비공개 Worker /api/pos-summary       */
  /*   - 후방포스 마감 데이터(실시간 아님) · 월 실매출 · 결제 수단 비중 ·     */
  /*     유종별 판매량 · 카드사·제휴 결제 · 외상 거래처·세금계산서 5개 카드   */
  /*   - 손익 PIN 잠금(7일 pn_ 토큰)과 같은 세션 공유 — 잠금이면 안내 카드만  */
  /*   - 곤지암(어머님 토큰/스위처)·?mode=ops 에서는 탭 숨김 + 요청 0건        */
  /*   - 금액·거래처는 메모리에만 보관(localStorage 저장 안 함)                */
  /* ------------------------------------------------------------------ */
  var POS_API_SUMMARY = API_BASE + '/api/pos-summary';
  var POS_MIN_MONTH = '202601';        /* v0.1.117: POS 자료는 2026년 1월부터 — 그보다 이전 달로는 가지 않는다 */
  var posSummary = { ok: false, month: '', data: null, loadedAt: 0 };
  var posCache = new Map();            /* v0.1.117: 월별 요약 메모리 캐시(localStorage 저장 안 함) */
  var posView = 'day';                 /* v0.1.117: 'day'(기본 일별) | 'month' */
  var posDay = '';                     /* v0.1.117: 일별 보기 선택일 YYYY-MM-DD */
  var posMissingMonth = '';            /* v0.1.117: 404 낸 달 YYYYMM — 빈 상태 안내 */
  var posLatestMonth = '';             /* v0.1.117: 가장 최신 업로드 달 */
  var posLatestDate = '';              /* v0.1.117: 가장 최신 마감일 YYYY-MM-DD */
  var POS_NAMED_PARTNERS = ['신한카드', '현대카드', '우리카드', '모바일쿠폰', '정유포인트'];
  var POS_OIL_SHORT = { '1004': '경유', '1003': '무연', '1001': '고급', '1006': '등유', '경유': '경유', '무연': '무연', '고급휘발유': '고급', '실내등유': '등유' };

  function posIsDolgoraeView() {
    if (isGonjiamMode() || isGonjiamOpsMode()) return false;
    try { if (new URLSearchParams(location.search).get('mode') === 'ops') return false; } catch (err) { /* ignore */ }
    return currentStationId() === 'dolgorae';
  }
  function posVisible() {
    return posIsDolgoraeView() && pnlTokenValid() && !!(posSummary.ok && posSummary.data);
  }
  function posClearPrivate() {
    posSummary.ok = false;
    posSummary.month = '';
    posSummary.data = null;
    posSummary.loadedAt = 0;
    posCache.clear();          /* v0.1.117: 월별 캐시도 비운다 */
    posView = 'day';           /* v0.1.117: 다시 들어오면 기본 일별 보기 */
    posDay = '';
    posMissingMonth = '';
    posLatestMonth = '';
    posLatestDate = '';
    if ($('posDayBars')) $('posDayBars').innerHTML = '';   /* v0.1.117: 일별 미니 막대 흔적도 비움 */
    renderPosTab();
    renderPnlHistory();
  }
  /* v0.1.116: 하단 POS 탭 버튼·패널 표시 — 돌고래가 아니면(곤지암 스위처·?mode=ops) 숨김(4탭 유지) */
  function applyPosTabVisibility() {
    var show = posIsDolgoraeView();
    var btn = (typeof document !== 'undefined' && document.querySelector) ? document.querySelector('.nav-btn[data-tab="pos"]') : null;
    if (btn) btn.hidden = !show;
    if (!show) {
      var panel = $('tab-pos');
      if (panel && panel.classList && panel.classList.contains('active')) activateTab('status');
    }
    if (typeof document !== 'undefined' && document.querySelector) applyNavCols();
  }
  function posFmtManwon(n) {
    var v = Number(n) || 0;
    var man = Math.round(Math.abs(v) / 10000);
    if (man >= 10000) {
      var eok = Math.floor(man / 10000), rest = man % 10000;
      return (v < 0 ? '−' : '') + fmt(eok) + '억' + (rest ? ' ' + fmt(rest) + '만' : '') + ' 원';
    }
    return (v < 0 ? '−' : '') + fmt(man) + '만 원';
  }
  function posMonthLabel(month) {
    var s = String(month || '');
    if (!/^\d{6}$/.test(s)) return '';
    return s.slice(0, 4) + '년 ' + Number(s.slice(4, 6)) + '월';
  }
  function posLatestDay(d) {
    var arr = (d && Array.isArray(d.by_day)) ? d.by_day.slice() : [];
    arr.sort(function (a, b) { return String(a.date || a.day || '') < String(b.date || b.day || '') ? -1 : 1; });
    return arr.length ? arr[arr.length - 1] : null;
  }
  function posFmtEokWon(n) {
    var v = Math.abs(Number(n) || 0);
    if (v >= 100000000) return (Math.round(v / 1000000) / 100).toFixed(2) + '억 원';
    return posFmtManwon(v);
  }
  function posFmtShort(n) {
    var v = Math.abs(Number(n) || 0);
    if (v >= 100000000) return (Math.round(v / 1000000) / 100).toFixed(2) + '억';
    return fmt(Math.round(v / 10000)) + '만';
  }
  function posFmtShortWon(n) { return posFmtShort(n) + ' 원'; }
  function posFmtShortSigned(n) { var v = Number(n) || 0; return (v < 0 ? '−' : '') + posFmtShort(v); }   /* v0.1.120: 반품(음수) 표시용 */
  function posFmtPct(r) {
    /* v0.1.120: 일별 세부엔 반품(음수) 줄도 있어 부호를 살린다 — 월간 값은 모두 양수라 기존과 동일 */
    var v = Number(r) || 0;
    var p = Math.abs(v) * 100;
    if (p === 0) return '0%';
    return (v < 0 ? '−' : '') + (p < 1 ? p.toFixed(2) + '%' : p.toFixed(1) + '%');
  }
  function posClosingText(d) {
    var cl = (d && d.closing) || {};
    var closed = Number(cl.closed_days);
    var rows = Number(cl.rows) || (d && Array.isArray(d.by_day) ? d.by_day.length : 0);
    var head = (isFinite(closed) && closed > 0 && rows > 0) ? ('마감 ' + closed + '/' + rows + '일 · ') : '';
    return head + '후방포스 마감 데이터';
  }
  /* POS 탭 잠금 안내 버튼 — 잠겨 있으면 손익·지출 탭(기존 PIN 게이트)으로, 열려 있으면 다시 불러오기 */
  function posUnlockGo() {
    if (!pnlTokenValid()) { activateTab('profit'); pnlBioAutoUnlock(); return Promise.resolve(false); }
    var retry = posSummary.month ? posLoadMonth(posSummary.month, { refresh: true }) : posFetchSummary();
    return retry.then(function (ok) {
      if (!ok && pnlTokenValid()) {
        if (posMissingMonth && posMissingMonth === posSummary.month) toast(posMonthLabel(posMissingMonth) + ' 자료가 아직 없어요');
        else toast('POS 자료를 불러오지 못했어요 · 잠시 후 다시 시도해 주세요');
      }
      renderPosTab();
      return ok;
    });
  }
  /* v0.1.117: [일별 | 월별] 세그먼트 활성 상태 */
  function posSyncSeg(isDay) {
    var dayBtn = $('posSegDay'), monBtn = $('posSegMonth');
    if (dayBtn) { dayBtn.classList.toggle('is-active', !!isDay); dayBtn.setAttribute('aria-selected', isDay ? 'true' : 'false'); }
    if (monBtn) { monBtn.classList.toggle('is-active', !isDay); monBtn.setAttribute('aria-selected', !isDay ? 'true' : 'false'); }
  }
  /* v0.1.117: 날짜·월 계산 도우미 */
  function posShiftMonth(month, delta) {
    var s = String(month || '');
    if (!/^\d{6}$/.test(s)) return '';
    var y = Number(s.slice(0, 4)), mo = Number(s.slice(4, 6)) + Number(delta || 0);
    while (mo < 1) { mo += 12; y -= 1; }
    while (mo > 12) { mo -= 12; y += 1; }
    return String(y) + pad2(mo);
  }
  function posDays(d) {
    var arr = (d && Array.isArray(d.by_day)) ? d.by_day.slice() : [];
    arr.sort(function (a, b) { return String(a.date || a.day || '') < String(b.date || b.day || '') ? -1 : 1; });
    return arr;
  }
  function posDayFind(d, date) {
    var arr = (d && Array.isArray(d.by_day)) ? d.by_day : [];
    for (var i = 0; i < arr.length; i++) if (String(arr[i].date || '') === String(date || '')) return arr[i];
    return null;
  }
  function posDayLabel(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return '';
    var y = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
    var wd = ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(y, mo - 1, da)).getUTCDay()];
    return y + '년 ' + mo + '월 ' + da + '일 (' + wd + ')';
  }
  function posDayTitle(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return '일매출';
    return Number(m[2]) + '월 ' + Number(m[3]) + '일 일매출';
  }
  /* v0.1.117: 잠금/로딩 안내 + 보기(일별·월별) 전환 렌더 — 기본 일별 */
  function renderPosTab() {
    var unlocked = posIsDolgoraeView() && pnlTokenValid();
    var hasData = unlocked && !!(posSummary.ok && posSummary.data);
    var missing = unlocked && !hasData && !!posMissingMonth;
    var chrome = hasData || missing;
    var isDay = posView === 'day';
    var showLock = !unlocked || (!hasData && !missing);

    if ($('posLockCard')) $('posLockCard').hidden = !showLock;
    if (showLock) {
      var locked = !pnlTokenValid();
      if ($('posLockTitle')) $('posLockTitle').textContent = locked ? 'POS 자료는 잠겨 있어요' : 'POS 자료를 불러오는 중이에요';
      if ($('posLockSub')) $('posLockSub').textContent = locked
        ? '손익·지출 탭과 같은 보관증 비밀번호(PIN)로 열려요. 한 번 열면 7일 동안 유지돼요.'
        : '잠시만 기다려 주세요. 계속 안 보이면 다시 시도해 주세요.';
      if ($('posUnlockGoBtn')) $('posUnlockGoBtn').textContent = locked ? '손익 PIN으로 열기' : '다시 불러오기';
    }
    if ($('posViewSeg')) $('posViewSeg').hidden = !chrome;
    posSyncSeg(isDay);
    if ($('posDataNote')) $('posDataNote').hidden = !hasData;
    if ($('posDayBar')) $('posDayBar').hidden = !(chrome && isDay);
    if ($('posMonthBar')) $('posMonthBar').hidden = !(chrome && !isDay);

    if ($('posDayCard')) $('posDayCard').hidden = !(hasData && isDay);
    if ($('posDayBarsCard')) $('posDayBarsCard').hidden = !(hasData && isDay);
    /* v0.1.119: 일별 보기에서도 세부 카드 4개(결제·유종·카드사·외상)는 월 합계 기준으로 그대로 보여 준다 */
    if ($('posDetailHead')) $('posDetailHead').hidden = !(hasData && isDay);
    var salesCard = hasData && !isDay;
    if ($('posSalesCard')) $('posSalesCard').hidden = !salesCard;
    var detailCards = hasData;
    ['posPayCard', 'posOilCard', 'posPartnerCard'].forEach(function (id) { var el = $(id); if (el) el.hidden = !detailCards; });
    if (!detailCards && $('posCreditCard')) $('posCreditCard').hidden = true;
    if ($('posEmptyCard')) $('posEmptyCard').hidden = !missing;

    if (missing) { renderPosEmpty(); return; }
    if (!hasData) { renderPosCredit(); return; }
    if (isDay) { renderPosDay(); return; }
    renderPosMonth();
  }
  /* v0.1.117: 404 빈 상태 — 아직 업로드되지 않은 달 */
  function renderPosEmpty() {
    var month = String(posSummary.month || posMissingMonth || '');
    var lbl = posMonthLabel(month);
    if ($('posEmptyTitle')) $('posEmptyTitle').textContent = lbl + ' 자료가 아직 없어요';
    if ($('posEmptySub')) $('posEmptySub').textContent = '이 달의 후방포스 마감 자료가 아직 올라오지 않았어요. ◀ ▶ 로 다른 달을 볼 수 있어요.';
    posUpdateMonthNav(month, null);
    if ($('posDayLabel')) $('posDayLabel').textContent = lbl;
    if ($('posDayBadge')) { $('posDayBadge').hidden = true; $('posDayBadge').classList.remove('is-latest'); }
    var prevOk = month > POS_MIN_MONTH;
    if ($('posDayPrevBtn')) { $('posDayPrevBtn').disabled = !prevOk; $('posDayPrevBtn').title = prevOk ? '이전 달' : '2026년 1월이 처음이에요'; }
    if ($('posDayNextBtn')) { $('posDayNextBtn').disabled = false; $('posDayNextBtn').title = '다음 달'; }
  }
  /* v0.1.117: 월 네비게이터(월별 보기·빈 상태 공용) — 2026-01 이전은 막고 다음 달은 계속 이동 가능 */
  function posUpdateMonthNav(month, d) {
    var s = String(month || '');
    if ($('posMonthLabel')) $('posMonthLabel').textContent = (d && d.meta && d.meta.month_label) ? String(d.meta.month_label) : posMonthLabel(s);
    if ($('posCloseBadge')) {
      if (d) { $('posCloseBadge').textContent = posClosingText(d); $('posCloseBadge').hidden = false; }
      else { $('posCloseBadge').textContent = ''; $('posCloseBadge').hidden = true; }
    }
    var prevOk = s > POS_MIN_MONTH;
    if ($('posPrevBtn')) { $('posPrevBtn').disabled = !prevOk; $('posPrevBtn').title = prevOk ? '이전 달' : '2026년 1월이 처음이에요'; }
    if ($('posNextBtn')) { $('posNextBtn').disabled = false; $('posNextBtn').title = '다음 달'; }
  }
  /* v0.1.117: 일별 보기 — 고른 날(기본: 가장 최신 마감일) 일매출 히어로 + 최근 7영업일 미니 막대 */
  function renderPosDay() {
    var d = posSummary.data;
    var month = String(posSummary.month || '');
    var days = posDays(d);
    var day = posDayFind(d, posDay);
    if (!day && days.length) day = days[days.length - 1];
    if (!day) {
      /* by_day 가 비어 있는 달 — 빈 상태 안내로 폴백 */
      posMissingMonth = month;
      if ($('posDayCard')) $('posDayCard').hidden = true;
      if ($('posDayBarsCard')) $('posDayBarsCard').hidden = true;
      if ($('posDetailHead')) $('posDetailHead').hidden = true;
      ['posPayCard', 'posOilCard', 'posPartnerCard', 'posCreditCard'].forEach(function (id) { var el = $(id); if (el) el.hidden = true; });
      if ($('posEmptyCard')) $('posEmptyCard').hidden = false;
      renderPosEmpty();
      return;
    }
    var date = String(day.date || '');
    posDay = date;
    var mo = Number(date.slice(5, 7)) || 0;
    var da = Number(date.slice(8, 10)) || 0;
    var isLatest = !!posLatestDate && date === posLatestDate;

    if ($('posDayLabel')) $('posDayLabel').textContent = posDayLabel(date);
    if ($('posDayBadge')) {
      $('posDayBadge').textContent = isLatest ? '최신 마감' : '마감';
      $('posDayBadge').hidden = false;
      $('posDayBadge').classList.toggle('is-latest', isLatest);
    }
    var idx = -1;
    for (var i = 0; i < days.length; i++) if (String(days[i].date || '') === date) { idx = i; break; }
    var isFirst = (idx <= 0 && !(month > POS_MIN_MONTH));
    if ($('posDayPrevBtn')) { $('posDayPrevBtn').disabled = isFirst; $('posDayPrevBtn').title = isFirst ? '2026년 1월이 처음이에요' : (idx <= 0 ? '이전 달' : '이전 날'); }
    if ($('posDayNextBtn')) { $('posDayNextBtn').disabled = false; $('posDayNextBtn').title = (idx >= days.length - 1) ? '다음 달' : '다음 날'; }

    if ($('posDayTitle')) $('posDayTitle').textContent = posDayTitle(date);
    if ($('posDayNum')) $('posDayNum').textContent = posFmtManwon(day.amount);
    var sub = fmt(Math.round(Number(day.qty) || 0)) + ' L';
    if (day.count != null && isFinite(Number(day.count))) sub += ' · ' + fmt(Math.round(Number(day.count) || 0)) + '건';
    var sr = null;
    if (Number(day.qty) > 0 && day.self_qty != null) sr = Number(day.self_qty) / Number(day.qty);
    else if (Number(day.count) > 0 && day.self_count != null) sr = Number(day.self_count) / Number(day.count);
    if (sr != null && isFinite(sr)) sub += ' · 셀프 ' + Math.round(sr * 100) + '%';
    if ($('posDaySub')) $('posDaySub').textContent = sub;
    var totals = d.totals || {};
    var real = totals.real_sale || {};
    if ($('posDayMonthSum')) $('posDayMonthSum').textContent = (mo ? mo + '월' : '') + ' 누적 ' + posFmtEokWon(real.amount) + ' · ' + fmt(Math.round(Number(real.qty) || 0)) + ' L';

    renderPosDayBars(days, idx);
    /* v0.1.120: 그 날 객체에 v0.4 일별 세부(by_oil·by_payment·payment_partners·credit_customers)가 있으면
       그 날 하루치 실측으로 세부 카드 4개를 그린다 — {M}월 {D}일 세부 내역 + 배지 '일별 실측'.
       아직 없는 구버전(v0.3) 자료면 v0.1.119 처럼 월 합계(월간 세부 내역 · 월 합계 기준)로 안전하게 폴백. */
    var mon = Number(String(month || '').slice(4, 6)) || mo;
    var live = posDayHasDetail(day);
    if ($('posDetailTitle')) $('posDetailTitle').textContent = live ? (mo + '월 ' + da + '일 세부 내역') : ((mon ? mon + '월 ' : '') + '월간 세부 내역');
    if ($('posDetailBasis')) {
      $('posDetailBasis').textContent = live ? '일별 실측' : '월 합계 기준';
      $('posDetailBasis').classList.toggle('is-day', live);
    }
    renderPosDetail(live ? posDetailFromDay(day) : posDetailFromMonth(d));
  }
  function renderPosDayBars(days, idx) {
    var el = $('posDayBars');
    if (!el) return;
    var end = (idx >= 0) ? idx : (days.length - 1);
    var start = Math.max(0, end - 6);
    var win = days.slice(start, end + 1);
    var maxAmt = 0;
    win.forEach(function (x) { maxAmt = Math.max(maxAmt, Number(x.amount) || 0); });
    el.innerHTML = win.map(function (x) {
      var date = String(x.date || '');
      var on = date === posDay;
      var amt = Number(x.amount) || 0;
      var h = maxAmt > 0 ? Math.max(8, Math.round(amt / maxAmt * 100)) : 8;
      var mm = Number(date.slice(5, 7)) || 0, dd = Number(date.slice(8, 10)) || 0;
      var lab = mm + '월 ' + dd + '일 ' + posFmtManwon(amt);
      return '<button type="button" class="pos-daycol' + (on ? ' is-on' : '') + '" data-day="' + esc(date) + '" aria-label="' + esc(lab) + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(lab) + '">' +
        '<span class="pos-daycol-track"><span class="pos-daycol-fill" style="height:' + h + '%"></span></span>' +
        '<span class="pos-daycol-lab">' + dd + '</span>' +
      '</button>';
    }).join('');
  }
  /* v0.1.117: 월별 보기 — 기존 5카드(월 실매출 · 결제 수단 비중 · 유종별 판매량 · 카드사·제휴 결제 · 외상 거래처·세금계산서)
     v0.1.119: 월 실매출 히어로 카드만 여기서 그리고, 세부 카드 4개는 renderPosDetail() 공용 렌더로 분리 */
  function renderPosMonth() {
    var d = posSummary.data;
    var month = String(posSummary.month || '');
    var mon = Number(month.slice(4, 6)) || 0;
    posUpdateMonthNav(month, d);

    var totals = d.totals || {};
    var real = totals.real_sale || {};
    var monthAmount = Number(real.amount) || 0;

    /* 카드 ① 월 실매출 */
    if ($('posSalesTitle')) $('posSalesTitle').textContent = (mon ? mon + '월 ' : '') + '실매출';
    if ($('posSalesNum')) $('posSalesNum').textContent = posFmtEokWon(monthAmount);
    var selfRatio = (totals.self && totals.self.ratio_qty != null) ? Number(totals.self.ratio_qty) : null;
    var sub = fmt(Math.round(Number(real.qty) || 0)) + ' L';
    if (selfRatio != null && isFinite(selfRatio)) sub += ' · 셀프 ' + Math.round(selfRatio * 100) + '%';
    if ($('posSalesSub')) $('posSalesSub').textContent = sub;
    var day = posLatestDay(d);
    if (day) {
      var mmdd = String(day.date || '').slice(5).replace('-', '/');
      if (!mmdd) mmdd = pad2(mon) + '/' + pad2(Number(day.day) || 0);
      if ($('posLastLabel')) $('posLastLabel').textContent = '최근 마감 ' + mmdd;
      if ($('posLastVal')) $('posLastVal').textContent = posFmtManwon(day.amount) + ' · ' + fmt(Math.round(Number(day.qty) || 0)) + ' L';
    }

    renderPosDetail(posDetailFromMonth(d));
  }
  /* v0.1.120: 일별 세부(v0.4 업로드분) 판별 — 그 날 객체에 by_oil·by_payment·payment_partners·credit_customers 중
     하나라도 배열로 있으면 일별 실측으로 본다. v0.3 구버전은 4개 키가 모두 없어 false → 월 합계 폴백. */
  function posDayHasDetail(day) {
    if (!day || typeof day !== 'object') return false;
    return Array.isArray(day.by_oil) || Array.isArray(day.by_payment) || Array.isArray(day.payment_partners) || Array.isArray(day.credit_customers);
  }
  /* v0.1.120: 일별 payment_partners 에는 category 가 없어 서버 processor.partner_category 와 같은 규칙으로 분류 */
  function posPartnerCategory(name, code) {
    var n = String(name || '').replace(/\s+/g, '').toUpperCase();
    if (n.indexOf('포인트') !== -1) return '포인트';
    if (n.indexOf('쿠폰') !== -1) return '모바일쿠폰';
    if (n.indexOf('카드') !== -1 || n.indexOf('CARD') !== -1) return '카드사';
    if (String(code || '') === '8009') return '포인트';
    if (String(code || '') === '8015') return '모바일쿠폰';
    return '제휴결제';
  }
  /* v0.1.120: 월간 세부(v0.3 — by_payment.payment · by_oil.oil_code/oil_name · payment_partners.partner_name/category ·
     credit_customers.deal_code/deal_name/total_amount/is_own_station)를 공용 모델로 */
  function posDetailFromMonth(d) {
    var arr = function (a) { return Array.isArray(a) ? a : []; };
    var total = Number(((d.totals || {}).real_sale || {}).amount) || 0;
    return {
      basis: 'month',
      total: total,
      pay: arr(d.by_payment).map(function (p) {
        return {
          name: String(p.payment || '기타'), amount: Number(p.amount) || 0,
          ratio: (p.ratio_amount != null && isFinite(Number(p.ratio_amount))) ? Number(p.ratio_amount) : null
        };
      }),
      oil: arr(d.by_oil).map(function (o) {
        var nm = POS_OIL_SHORT[String(o.oil_code || '')] || POS_OIL_SHORT[String(o.oil_name || '')] || String(o.oil_name || o.oil_code || '');
        return { name: nm, qty: Number(o.qty) || 0, amount: Number(o.amount) || 0 };
      }),
      partners: arr(d.payment_partners).map(function (p) {
        return {
          name: String(p.partner_name || ''), code: String(p.partner_code || ''), category: String(p.category || ''),
          amount: Number(p.amount) || 0,
          ratio: (p.ratio_amount != null && isFinite(Number(p.ratio_amount))) ? Number(p.ratio_amount) : null
        };
      }),
      credit: arr(d.credit_customers).map(function (c) {
        return {
          code: String(c.deal_code || ''), name: String(c.deal_name || c.deal_code || ''),
          amount: Number(c.total_amount) || 0, internal: !!c.is_own_station
        };
      })
    };
  }
  /* v0.1.120: 일별 세부(v0.4 dayObj.by_oil·by_payment·payment_partners·credit_customers)를 같은 모델로.
     - by_oil: {code,name,qty,amount,count} · by_payment: {method,label,qty,amount,count}
     - payment_partners: {code,name,amount,count} · credit_customers: {code,name,qty,amount,count,is_internal}
     비중은 그 날 실매출(day.amount) 대비로 계산한다. */
  function posDetailFromDay(day) {
    var arr = function (a) { return Array.isArray(a) ? a : []; };
    var total = Number(day.amount) || 0;
    var ratioOf = function (amt) { return total ? (Number(amt) || 0) / total : 0; };
    return {
      basis: 'day',
      total: total,
      pay: arr(day.by_payment).map(function (p) {
        var amt = Number(p.amount) || 0;
        return { name: String(p.method || p.label || '기타'), amount: amt, ratio: ratioOf(amt) };
      }),
      oil: arr(day.by_oil).map(function (o) {
        var nm = POS_OIL_SHORT[String(o.code || '')] || POS_OIL_SHORT[String(o.name || '')] || String(o.name || o.code || '');
        return { name: nm, qty: Number(o.qty) || 0, amount: Number(o.amount) || 0 };
      }),
      partners: arr(day.payment_partners).map(function (p) {
        var amt = Number(p.amount) || 0;
        return {
          name: String(p.name || p.code || ''), code: String(p.code || ''), category: posPartnerCategory(p.name, p.code),
          amount: amt, ratio: ratioOf(amt)
        };
      }),
      credit: arr(day.credit_customers).map(function (c) {
        return {
          code: String(c.code || ''), name: String(c.name || c.code || ''),
          amount: Number(c.amount) || 0, internal: !!c.is_internal
        };
      })
    };
  }
  /* v0.1.120: 세부 카드 ②③④(결제 수단 비중 · 유종별 판매량 · 카드사·제휴 결제) + ⑤ 외상 거래처·세금계산서
     — 일별 실측(v0.4)·월 합계(v0.3) 공용. m = posDetailFromDay(day) 또는 posDetailFromMonth(d) 모델 */
  function renderPosDetail(m) {
    if (!m) return;
    var total = Number(m.total) || 0;
    /* 카드 ② 결제 수단 비중 */
    var pays = Array.isArray(m.pay) ? m.pay.slice() : [];
    pays.sort(function (a, b) { return (Number(b.amount) || 0) - (Number(a.amount) || 0); });
    var colors = { '카드': '#006B3F', '외상': '#F5B800', '현금': '#94A3B8' };
    var segs = [], legs = [], labels = [];
    pays.forEach(function (p) {
      var name = String(p.name || '기타');
      var ratio = (p.ratio != null && isFinite(Number(p.ratio))) ? Number(p.ratio) : (total ? (Number(p.amount) || 0) / total : 0);
      var col = colors[name] || '#CBD5E1';
      if (ratio > 0) segs.push('<span class="pos-pay-seg" style="width:' + (ratio * 100).toFixed(1) + '%;background:' + col + '"></span>');
      legs.push('<div class="pos-pay-leg"><i class="pos-pay-dot" style="background:' + col + '"></i><span class="pos-pay-txt">' + esc(name) + ' ' + posFmtPct(ratio) + ' (' + posFmtShortSigned(p.amount) + ')</span></div>');
      labels.push(name + ' ' + posFmtPct(ratio));
    });
    if ($('posPayBar')) {
      $('posPayBar').innerHTML = segs.join('');
      $('posPayBar').setAttribute('aria-label', '결제 수단 비중 ' + labels.join(' · '));
    }
    if ($('posPayLegend')) $('posPayLegend').innerHTML = legs.join('');

    /* 카드 ③ 유종별 판매량 */
    var oils = Array.isArray(m.oil) ? m.oil : [];
    var maxQty = 0;
    oils.forEach(function (o) { maxQty = Math.max(maxQty, Number(o.qty) || 0); });
    if ($('posOilList')) {
      $('posOilList').innerHTML = oils.map(function (o) {
        var q = Number(o.qty) || 0;
        var w = maxQty > 0 ? Math.max(4, Math.round(Math.max(0, q) / maxQty * 100)) : 4;
        var ratio = total ? (Number(o.amount) || 0) / total : 0;
        return '<div class="pos-oil-row">' +
          '<span class="pos-oil-name">' + esc(o.name) + '</span>' +
          '<span class="pos-oil-track"><span class="pos-oil-fill" style="width:' + w + '%"></span></span>' +
          '<span class="pos-oil-val"><strong>' + fmt(Math.round(q)) + ' L</strong><em>' + esc(posFmtShortSigned(o.amount)) + ' · ' + posFmtPct(ratio) + '</em></span>' +
        '</div>';
      }).join('');
    }

    /* 카드 ④ 카드사 · 제휴 결제 — 이름 있는 카드사·쿠폰·포인트는 그대로, 미매핑 8xxx 제휴결제 코드는 '기타'로 묶음 */
    var partners = Array.isArray(m.partners) ? m.partners.slice() : [];
    var namedMap = {}, etcAmount = 0, etcRatio = 0, etcCount = 0;
    partners.forEach(function (p) {
      var nm = String(p.name || '');
      var cat = (p.category != null && p.category !== '') ? String(p.category) : posPartnerCategory(nm, p.code);
      var pr = (p.ratio != null && isFinite(Number(p.ratio))) ? Number(p.ratio) : (total ? (Number(p.amount) || 0) / total : 0);
      var isNamed = POS_NAMED_PARTNERS.indexOf(nm) !== -1 || (cat && cat !== '제휴결제');
      if (isNamed) {
        if (!namedMap[nm]) namedMap[nm] = { name: nm, amount: 0, ratio: 0 };
        namedMap[nm].amount += Number(p.amount) || 0;
        namedMap[nm].ratio += pr;
      } else {
        etcAmount += Number(p.amount) || 0;
        etcRatio += pr;
        etcCount++;
      }
    });
    var prow = [];
    POS_NAMED_PARTNERS.forEach(function (nm) { if (namedMap[nm]) prow.push(namedMap[nm]); });
    Object.keys(namedMap).filter(function (k) { return POS_NAMED_PARTNERS.indexOf(k) === -1; })
      .sort(function (a, b) { return namedMap[b].amount - namedMap[a].amount; })
      .forEach(function (k) { prow.push(namedMap[k]); });
    if (etcCount > 0) prow.push({ name: '기타 (미매핑 코드 ' + etcCount + '개)', amount: etcAmount, ratio: etcRatio });
    if ($('posPartnerList')) {
      if (prow.length) {
        $('posPartnerList').innerHTML = prow.map(function (p) {
          return '<div class="pos-partner-row">' +
            '<span class="pos-partner-name">' + esc(p.name) + '</span>' +
            '<span class="pos-partner-pct">' + posFmtPct(p.ratio) + '</span>' +
            '<strong class="pos-partner-amt">' + esc(posFmtShortWon(p.amount)) + '</strong>' +
          '</div>';
        }).join('');
      } else {
        /* v0.1.120: 일별 실측에서 그 날 카드사·제휴 거래가 하나도 없을 때만 안내(월별은 기존처럼 빈 목록) */
        $('posPartnerList').innerHTML = m.basis === 'day' ? '<div class="pos-detail-empty">이 날 카드사·제휴 내역이 없어요</div>' : '';
      }
    }

    renderPosCredit(m);
  }
  function posCreditSplit(d) {
    var list = (d && Array.isArray(d.credit_customers)) ? d.credit_customers : [];
    var ext = [], own = [];
    list.forEach(function (c) {
      if (!c) return;
      if (c.is_own_station) own.push(c); else ext.push(c);
    });
    ext.sort(function (a, b) { return (Number(b.total_amount) || 0) - (Number(a.total_amount) || 0); });
    return { ext: ext, own: own };
  }
  function posCsvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  /* 세금계산서용 외상 거래처 CSV — UTF-8 BOM 포함 · 사업자번호는 서버에 없으면 빈칸 */
  function posBuildCreditCsv(d) {
    var sp = posCreditSplit(d);
    var rows = [['거래처코드', '거래처명', '사업자번호', '공급가액', '세액', '합계금액', '건수']];
    sp.ext.forEach(function (c) {
      rows.push([
        c.deal_code || '', c.deal_name || '', c.ent_code || '',
        c.supply_amount != null ? c.supply_amount : '',
        c.vat_amount != null ? c.vat_amount : '',
        c.total_amount != null ? c.total_amount : '',
        c.tx_count != null ? c.tx_count : ''
      ]);
    });
    return '\uFEFF' + rows.map(function (r) { return r.map(posCsvCell).join(','); }).join('\r\n') + '\r\n';
  }
  /* v0.1.120: 외상 거래처 카드 — m.credit(일별 실측 또는 월 합계) 기준으로 목록·합계를 그린다.
     - 일별 실측: 제목 '외상 거래처 (N곳)' · 자체 0006 은 별도 안내 · 0곳이면 '이 날 외상 거래가 없어요'
     - CSV 버튼은 어느 보기에서나 그 달 세금계산서 CSV(월간 credit_customers)를 받는다 → 일별 보기에선 '{M}월 세금계산서 CSV 받기'로 달을 붙여 명확히 */
  function renderPosCredit(m) {
    var card = $('posCreditCard');
    if (!card) return;
    var d = posSummary.data;
    if (!posVisible() || !d || !m) { card.hidden = true; return; }
    var isDayBasis = m.basis === 'day';
    var list = Array.isArray(m.credit) ? m.credit : [];
    var ext = [], own = [];
    list.forEach(function (c) { if (!c) return; if (c.internal) own.push(c); else ext.push(c); });
    ext.sort(function (a, b) { return (Number(b.amount) || 0) - (Number(a.amount) || 0); });
    if (!isDayBasis && !ext.length && !own.length) { card.hidden = true; return; }
    card.hidden = false;
    var extTotal = ext.reduce(function (s, c) { return s + (Number(c.amount) || 0); }, 0);
    if ($('posCreditTitle')) $('posCreditTitle').textContent = isDayBasis ? ('외상 거래처 (' + ext.length + '곳)') : ('외상 거래처 · 세금계산서 (' + ext.length + '곳)');
    if ($('posCreditTotal')) $('posCreditTotal').textContent = posFmtManwon(extTotal);
    var ownEl = $('posCreditOwn');
    if (ownEl) {
      if (own.length) {
        var o = own[0];
        var ownAmt = own.reduce(function (s, c) { return s + (Number(c.amount) || 0); }, 0);
        /* v0.1.116: '제외' 단어는 ?mode=s 금지어라 '발행 대상에서 빼고'로 표현 */
        ownEl.textContent = '자체 ' + (o.code || '') + ' ' + (o.name || '') + ' ' + posFmtManwon(ownAmt) + ' · ' +
          ((isSimpleView() || !ext.length) ? '발행 대상 아님' : '발행 대상에서 빼고 ' + ext.length + '곳만 집계');
        ownEl.hidden = false;
      } else { ownEl.textContent = ''; ownEl.hidden = true; }
    }
    var listEl = $('posCreditList');
    if (listEl) {
      if (ext.length) {
        listEl.innerHTML = ext.map(function (c) {
          return '<div class="pos-credit-row">' +
            '<span class="pos-credit-name">' + esc(c.name || c.code || '') + '</span>' +
            '<strong class="pos-credit-amt">' + esc(posFmtManwon(c.amount)) + '</strong>' +
          '</div>';
        }).join('');
      } else {
        listEl.innerHTML = isDayBasis ? '<div class="pos-detail-empty">이 날 외상 거래가 없어요</div>' : '';
      }
    }
    var csvBtn = $('posCreditCsvBtn');
    if (csvBtn) {
      var mm = Number(String(posSummary.month || '').slice(4, 6)) || 0;
      csvBtn.textContent = (posView === 'day') ? ((mm ? mm + '월 ' : '') + '세금계산서 CSV 받기') : '세금계산서 CSV 받기';
    }
    var noteEl = $('posCreditNote');
    var sp = posCreditSplit(d);
    var missingBiz = sp.ext.some(function (c) { return !c.ent_code; });
    if (noteEl) {
      noteEl.textContent = missingBiz ? '사업자번호는 서버에 저장하지 않아 CSV에서 빈칸이에요. 세금계산서 발행 때 사업자번호를 확인해 주세요.' : '';
      noteEl.hidden = !missingBiz;
    }
  }
  function posDownloadCreditCsv() {
    var d = posSummary.data;
    if (!posVisible() || !d) { toast('먼저 손익 잠금을 열어 주세요'); return; }
    var csv = posBuildCreditCsv(d);
    var sp = posCreditSplit(d);
    var missing = sp.ext.some(function (c) { return !c.ent_code; });
    try {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '돌고래주유소_세금계산서_외상_' + (posSummary.month || '') + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (err) { /* ignore */ } }, 1000);
      toast(missing ? 'CSV를 받았어요 · 사업자번호는 빈칸(서버에 저장 안 함)' : 'CSV를 받았어요');
    } catch (err) { toast('CSV 저장을 지원하지 않아요'); }
  }
  /* v0.1.117: 월별 요약 조회 — 메모리 캐시(Map) 먼저 확인, 없으면 GET ?station=dolgorae&month=YYYYMM */
  function posLoadMonth(month, opts) {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return Promise.resolve(false);
    month = String(month || '');
    if (!/^\d{6}$/.test(month)) return Promise.resolve(false);
    var o = opts || {};
    if (!o.refresh && posCache.has(month)) return Promise.resolve(posApplyMonth(month, posCache.get(month), o));
    return fetch(POS_API_SUMMARY + '?station=dolgorae&month=' + month, { cache: 'no-store', headers: pnlAuthHeaders() }).then(function (res) {
      if (res && res.status === 401) { pnlOnAuthLost(); return false; }
      if (res && res.status === 404) {
        var miss = { ok: false, status: 404, data: null };
        posCache.set(month, miss);
        return posApplyMonth(month, miss, o);
      }
      if (!res || !res.ok) return false;
      return res.json().then(function (data) {
        if (!data || !data.ok || !data.totals) return false;
        var entry = { ok: true, status: 200, data: data };
        var m = String((data.meta && data.meta.month) || data.month || month);
        posCache.set(m, entry);
        return posApplyMonth(m, entry, o);
      });
    }).catch(function () { return false; });
  }
  /* v0.1.117: 응답을 현재 달 자리에 반영 — 404 면 빈 상태(안내)로 전환 */
  function posApplyMonth(month, entry, opts) {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return false;
    if (!entry || !entry.ok || !entry.data) {
      posSummary.ok = false;
      posSummary.month = String(month || '');
      posSummary.data = null;
      posSummary.loadedAt = 0;
      posMissingMonth = String(month || '');
      renderPosTab();
      return false;
    }
    var d = entry.data;
    var m = String((d.meta && d.meta.month) || d.month || month);
    var days = posDays(d);
    var o = opts || {};
    posMissingMonth = '';
    posSummary.ok = true;
    posSummary.month = m;
    posSummary.data = d;
    posSummary.loadedAt = Date.now();
    if (posLatestMonth && m === posLatestMonth) posLatestDate = days.length ? String(days[days.length - 1].date || '') : '';
    if (posView === 'day') {
      var cur = posDayFind(d, posDay);
      if (o.dayEdge === 'first') posDay = days.length ? String(days[0].date || '') : '';
      else if (o.dayEdge === 'last') posDay = days.length ? String(days[days.length - 1].date || '') : '';
      else if (cur) posDay = String(cur.date || posDay);
      else if (m === posLatestMonth && posLatestDate) posDay = posLatestDate;
      else posDay = days.length ? String(days[days.length - 1].date || '') : '';
    }
    renderPosTab();
    renderPnlHistory();
    return true;
  }
  /* v0.1.117: 월별 보기의 ◀ ▶ — 이전/다음 달 조회(404 면 빈 상태 안내, 화살표는 계속 눌러 이동) */
  function posGoMonth(dir) {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return Promise.resolve(false);
    var cur = String(posSummary.month || posLatestMonth || '');
    var target = posShiftMonth(cur, dir < 0 ? -1 : 1);
    if (!target) return Promise.resolve(false);
    if (dir < 0 && target < POS_MIN_MONTH) { toast('2026년 1월이 가장 오래된 자료예요'); return Promise.resolve(false); }
    return posLoadMonth(target, {});
  }
  /* v0.1.117: 일별 보기의 ◀ ▶ — 하루씩 이동, 월 경계면 이전/다음 달을 불러와 이어서 이동(404 면 현재 달 유지) */
  function posGoDay(dir) {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return Promise.resolve(false);
    var d = posSummary.data;
    if (!d) {
      var cur0 = String(posSummary.month || posLatestMonth || '');
      var t0 = posShiftMonth(cur0, dir < 0 ? -1 : 1);
      if (!t0) return Promise.resolve(false);
      if (dir < 0 && t0 < POS_MIN_MONTH) { toast('2026년 1월이 가장 오래된 자료예요'); return Promise.resolve(false); }
      return posLoadMonth(t0, { dayEdge: dir > 0 ? 'first' : 'last' });
    }
    var month = String(posSummary.month || '');
    var days = posDays(d);
    var idx = -1;
    for (var i = 0; i < days.length; i++) if (String(days[i].date || '') === String(posDay)) { idx = i; break; }
    if (idx === -1) idx = days.length - 1;
    var ni = idx + dir;
    if (ni >= 0 && ni < days.length) {
      posDay = String(days[ni].date || '');
      renderPosTab();
      return Promise.resolve(true);
    }
    var target = posShiftMonth(month, dir < 0 ? -1 : 1);
    if (!target) return Promise.resolve(false);
    if (dir < 0 && target < POS_MIN_MONTH) { toast('2026년 1월이 가장 오래된 자료예요'); return Promise.resolve(false); }
    var snap = { ok: posSummary.ok, month: posSummary.month, data: posSummary.data, loadedAt: posSummary.loadedAt, day: posDay, missing: posMissingMonth };
    var label = posMonthLabel(target);
    return posLoadMonth(target, { dayEdge: dir > 0 ? 'first' : 'last' }).then(function (ok) {
      if (!ok && pnlTokenValid()) {
        if (posMissingMonth === target) {
          /* 404 — 보던 달·날을 그대로 두고 안내만 */
          posSummary.ok = snap.ok;
          posSummary.month = snap.month;
          posSummary.data = snap.data;
          posSummary.loadedAt = snap.loadedAt;
          posDay = snap.day;
          posMissingMonth = snap.missing;
          renderPosTab();
          toast(label + ' 자료가 아직 없어요');
        } else {
          toast('POS 자료를 불러오지 못했어요 · 잠시 후 다시 시도해 주세요');
        }
      }
      return ok;
    });
  }
  function posDayJump(date) {
    if (!posIsDolgoraeView() || !pnlTokenValid() || !(posSummary.ok && posSummary.data)) return false;
    var day = posDayFind(posSummary.data, date);
    if (!day) return false;
    posDay = String(day.date || date);
    renderPosTab();
    return true;
  }
  function posSetView(v) {
    v = (v === 'month') ? 'month' : 'day';
    if (posView === v) return;
    posView = v;
    renderPosTab();
  }
  /* v0.1.117: 화면 복귀 시 갱신 — 지금 보고 있는 달(없으면 최신)을 다시 불러온다 */
  function posRefreshCurrent() {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return Promise.resolve(false);
    var m = String(posSummary.month || posLatestMonth || '');
    if (!m) return posFetchSummary();
    return posLoadMonth(m, { refresh: true });
  }
  /* 손익 PIN 토큰이 있을 때만 돌고래 POS 요약을 읽는다(없으면 요청 0건 · 401 이면 잠금 처리) */
  function posFetchSummary(month) {
    if (!posIsDolgoraeView() || !pnlTokenValid()) return Promise.resolve(false);
    var m = String(month || '');
    if (m) return posLoadMonth(m, {});
    return fetch(POS_API_SUMMARY + '?station=dolgorae', { cache: 'no-store', headers: pnlAuthHeaders() }).then(function (res) {
      if (res && res.status === 401) { pnlOnAuthLost(); return false; }
      if (!res || !res.ok) return false;
      return res.json().then(function (data) {
        if (!data || !data.ok || !data.totals) return false;
        var mm = String((data.meta && data.meta.month) || data.month || '');
        if (!/^\d{6}$/.test(mm)) return false;
        var entry = { ok: true, status: 200, data: data };
        var days = posDays(data);
        posLatestMonth = mm;
        posLatestDate = days.length ? String(days[days.length - 1].date || '') : '';
        posCache.set(mm, entry);
        if (!posSummary.ok || !posSummary.data || posSummary.month === mm) {
          return posApplyMonth(mm, entry, {});
        }
        return true;
      });
    }).catch(function () { return false; });
  }

  function pickPnlHistMonth(list) {
    if (!list.length) return null;
    if (pnlHistMonthKey) {
      for (var i = 0; i < list.length; i++) if (list[i].key === pnlHistMonthKey) return list[i];
    }
    return list[list.length - 1];
  }

  /* v0.1.122: 전쟁지원금 합산 — 그 달의 전쟁지원금(확정 warSupport 우선, 없으면 예상 warSupportEst) 한 값.
     0 이면 합산하지 않는다(1~9월). ?mode=s 전용 보기는 호출부에서 hideExtra 로 0 처리한다. */
  function pnlHistWar(m) {
    if (!m) return 0;
    var v = Number(m.warSupport);
    if (isFinite(v) && v > 0) return v;
    var e = Number(m.warSupportEst);
    return (isFinite(e) && e > 0) ? e : 0;
  }
  /* 확정 warSupport 가 없고 예상 warSupportEst 로 합산하는 달인지 (예: 돌고래 2026-12) */
  function pnlHistWarIsEst(m) {
    if (!m) return false;
    var v = Number(m.warSupport);
    return !(isFinite(v) && v > 0) && pnlHistWar(m) > 0;
  }
  /* 곤지암은 '지원장려금', 돌고래는 '전쟁지원금' */
  function pnlHistWarTerm(gonSt) { return gonSt ? '지원장려금' : '전쟁지원금'; }
  /* v0.1.121: 전쟁지원금 포함 합계의 기준이 되는 순이익 — 최종 순이익(finalNetProfit) ?? 지출 전 순이익(netBeforeFixed) */
  function pnlHistWarBase(m) {
    if (!m) return 0;
    return Number(m.finalNetProfit != null ? m.finalNetProfit : m.netBeforeFixed) || 0;
  }
  /* v0.1.114: 최종 순이익(고정지출 반영)이 있는 달은 그 값을 막대에 쓴다 — 11월 확정 · 12월 잠정(finalNetProfit) */
  /* v0.1.122: 전쟁지원금(warSupport 또는 warSupportEst)이 있는 달은 대표님·어머님 보기에서 그 값까지 더한 합계를 막대에 쓴다(?mode=s 는 더하지 않는다). */
  function pnlHistBarValue(m) {
    var base = pnlHistWarBase(m);
    if (isSimpleView()) return base;
    return base + pnlHistWar(m);
  }

  /* v0.1.114: 잠정 월 판별 — pnl:history 2026-12(POS 잠정)
     v0.1.121: 상단 잠정 안내 배너·하단 각주 문구는 제거 — 기준 태그 `POS 잠정`(#pnlHistBasis)만 남긴다 */
  function pnlHistIsProvisional(m) {
    if (!m) return false;
    return m.provisional === true || String(m.status || '') === 'provisional' || String(m.basisTag || '').indexOf('잠정') !== -1;
  }

  function renderPnlHistory() {
    var card = $('pnlHistCard');
    if (!card) return;
    var list = pnlHistList();
    if (isGonjiamOpsMode() || !list.length) { card.hidden = true; return; }
    card.hidden = false;
    var gonSt = isGonjiamStation();
    var simple = isSimpleView();
    

    /* v0.1.121: ?mode=s 전용 보기(돌고래·곤지암 모두)에서는 전쟁지원금·판매장려금 내역을 숨긴다 — 곤지암 어머님 기본 보기(gonjiam.html)는 전체 보기 */
    var hideExtra = simple;
    var m = pickPnlHistMonth(list);
    var idx = list.indexOf(m);
    var sel = $('pnlHistSelect');
    if (sel) {
      if (sel.options.length !== list.length) {
        sel.innerHTML = list.map(function (it) { return '<option value="' + esc(it.key) + '">' + esc(it.shortLabel || it.key) + '</option>'; }).join('');
      }
      sel.value = m.key;
    }
    if ($('pnlHistPrevBtn')) $('pnlHistPrevBtn').disabled = idx <= 0;
    if ($('pnlHistNextBtn')) $('pnlHistNextBtn').disabled = idx >= list.length - 1;
    var isProv = pnlHistIsProvisional(m);
    var basisEl = $('pnlHistBasis');
    if (basisEl) {
      basisEl.textContent = m.basisTag || m.basis || '';
      /* v0.1.114: 잠정 월은 기준 태그를 경고색(tag-warn)으로 — 11월 확정(tag-neutral)과 구분 */
      basisEl.classList.toggle('tag-warn', isProv);
      basisEl.classList.toggle('tag-neutral', !isProv);
    }
    /* v0.1.116: v0.1.115에서 월별 손익 카드에 얹었던 'POS 실측' 뱃지(#pnlHistPosTag)는 POS 탭으로 옮김 */
    if ($('pnlHistSub')) {
      $('pnlHistSub').textContent = (m.basisTag === 'POS 정밀')
        ? 'POS 실측 정밀 · 부가세 반영 공식'
        : (isProv ? 'POS 실측 잠정 · 부가세 반영 공식' : '수급보고 출하 · 오피넷 판매가 · 재고보정');
    }
    /* v0.1.121: 상단 노란 잠정 안내 배너(#pnlHistProv)는 문구 없이 숨김 — 기준 태그 `POS 잠정`(#pnlHistBasis)만 남긴다 (지시 "복잡한 말들은 빼") */
    var provEl = $('pnlHistProv');
    if (provEl) { provEl.textContent = ''; provEl.hidden = true; }

    var heroLabel = $('pnlHistHeroLabel'), heroEl = $('pnlHistHero'), heroSub = $('pnlHistHeroSub');
    /* v0.1.122: 전쟁지원금(확정 warSupport 또는 예상 warSupportEst)이 있는 모든 달(돌고래·곤지암 10~12월)을
       대표님·어머님 보기에서 '전쟁지원금 포함 합계'로 통일하고, 바로 아래 구분 줄(#pnlHistWarSplit)에 순이익 / 전쟁지원금을 나눠 적는다.
       ?mode=s 전용 보기(hideExtra)에서는 war = 0 — 합산하지 않고 기존처럼 순이익만 보여 준다. */
    var war = hideExtra ? 0 : pnlHistWar(m);
    var warIsEst = war > 0 && pnlHistWarIsEst(m);
    var warTerm = pnlHistWarTerm(gonSt);
    var warLbl = warIsEst ? (m.warSupportEstLabel || (warTerm + ' 예상')) : warTerm;
    var heroBase = pnlHistWarBase(m);
    var heroTotal = heroBase + war;
    var heroVal;
    if (m.finalNetProfit != null) {
      var heroMon = Number(String(m.key).slice(5)) || 0;
      if (war > 0) {
        heroLabel.innerHTML = heroMon + '월 ' + (isProv ? '잠정' : '최종') + ' 합계 <em>(' + warTerm + ' 포함)</em>';
        heroVal = heroTotal;
        heroSub.textContent = (isProv ? '잠정 · ' : '') + '약 ' + fmtManSigned(heroTotal) + ' (순이익 + ' + (warIsEst ? warTerm + ' 예상' : warTerm) + ')';
      } else {
        heroLabel.innerHTML = heroMon + '월 ' + (isProv ? '잠정 순이익' : '최종 순이익') + ' <em>(고정지출 반영)</em>';
        heroVal = Number(m.finalNetProfit) || 0;
        heroSub.textContent = (isProv ? '잠정 · ' : '') + '지출 전 순이익 ' + fmtSigned(m.netBeforeFixed) + '원 · 임대료·인건비 ' + fmt(m.fixedCosts || 0) + '원 차감';
      }
    } else if (war > 0) {
      heroLabel.innerHTML = '지출 전 합계 <em>(' + warTerm + ' 포함)</em>';
      heroVal = heroTotal;
      heroSub.textContent = '약 ' + fmtManSigned(heroTotal) + ' (지출 전 순이익 + ' + (warIsEst ? warTerm + ' 예상' : warTerm) + ') · VAT 포함 ' + fmtSigned(m.netBeforeFixedVat) + '원';
    } else {
      heroLabel.innerHTML = '지출 전 순이익 <em>(공급가 기준 · 고정지출 미반영)</em>';
      heroVal = Number(m.netBeforeFixed) || 0;
      heroSub.textContent = 'VAT 포함 ' + fmtSigned(m.netBeforeFixedVat) + '원 · 유류 차익 ' + fmtSigned(m.marginTotal) + '원 − 카드수수료 ' + fmt(m.cardFee) + '원';
    }
    if (heroEl) {
      heroEl.innerHTML = (heroVal < 0 ? '−' : '+') + fmt(Math.abs(heroVal)) + '<span class="unit">원</span>';
      heroEl.classList.toggle('is-negative', heroVal < 0);
    }
    /* v0.1.122: 전쟁지원금 포함 합계 바로 아래 구분 줄 — 순이익(또는 지출 전 순이익) / 전쟁지원금(또는 지원장려금·예상) */
    var splitEl = $('pnlHistWarSplit');
    if (splitEl) {
      if (war > 0) {
        var splitBaseLbl = (m.finalNetProfit != null) ? '순이익' : '지출 전 순이익';
        splitEl.innerHTML =
          '<div class="pnl-war-row"><span class="lbl">' + splitBaseLbl + '</span><strong class="val ' + (heroBase >= 0 ? 'pos' : 'neg') + '">' + fmtManSigned(heroBase) + '</strong></div>' +
          '<div class="pnl-war-row"><span class="lbl">' + esc(warLbl) + '</span><strong class="val pos">' + fmtManSigned(war) + '</strong></div>';
        splitEl.hidden = false;
      } else {
        splitEl.innerHTML = '';
        splitEl.hidden = true;
      }
    }

    var bars = $('pnlHistBars');
    if (bars) {
      var maxAbs = 1;
      list.forEach(function (it) { maxAbs = Math.max(maxAbs, Math.abs(pnlHistBarValue(it))); });
      var activeKey = m.key;
      bars.innerHTML = list.map(function (it) {
        var v = pnlHistBarValue(it);
        var h = Math.max(4, Math.round(Math.abs(v) / maxAbs * 100));
        var active = it.key === activeKey;
        var mon = Number(String(it.key).slice(5)) || 0;
        var vv = v < 0 ? ('−' + Math.round(Math.abs(v) / 10000).toLocaleString('ko-KR')) : (Math.round(v / 10000).toLocaleString('ko-KR') + '만');
        return '<button type="button" class="pnl-hist-bar' + (v < 0 ? ' is-neg' : '') + (active ? ' is-active' : '') + '" data-hist-month="' + esc(it.key) + '" aria-pressed="' + (active ? 'true' : 'false') + '" aria-label="' + mon + '월 ' + fmtSigned(v) + '원">' +
          '<span class="pnl-hist-bar-val">' + (active ? esc(vv) : '') + '</span>' +
          '<span class="pnl-hist-bar-fill" style="height:' + h + '%"></span>' +
          '<span class="pnl-hist-bar-label">' + mon + '월</span>' +
        '</button>';
      }).join('');
    }

    var rows = '';
    rows += profitRow('매출 (VAT 포함)', fmt(m.revenue) + '원', '');
    if (m.volume != null) {
      rows += profitRow('판매량', fmt(m.volume) + ' L', '');
      var pDays = Number(m.days) > 0 ? Number(m.days) : 30;
      var avgL = Number(m.volume) / pDays;
      var volNote = '일평균 ' + fmt1(avgL / LITERS_PER_DRUM) + ' 드럼 (' + fmt(avgL) + ' L/일)';
      if (m.marginPerLiter != null) volNote += ' · 리터당 차익 ' + Number(m.marginPerLiter).toFixed(2) + '원';
      rows += '<div class="pnl-note">' + esc(volNote) + '</div>';
    }
    rows += profitRow('e‑Biz 매입 (VAT 포함)', fmt(m.purchaseAmt) + '원', '');
    rows += profitRow('재고보정', fmtSigned(m.stockAdj) + '원', (Number(m.stockAdj) || 0) >= 0 ? 'pos' : 'neg', 'sub');
    rows += profitRow('재고보정 원가', fmt(m.costAdjusted) + '원', '', 'sub');
    rows += profitRow('유류 차익 (VAT 포함)', fmtSigned(m.marginTotal) + '원', (Number(m.marginTotal) || 0) >= 0 ? 'pos' : 'neg');
    rows += profitRow('카드수수료 (' + esc(m.cardFeeNote || '1.5%') + ')', '−' + fmt(m.cardFee) + '원', 'neg');
    rows += profitRow('지출 전 순이익 (VAT 포함)', fmtSigned(m.netBeforeFixedVat) + '원', (Number(m.netBeforeFixedVat) || 0) >= 0 ? 'pos' : 'neg', 'sub');
    rows += profitRow('지출 전 순이익 (공급가 ÷1.1)', fmtSigned(m.netBeforeFixed) + '원', (Number(m.netBeforeFixed) || 0) >= 0 ? 'pos' : 'neg', 'sub');
    /* v0.1.121: 표 중간 잠정 미반영 안내 줄(.pnl-note) 제거 — 지시 "복잡한 말들은 빼" (기준 태그 `POS 잠정`이 잠정 월을 알린다) */

    if (m.incentive && !hideExtra) rows += profitRow('판매장려금' + (m.finalNetProfit != null ? ' (순이익에 포함)' : ' (별도)'), '+' + fmt(m.incentive) + '원', 'pos');
    if (m.incentiveTotal != null && !hideExtra) rows += profitRow('장려금 합계 (별도)', '+' + fmt(m.incentiveTotal) + '원', 'pos', 'sub');
    /* v0.1.122: 확정 warSupport 가 있는 달은 전쟁지원금(지원장려금) (별도) 행 — 예상(warSupportEst)은 아래에서 합산해 한 줄로 */
    if (war > 0 && !warIsEst) rows += profitRow(warTerm + ' (별도)', '+' + fmt(war) + '원', 'pos');
    if (m.finalNetProfit != null) {
      rows += profitRow('월 고정지출', '−' + fmt(m.fixedCosts || 0) + '원', 'neg', 'sub');
      rows += profitRow('월 최종 순이익', (Number(m.finalNetProfit) < 0 ? '−' : '+') + fmt(Math.abs(Number(m.finalNetProfit))) + '원', Number(m.finalNetProfit) >= 0 ? 'pos' : 'neg', 'total');
    }
    /* v0.1.122: 전쟁지원금(확정 또는 예상)을 합한 금액을 마지막 total 행으로 — war == 0 인 달(1~9월)은 기존 그대로 */
    if (war > 0) {
      if (warIsEst) rows += profitRow(esc(warLbl), '+' + fmt(war) + '원', 'pos');
      rows += profitRow(warTerm + ' 포함 합계', fmtSigned(heroTotal) + '원', heroTotal >= 0 ? 'pos' : 'neg', 'total');
    }
    if ($('pnlHistRows')) $('pnlHistRows').innerHTML = rows;

    
    var fWrap = $('pnlHistFuelsWrap'), fEl = $('pnlHistFuels');
    if (fWrap && fEl) {
      var fuels = Array.isArray(m.fuels) ? m.fuels : [];
      if (fuels.length) {
        fEl.innerHTML = fuels.map(function (f) {
          var fu = FUELS[f.fuel] || FUELS.diesel;
          var amt = Number(f.margin) || 0;
          var fname = shortFuelLabel(f.label || fu.label);
          var fsub = f.perLiter != null
            ? ('판매 ' + fmt(f.volume) + ' L · ' + Number(f.perLiter).toFixed(2) + '원/L')
            : (fmt(f.volume) + ' L');
          return '<div class="gmp-fuel">' +
            '<div class="gmp-fuel-top">' +
              '<span class="gmp-fuel-name"><span class="fuel-dot ' + fu.className + '"></span>' + esc(fname) + '</span>' +
              '<strong class="gmp-fuel-margin ' + (amt >= 0 ? 'pos' : 'neg') + '">' + fmtSigned(amt) + '원</strong>' +
            '</div>' +
            '<div class="gmp-fuel-sub">' + esc(fsub) + '</div>' +
          '</div>';
        }).join('');
        fWrap.hidden = false;
      } else {
        fEl.innerHTML = '';
        fWrap.hidden = true;
      }
    }

    
    var pendEl = $('pnlHistPending');
    if (pendEl) {
      var nextM = null;
      if (!gonSt && idx === list.length - 1) {
        var mp = monthlyListFor(activeStore());
        for (var pi = 0; pi < mp.length; pi++) {
          if (String(mp[pi].key) > String(m.key) && mp[pi].pendingExpenses && mp[pi].pendingExpenses.length) { nextM = mp[pi]; break; }
        }
      }
      if (nextM) {
        var pmon = Number(String(nextM.key).slice(5)) || 0;
        var phtml = '<div class="pnl-hist-pending-title">' + pmon + '월 예정지출</div>';
        nextM.pendingExpenses.forEach(function (pe) {
          phtml += '<div class="pnl-hist-pending-row"><span>' + esc(pe.name) + '</span><strong>−' + fmt(pe.amount) + '원</strong></div>';
          if (pe.note) phtml += '<div class="pnl-hist-pending-note">' + esc(simple ? simpleViewText(pe.note) : pe.note) + '</div>';
        });
        pendEl.innerHTML = phtml;
        pendEl.hidden = false;
      } else {
        pendEl.innerHTML = '';
        pendEl.hidden = true;
      }
    }

    /* v0.1.121: 카드 하단 긴 각주(#pnlHistNote) 문구 제거 — 지시 "복잡한 말들은 빼" (숫자·구분 줄만 남긴다) */
    if ($('pnlHistNote')) $('pnlHistNote').textContent = '';
  }

  function setPnlHistMonth(key) {
    if (!key) return;
    pnlHistMonthKey = key;
    renderPnlHistory();
  }
  if ($('pnlHistSelect')) $('pnlHistSelect').addEventListener('change', function (e) { setPnlHistMonth(e.target.value); });
  if ($('pnlHistPrevBtn')) $('pnlHistPrevBtn').addEventListener('click', function () {
    var list = pnlHistList(); var m = pickPnlHistMonth(list); var i = list.indexOf(m);
    if (i > 0) setPnlHistMonth(list[i - 1].key);
  });
  if ($('pnlHistNextBtn')) $('pnlHistNextBtn').addEventListener('click', function () {
    var list = pnlHistList(); var m = pickPnlHistMonth(list); var i = list.indexOf(m);
    if (i >= 0 && i < list.length - 1) setPnlHistMonth(list[i + 1].key);
  });
  if ($('pnlHistBars')) $('pnlHistBars').addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-hist-month]') : null;
    if (b) setPnlHistMonth(b.getAttribute('data-hist-month'));
  });

  // 지출 편집
  $('expenseList').addEventListener('input', function (e) {
    var row = e.target.closest('.expense-row');
    if (!row) return;
    var store = activeStore();
    var idx = Number(row.dataset.idx);
    if (!store.expenses[idx]) return;
    if (e.target.classList.contains('expense-name')) store.expenses[idx].name = e.target.value;
    if (e.target.classList.contains('expense-amount')) {
      formatCommaInput(e.target);
      store.expenses[idx].amount = Math.max(0, parseNumber(e.target.value));
    }
    saveState();
    $('expenseTotal').textContent = fmt(totalExpenses(store)) + '원';
    renderProfit(store);
  });
  $('expenseList').addEventListener('click', function (e) {
    var del = e.target.closest('.expense-del');
    if (!del) return;
    var row = del.closest('.expense-row');
    var store = activeStore();
    var idx = Number(row.dataset.idx);
    store.expenses.splice(idx, 1);
    saveState();
    renderExpenses(store);
    renderProfit(store);
    toast('지출 항목을 삭제했어요');
  });
  $('addExpenseBtn').addEventListener('click', function () {
    var store = activeStore();
    if (!Array.isArray(store.expenses)) store.expenses = [];
    store.expenses.push({ name: '새 지출 항목', amount: 0 });
    saveState();
    renderExpenses(store);
    renderProfit(store);
    var inputs = $('expenseList').querySelectorAll('.expense-name');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });
  $('resetExpensesBtn').addEventListener('click', function () {
    var store = activeStore();
    store.expenses = defaultExpensesFor(store);
    saveState();
    renderExpenses(store);
    renderProfit(store);
    toast('기본 지출로 복원했어요');
  });

  // 업장 시간 설정 (v0.1.64: 카드 제거 — 입력칸이 없으면 바인딩 생략)
  function bindSetting(id, key) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('change', function () {
      var store = activeStore();
      var value = el.value;
      if (key === 'checks') {
        value = parseTimes(value).join(', ');
        el.value = value;
      } else {
        var n = normTime(value);
        if (!n) { el.value = store.settings[key]; toast('시간 형식을 확인해 주세요'); return; }
        value = n;
      }
      store.settings[key] = value;
      saveState();
      renderTimeline(store);
      toast('업장 시간을 저장했어요');
    });
  }
  bindSetting('setCutoff', 'cutoff');
  bindSetting('setArrival', 'arrival');
  bindSetting('setChecks', 'checks');
  bindSetting('setPriceAm', 'priceAm');
  bindSetting('setPricePm', 'pricePm');

  // 테마 (v0.1.83: 라이트 | 밤낮 자동 | 다크 세그먼트 — 시작 시 initTheme() 에서 바인딩)

  /* ------------------------------------------------------------------ */
  /* 김소장 API Worker 연동                                               */
  /* 미입금 경고 배너 · 주문 확인·수정 팝업 · iOS Web Push 알림            */
  /* ------------------------------------------------------------------ */
  var serverState = { loaded: false, ok: false, pendingOrder: null, unpaidAlert: null, reportNotice: null, reportHistory: [], at: null, error: null };
  var serverStateFetching = false;
  var OC_FUELS = ['diesel', 'gasoline', 'premium', 'kerosene'];
  /* 주문 확인 모달 개편(v0.1.109) — 경유·무연은 1대(28,000L) 기준 차량 칸으로 분리(번호 라벨 없음),
     고급·등유는 현실 소량 단위 원터치 칩. 제출 payload(items: 유종별 합산 qty)는 기존 Worker 스키마 그대로다. */
  var OC_TRUCK_FUELS = ['diesel', 'gasoline'];
  var OC_TRUCK_FULL = 28000;
  var OC_TRUCK_PRESETS = [28000, 24000, 20000, 16000, 12000, 8000];
  var OC_SMALL_PRESETS = { premium: [8000, 12000, 16000, 20000], kerosene: [4000, 8000, 12000, 16000] };
  var OC_SMALL_DEFAULT = { premium: 16000, kerosene: 4000 };
  var ocDraft = {};   // 모달에서 편집 중인 주문 초안 { diesel: { checked, trucks: [...] }, premium: { checked, qty, custom } ... }
  var ocSubmitting = false;
  var ocModalOrderId = null;      // 지금 모달에 떠 있는 주문안 orderId
  var ocDismissedOrderId = null;  // 사용자가 모달의 닫기(×)로 닫아 둔 주문안 orderId (세션 중)
  var ocDecidedOrders = {};       // 이미 보류/주문하기를 전달한 orderId (재오픈 방지)

  function apiFetch(path, options) {
    return fetch(API_BASE + path, options).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var e = new Error('HTTP ' + res.status);
          e.data = data;
          e.status = res.status;
          throw e;
        }
        return data;
      });
    });
  }

  // 입금액 공식: 채권잔액 + max(0, (출하대기주문 + 신규 주문 합계) − 여신한도)
  // newOrderSum = 0이면 주문 전 현재 필요 입금액, 신규 주문 합계를 넣으면 주문 후 필요 입금액.
  function depositBreakdown(store, newOrderSum) {
    var d = (store && store.deposit) || {};
    var lim = Number(d.creditLimit) || 0;
    var ar = Number(d.arBalance) || 0;
    var wait = Number(d.waitAmount) || 0;
    var add = Number(newOrderSum) || 0;
    var excess = Math.max(0, wait + add - lim);
    return { limit: lim, ar: ar, wait: wait, add: add, excess: excess, required: ar + excess, linked: lim > 0 };
  }

  function requiredDepositFor(store) {
    return depositBreakdown(store, 0).required;
  }

  var serverStateEtag = null;   // v0.1.106: /api/state ETag — If-None-Match → 304 이면 본문 없이 유지
  function fetchServerState() {
    if (isGonjiamMode()) return Promise.resolve(false);   // v0.1.36: 곤지암 전용 진입은 돌고래 Worker 상태를 읽지 않는다
    if (serverStateFetching) return Promise.resolve(false);
    serverStateFetching = true;
    var headers = {};
    if (serverStateEtag) headers['If-None-Match'] = serverStateEtag;
    return fetch(API_BASE + '/api/state', { cache: 'no-store', headers: headers }).then(function (res) {
      if (res && res.status === 304) {
        serverStateFetching = false;
        serverState.loaded = true;
        serverState.ok = true;
        serverState.error = null;
        serverState.at = new Date();
        return true;
      }
      if (!res || !res.ok) {
        var e304 = new Error('HTTP ' + (res ? res.status : 'error'));
        throw e304;
      }
      var et = (res.headers && res.headers.get) ? res.headers.get('ETag') : null;
      if (et) serverStateEtag = et;
      return res.json().catch(function () { return {}; }).then(function (data) {
        serverStateFetching = false;
        serverState.loaded = true;
        serverState.ok = true;
        serverState.error = null;
        serverState.at = new Date();
        serverState.pendingOrder = data && data.pendingOrder ? data.pendingOrder : null;
        serverState.unpaidAlert = data && data.unpaidAlert ? data.unpaidAlert : null;
        serverState.reportNotice = data && data.reportNotice ? data.reportNotice : null;
        // v0.1.35: 주차별 수급보고 이력(최신순 최대 20주)
        serverState.reportHistory = data && Array.isArray(data.reportHistory) ? data.reportHistory : [];
        renderServerBanners();
        syncOrderModalWithState();
        syncReportNoticeModal();
        return true;
      });
    }).catch(function (err) {
      serverStateFetching = false;
      serverState.loaded = true;
      serverState.ok = false;
      serverState.error = (err && err.message) ? err.message : 'error';
      renderServerBanners();
      return false;
    });
  }

  
  function heldOrderList(store) {
    var list = (store && store.recentOrders) || [];
    return list.filter(function (o) {
      var st = String((o && o.status) || '').trim();
      if (!st) return false;
      if (st.indexOf('취소') >= 0 || st.indexOf('입고완료') >= 0 || st.indexOf('출하완료') >= 0) return false;
      return st.indexOf('보류') >= 0 || st.indexOf('입금대기') >= 0;
    });
  }
  /* 보류주문 설명에 적힌 `입금 38,777,306원` 같은 필요 입금액을 모아 합계를 낸다(서버 값이 없을 때 폴백) */
  function heldOrderAmount(list) {
    var sum = 0;
    (list || []).forEach(function (o) {
      var d = String((o && o.desc) || '');
      var re = /입금\s*([0-9][0-9,]*)\s*원/g;
      var m;
      while ((m = re.exec(d)) !== null) {
        var n = Number(m[1].replace(/,/g, ''));
        if (isFinite(n) && n > 0) sum += n;
      }
    });
    return sum;
  }

  function renderServerBanners() {
    var store = activeStore();
    var gonjiam = isGonjiamStation();
    // 1) 입금 배너 (v0.1.74: 돌고래·곤지암 공통)
    //    - 보류주문(보류·입금대기) 1건 이상 또는 서버 미입금 알림(unpaidAlert) 활성 → 기존 빨간 경고
    //    - 보류주문 0건 → 빨간 경고를 걷어내고 차분한 초록 톤 `입금할 금액 없음`
    var banner = $('unpaidAlertBanner');
    if (banner) {
      var alert = (!gonjiam && serverState.unpaidAlert && serverState.unpaidAlert.active !== false) ? serverState.unpaidAlert : null;
      var held = heldOrderList(store);
      var heldCount = held.length;
      if (!gonjiam && serverState.pendingOrder && serverState.pendingOrder.status === 'held') heldCount += 1;
      var bd = depositBreakdown(store, 0);
      var computed = Math.max(0, Number(bd.required) || 0);
      var alertAmount = alert ? (Number(alert.amount) || 0) : 0;
      var amount = Math.max(computed, alertAmount, heldOrderAmount(held));
      if (heldCount > 0 || alert) {
        var due = (alert && alert.dueTime) ? alert.dueTime : '18:00';
        banner.classList.remove('is-calm');
        if (amount > 0) {
          banner.innerHTML = '<span class="banner-icon" aria-hidden="true">⚠️</span><span class="banner-text">입금 필요: <strong>' + fmt(amount) + '원</strong> · ' + esc(due) + ' 전</span>';
        } else {
          banner.innerHTML = '<span class="banner-icon" aria-hidden="true">⚠️</span><span class="banner-text">입금 필요 · 보류주문 ' + heldCount + '건</span>';
        }
        banner.hidden = false;
      } else {
        banner.classList.add('is-calm');
        banner.innerHTML = '<span class="banner-icon" aria-hidden="true">✓</span><span class="banner-text"><strong>입금할 금액 없음</strong><span class="banner-sub">보류주문 0건 · 기존 채권잔액 ' + fmt(bd.ar) + '원</span></span>';
        banner.hidden = false;
      }
    }
    // 2) 주문 확인 대기 배너 (돌고래 전용 — 곤지암 화면에는 돌고래 Worker pendingOrder 를 섞지 않는다)
    var ob = $('pendingOrderBanner');
    if (ob) {
      var p = gonjiam ? null : serverState.pendingOrder;
      if (p && p.status === 'pending') {
        var sub = p.arrivalDate || p.title || '';
        ob.innerHTML = '<span class="banner-icon" aria-hidden="true">🧾</span><span class="banner-text">오늘 주문 확인 대기' + (sub ? ' · ' + esc(sub) : '') + '</span><span class="banner-go">확인 ›</span>';
        ob.hidden = false;
      } else {
        ob.hidden = true;
      }
    }
  }

  function storeFuelVolumes(store) {
    var totals = { diesel: 0, gasoline: 0, premium: 0, kerosene: 0 };
    (store.tanks || []).forEach(function (t) {
      if (totals.hasOwnProperty(t.fuel)) totals[t.fuel] += Number(t.vol) || 0;
    });
    return totals;
  }

  function stockSummaryText(store) {
    var v = storeFuelVolumes(store);
    return OC_FUELS.map(function (f) { return FUELS[f].label + ' ' + fmt(v[f]) + 'L'; }).join(' · ');
  }

  function findPendingItem(order, fuel) {
    if (!order || !Array.isArray(order.items)) return null;
    for (var i = 0; i < order.items.length; i++) {
      if (order.items[i] && order.items[i].fuel === fuel) return order.items[i];
    }
    return null;
  }

  function ocIsTruckFuel(fuel) { return OC_TRUCK_FUELS.indexOf(fuel) >= 0; }

  // 합계 리터를 1대(28,000L) 기준 칸으로 분해 — 112,000 → [28,000 × 4] · 76,000 → [28,000, 28,000, 20,000]
  function ocSplitTruckQtys(qty) {
    var total = Math.round(Number(qty) || 0);
    if (!(total > 0)) return [];
    var n = Math.ceil(total / OC_TRUCK_FULL);
    var out = [];
    for (var i = 0; i < n - 1; i++) out.push(OC_TRUCK_FULL);
    out.push(total - OC_TRUCK_FULL * (n - 1));
    return out;
  }

  function ocTruckLiters(trucks) {
    var q = 0;
    (trucks || []).forEach(function (t) { q += Math.max(0, Math.round(Number(t) || 0)); });
    return q;
  }

  function ocTruckSummaryText(trucks) {
    var n = 0, q = 0;
    (trucks || []).forEach(function (t) {
      var v = Math.max(0, Math.round(Number(t) || 0));
      if (v > 0) { n += 1; q += v; }
    });
    return n + '대 · ' + fmt(q) + 'L';
  }

  function ocDraftFromOrder(order) {
    var draft = {};
    OC_FUELS.forEach(function (fuel) {
      var it = findPendingItem(order, fuel);
      var qty = it ? Math.round(Number(it.qty) || 0) : 0;
      if (ocIsTruckFuel(fuel)) {
        draft[fuel] = { checked: qty > 0, trucks: qty > 0 ? ocSplitTruckQtys(qty) : [OC_TRUCK_FULL] };
      } else {
        var presets = OC_SMALL_PRESETS[fuel] || [];
        var val = qty > 0 ? qty : (OC_SMALL_DEFAULT[fuel] || 0);
        draft[fuel] = { checked: qty > 0, qty: val, custom: presets.indexOf(val) < 0 };
      }
    });
    return draft;
  }

  function ocTruckOptionsHtml(val) {
    var v = Math.round(Number(val) || 0);
    var isPreset = OC_TRUCK_PRESETS.indexOf(v) >= 0;
    var html = '';
    OC_TRUCK_PRESETS.forEach(function (p) {
      html += '<option value="' + p + '"' + ((isPreset && p === v) ? ' selected' : '') + '>' + fmt(p) + 'L</option>';
    });
    html += '<option value="custom"' + (isPreset ? '' : ' selected') + '>직접 입력</option>';
    return html;
  }

  function ocTruckRowHtml(fuel, idx, val) {
    var v = Math.round(Number(val) || 0);
    var isPreset = OC_TRUCK_PRESETS.indexOf(v) >= 0;
    var label = esc(FUELS[fuel].label);
    return '<div class="oc-truck-row">' +
      '<select class="inp oc-truck-sel" id="ocSel_' + fuel + '_' + idx + '" aria-label="' + label + ' 수량">' +
        ocTruckOptionsHtml(v) +
      '</select>' +
      '<input class="inp oc-truck-custom" id="ocTruckCustom_' + fuel + '_' + idx + '" type="number" inputmode="numeric" min="0" step="500" placeholder="직접 입력 (L)" value="' + (isPreset ? '' : v) + '"' + (isPreset ? ' hidden' : '') + ' aria-label="' + label + ' 직접 입력(L)">' +
    '</div>';
  }

  // 차량 칸 추가/삭제 — 최솟값 1칸은 유지
  function ocApplyTruckStep(st, step) {
    if (!st) return false;
    if (!st.trucks) st.trucks = [];
    if (step === 'plus') { st.trucks.push(OC_TRUCK_FULL); return true; }
    if (step === 'minus' && st.trucks.length > 1) { st.trucks.pop(); return true; }
    return false;
  }

  // 차량 칸 select — 'custom' 이면 숫자 입력칸에서 받는다(값은 유지)
  function ocApplyTruckSelect(st, idx, value) {
    if (!st || !st.trucks) return false;
    if (value === 'custom') return false;
    st.trucks[idx] = Number(value) || 0;
    return true;
  }

  // 소량 유종(고급·등유) 원터치 칩 — 누르면 체크되고 수량이 바뀐다
  function ocApplyChip(st, chip) {
    if (!st) return;
    st.checked = true;
    if (chip === 'custom') {
      st.custom = true;
    } else {
      st.qty = Number(chip) || 0;
      st.custom = false;
    }
  }

  // 유종 카드 1개 HTML — 차량 칸에는 1차·2차·1대·2대 같은 번호 라벨을 붙이지 않는다(v0.1.109)
  function ocItemCardHtml(fuel, st) {
    var label = esc(FUELS[fuel].label);
    var checked = !!(st && st.checked);
    var isTruck = ocIsTruckFuel(fuel);
    var html = '<div class="oc-item' + (checked ? ' is-checked' : '') + '" data-fuel="' + fuel + '" id="ocItem_' + fuel + '">' +
      '<div class="oc-item-head">' +
        '<label class="oc-item-main">' +
          '<input type="checkbox" class="oc-check" id="ocChk_' + fuel + '"' + (checked ? ' checked' : '') + '>' +
          '<span class="oc-dot ' + FUELS[fuel].className + '" aria-hidden="true"></span>' +
          '<span class="oc-item-name">' + label + '</span>' +
        '</label>';
    if (isTruck) {
      if (checked) {
        var trucks = (st && st.trucks) || [];
        html += '<span class="oc-item-sum" id="ocSum_' + fuel + '">' + ocTruckSummaryText(trucks) + '</span>' +
          '<span class="oc-truck-ctl">' +
            '<button type="button" class="oc-step oc-step-minus" data-oc-step="minus" data-fuel="' + fuel + '" aria-label="' + label + ' 한 대 빼기"' + (trucks.length <= 1 ? ' disabled' : '') + '>−</button>' +
            '<button type="button" class="oc-step oc-step-plus" data-oc-step="plus" data-fuel="' + fuel + '" aria-label="' + label + ' 한 대 추가">+차</button>' +
          '</span>';
      }
      var rows = '';
      if (st) (st.trucks || []).forEach(function (t, i) { rows += ocTruckRowHtml(fuel, i, t); });
      html += '</div>' +
        '<div class="oc-trucks" id="ocTrucks_' + fuel + '"' + (checked ? '' : ' hidden') + '>' + rows + '</div>';
    } else {
      html += '</div>';
      var presets = OC_SMALL_PRESETS[fuel] || [];
      var chips = '';
      presets.forEach(function (p) {
        var on = !!st && !st.custom && Math.round(Number(st.qty) || 0) === p;
        chips += '<button type="button" class="oc-chip' + (on ? ' is-active' : '') + '" data-chip="' + p + '" data-fuel="' + fuel + '">' + fmt(p) + 'L</button>';
      });
      var customOn = !!(st && st.custom);
      chips += '<button type="button" class="oc-chip' + (customOn ? ' is-active' : '') + '" data-chip="custom" data-fuel="' + fuel + '">직접 입력</button>';
      html += '<div class="oc-chips' + (checked ? '' : ' is-off') + '" id="ocChips_' + fuel + '">' + chips + '</div>' +
        '<input class="inp oc-custom oc-small-custom" id="ocCustom_' + fuel + '" type="number" inputmode="numeric" min="0" step="100" placeholder="직접 입력 (L)" value="' + (customOn ? (Math.round(Number(st && st.qty) || 0) || '') : '') + '"' + (customOn ? '' : ' hidden') + ' aria-label="' + label + ' 직접 입력(L)">';
    }
    html += '</div>';
    return html;
  }

  function renderOcItems() {
    var el = $('ocItems');
    if (!el) return;
    el.innerHTML = OC_FUELS.map(function (fuel) { return ocItemCardHtml(fuel, ocDraft[fuel]); }).join('');
  }

  function buildOrderItemRows(order) {
    ocDraft = ocDraftFromOrder(order || {});
    renderOcItems();
  }

  function ocDraftItems(draft) {
    var order = serverState.pendingOrder || {};
    var items = [];
    OC_FUELS.forEach(function (fuel) {
      var st = draft && draft[fuel];
      if (!st || !st.checked) return;
      var qty = ocIsTruckFuel(fuel) ? ocTruckLiters(st.trucks) : Math.max(0, Math.round(Number(st.qty) || 0));
      if (!qty || qty <= 0) return;
      var orig = findPendingItem(order, fuel);
      var unitPrice = null;
      if (orig && orig.unitPrice != null && isFinite(Number(orig.unitPrice))) unitPrice = Number(orig.unitPrice);
      else if (order.unitPrices && order.unitPrices[fuel] != null && isFinite(Number(order.unitPrices[fuel]))) unitPrice = Number(order.unitPrices[fuel]);
      var row = { fuel: fuel, qty: qty };
      if (unitPrice != null && unitPrice > 0) row.unitPrice = unitPrice;
      items.push(row);
    });
    return items;
  }

  function ocDraftTotals(draft) {
    var trucks = 0, liters = 0, smallOn = false;
    OC_FUELS.forEach(function (fuel) {
      var st = draft && draft[fuel];
      if (!st || !st.checked) return;
      if (ocIsTruckFuel(fuel)) {
        (st.trucks || []).forEach(function (t) {
          var v = Math.max(0, Math.round(Number(t) || 0));
          if (v > 0) { trucks += 1; liters += v; }
        });
      } else {
        var q = Math.max(0, Math.round(Number(st.qty) || 0));
        if (q > 0) { liters += q; smallOn = true; }
      }
    });
    if (trucks === 0 && smallOn) trucks = 1;   // 소량 유종만 선택해도 1대분으로 표시
    return { trucks: trucks, liters: liters };
  }

  function collectOrderItems() {
    return ocDraftItems(ocDraft);
  }

  // 상단 '총 주문 대수' · 하단 '신규 주문 합계 (N대 · XX,000L)' · 유종별 '4대 · 112,000L' 실시간 갱신
  function updateOcSums() {
    if (!ocDraft || !ocDraft[OC_FUELS[0]]) return;
    OC_TRUCK_FUELS.forEach(function (fuel) {
      var el = $('ocSum_' + fuel);
      var st = ocDraft[fuel];
      if (el) el.textContent = (st && st.checked) ? ocTruckSummaryText(st.trucks) : '';
    });
    var totals = ocDraftTotals(ocDraft);
    var topEl = $('ocTotalTrucks');
    if (topEl) topEl.textContent = '총 ' + totals.trucks + '대 (' + fmt(totals.liters) + 'L)';
    var unitsEl = $('ocTotalUnits');
    if (unitsEl) unitsEl.textContent = '(' + totals.trucks + '대 · ' + fmt(totals.liters) + 'L)';
  }

  function updateOcDeposit() {
    updateOcSums();
    var order = serverState.pendingOrder || {};
    var items = collectOrderItems();
    var el = $('ocDeposit');
    if (!el) return;
    var sum = 0;
    var priced = true; // 체크된 유종·수량 전부 단가가 있으면 true (아무것도 체크 안 했어도 합계 0으로 계산 가능)
    items.forEach(function (it) {
      if (it.unitPrice == null) { priced = false; return; }
      sum += it.qty * it.unitPrice;
    });
    var b = depositBreakdown(activeStore(), priced ? sum : 0);
    var hasServerExpected = order.expectedDeposit != null && isFinite(Number(order.expectedDeposit));
    var fallback = hasServerExpected ? Number(order.expectedDeposit) : null;
    var totalEl = $('ocOrderTotal');
    var detailEl = $('ocDepositDetail');

    if (priced && b.linked) {
      // 주문 후 필요 입금액 = 채권잔액 + max(0, (출하대기주문 + 신규 주문 합계) − 여신한도)
      el.textContent = fmt(b.required) + '원';
      if (totalEl) totalEl.textContent = fmt(sum) + '원';
      if (detailEl) {
        detailEl.textContent = '채권잔액 ' + fmt(b.ar) + ' + max(0, 출하대기 ' + fmt(b.wait) + ' + 신규 주문 ' + fmt(sum) + ' − 여신한도 ' + fmt(b.limit) + ')' +
          '\n= ' + fmt(b.ar) + ' + ' + fmt(b.excess) + ' = ' + fmt(b.required) + '원';
      }
    } else {
      // 여신 한도가 아직 0이거나 선택 유종의 단가가 없으면 서버가 계산한 expectedDeposit으로 폴백
      el.textContent = fallback != null ? fmt(fallback) + '원' : '—';
      if (totalEl) totalEl.textContent = priced ? fmt(sum) + '원' : '—';
      if (detailEl) {
        if (!priced) detailEl.textContent = '선택한 유종·수량의 단가가 없어 서버 계산값을 표시해요';
        else if (!b.linked) detailEl.textContent = '여신 한도 미연동 — 입금액 계산기 탭에서 여신한도를 확인해 주세요';
        else detailEl.textContent = fallback != null ? '서버가 계산한 예상 입금액' : '—';
      }
    }
  }

  function syncOcButtons() {
    var hold = $('ocHoldBtn');
    var app = $('ocApproveBtn');
    if (hold) hold.disabled = ocSubmitting;
    if (app) app.disabled = ocSubmitting;
  }

  function ocOrderKey(order) {
    return order && order.orderId != null ? String(order.orderId) : '';
  }

  // /api/state 결과에 맞춰 주문 확인 모달을 자동으로 열고 닫는다.
  // - pendingOrder(status=pending)가 있으면: 이미 보류/주문하기를 전달했거나 ×로 닫아 둔 주문이 아닌 한 자동 오픈
  // - pendingOrder가 없거나 completed/held 등으로 바뀌면: 열려 있던 모달을 자동으로 닫음 (배너는 renderServerBanners가 숨김)
  function syncOrderModalWithState() {
    var modal = $('orderConfirmModal');
    if (!modal) return;
    if (isGonjiamStation()) { if (!modal.hidden) closeModal('orderConfirmModal'); return; }   // v0.1.36: 곤지암 전용(및 v0.1.43 곤지암 전환)은 돌고래 주문 확인 팝업 금지
    var order = serverState.pendingOrder;
    var isPending = !!(order && order.status === 'pending');
    if (!isPending) {
      if (!modal.hidden) closeModal('orderConfirmModal');
      ocModalOrderId = null;
      ocDismissedOrderId = null;
      return;
    }
    var id = ocOrderKey(order);
    if (id && ocDecidedOrders[id]) return;
    if (id && ocDismissedOrderId === id) return;
    if (!modal.hidden && ocModalOrderId === id) return;
    openOrderModal();
  }

  /* ------------------------------------------------------------------ */
  
  
  /* - /api/state 의 reportNotice(최신 1건) · reportHistory(최신순 최대 20주) */
  /* - 닫으면 localStorage['ksj_report_dismissed']에 id 저장 → 같은 주차는 다시 안 뜸 */
  /* - 새 주차 id가 오면 다시 자동 오픈 · 이력에서 다시 본 주차는 닫아도 저장 안 함  */
  /* ------------------------------------------------------------------ */
  var REPORT_DISMISS_KEY = 'ksj_report_dismissed';
  var rnOpenId = null;   // 자동 오픈된 팝업 id (닫힘 저장 대상)
  var rnViewId = null;   // 지금 팝업에 표시 중인 주차 id

  function reportNoticeKey(n) {
    return n && n.id != null ? String(n.id) : '';
  }
  function readReportDismissedId() {
    try { return localStorage.getItem(REPORT_DISMISS_KEY) || ''; } catch (err) { return ''; }
  }
  function writeReportDismissedId(id) {
    try { localStorage.setItem(REPORT_DISMISS_KEY, id || ''); } catch (err) { /* ignore */ }
  }
  function markReportNoticeDismissed() {
    if (rnOpenId) writeReportDismissedId(rnOpenId);
    rnOpenId = null;
    rnViewId = null;
  }
  function reportSimpleTxt(v) {
    var s = String(v == null ? '' : v);
    return isSimpleView() ? simpleViewText(s) : s;
  }
  function reportWeekLabel(n) {
    if (!n) return '';
    var m = /(\d+)\s*주차/.exec(String(n.title || '') + ' ' + String(n.subtitle || ''));
    if (m) return m[1] + '주차';
    var idm = /(?:^|-)w(\d+)(?:-|$)/i.exec(String(n.id || ''));
    if (idm) return Number(idm[1]) + '주차';
    return '';
  }
  
  function reportBadgeLabel() {
    return isGonjiamStation() ? '곤지암' : '돌고래';
  }
  function reportModalTitle(n) {
    var wk = reportWeekLabel(n);
    if (wk) return wk + ' 유류 수급보고 완료';
    return reportSimpleTxt(n && n.title) || '주간 유류 수급보고 완료';
  }
  function reportModalPeriod(n) {
    var p = reportSimpleTxt(n && n.period);
    // 앞에 붙은 주차 중복(`52주차 · `) 제거
    return p.replace(/^\s*\d+\s*주차\s*[·•\-–—]?\s*/, '').trim();
  }
  function reportCleanSummary(v) {
    var s = String(v == null ? '' : v);
    // `(사업자번호 610-85-02516 통일)` · `(사업자등록번호 ...)` 괄호 문구 제거
    s = s.replace(/\s*[\(\[]\s*사업자(?:등록)?\s*번호[^\)\]]*[\)\]]/g, '');
    s = s.replace(/\s*사업자(?:등록)?\s*번호\s*[0-9\-]+(?:\s*통일)?/g, '');
    return s.replace(/\s{2,}/g, ' ').trim();
  }
  // "○○○ L (10차)" → { liters: "○○○ L", cars: "10차" }
  function reportInboundParts(s) {
    var t = String(s == null ? '' : s).trim();
    var out = { liters: t, cars: '' };
    var m = /^([\d,]+)\s*L\s*\(\s*([^()]*?차)\s*\)\s*$/i.exec(t);
    if (m) { out.liters = m[1] + ' L'; out.cars = m[2].trim(); }
    return out;
  }
  function reportHistoryList() {
    if (isGonjiamStation()) {
      // v0.1.40: 곤지암은 data/live.json gonjiam.reportHistory 를 업장 상태에서 읽는다 (돌고래 Worker 와 분리)
      var gs = activeStore();
      var gl = (gs && Array.isArray(gs.reportHistory)) ? gs.reportHistory.slice() : [];
      return gl.filter(function (n) { return n && n.active !== false; });
    }
    var list = Array.isArray(serverState.reportHistory) ? serverState.reportHistory.slice() : [];
    if (!list.length && serverState.reportNotice) list = [serverState.reportNotice];
    return list.filter(function (n) { return n && n.active !== false; });
  }

  function syncReportNoticeModal() {
    var modal = $('reportNoticeModal');
    renderReportHistoryCard();
    if (isGonjiamStation()) {   // v0.1.36: 곤지암 전용(및 v0.1.43 곤지암 전환) — 돌고래 주간 수급보고 팝업 금지
      if (modal && !modal.hidden) closeModal('reportNoticeModal');
      return;
    }
    if (!modal) return;
    var n = serverState.reportNotice;
    var active = !!(n && n.active !== false);
    if (!active) {
      if (!modal.hidden && rnOpenId) { rnOpenId = null; closeModal('reportNoticeModal'); }
      return;
    }
    var id = reportNoticeKey(n);
    if (id && id === readReportDismissedId()) return;
    if (!modal.hidden) return; // 이미 열려 있으면(이력에서 다시 본 주차 포함) 건드리지 않는다
    openReportNoticeModal(n, { auto: true });
  }

  function openReportNoticeModal(n, opts) {
    var modal = $('reportNoticeModal');
    if (!modal || !n) return;
    var auto = !!(opts && opts.auto);
    rnViewId = reportNoticeKey(n);
    rnOpenId = auto ? rnViewId : null;
    // 안소현님 ?mode=s 전용 보기에서도 금지 단어(전쟁지원금·지원금 등)는 걸러낸다.
    var txt = reportSimpleTxt;
    // v0.1.75: 배지 `📊 돌고래`(지점명) · 제목 `{week}주차 유류 수급보고 완료` · 부제 `{period}`만 (중복 제거)
    var badgeEl = $('rnBadge');
    if (badgeEl) badgeEl.textContent = reportBadgeLabel();
    var title = reportModalTitle(n);
    $('rnTitle').textContent = title;
    var period = reportModalPeriod(n);
    $('rnPeriod').textContent = period;
    $('rnPeriod').hidden = !period;

    // v0.1.75: 요약 박스에서 `(사업자번호 ... 통일)` 괄호 문구 제거
    var summary = txt(reportCleanSummary(txt(n.summary)));
    $('rnSummary').hidden = !summary;
    $('rnSummary').textContent = shortFuelLabel(summary);

    // v0.1.35 히어로: 일평균 판매 XXX 드럼(가장 크게) + 41,717 L/일 · 주간 총 입하 10차 (○○○ L)
    var avgDrums = txt(n.avgDrums);
    var avgLiters = txt(n.avgLiters);
    var totalInbound = txt(n.totalInbound) || txt(n.inbound);
    var totalSales = txt(n.totalSales);
    var hero = $('rnHero');
    if (hero) {
      hero.hidden = !avgDrums;
      $('rnAvgDrums').textContent = avgDrums || '—';
      var ib = reportInboundParts(totalInbound);
      var subParts = [];
      if (avgLiters) subParts.push(avgLiters.replace(/\s*L\s*$/i, '') + ' L/일');
      if (totalInbound) subParts.push('주간 총 입하 ' + (ib.cars ? ib.cars + ' (' + ib.liters + ')' : totalInbound));
      var subEl = $('rnHeroSub');
      subEl.textContent = subParts.join(' · ');
      subEl.hidden = !subParts.length;
      var salesEl = $('rnHeroSales');
      salesEl.textContent = totalSales ? '주간 총 판매 ' + totalSales : '';
      salesEl.hidden = !totalSales;
    }

    // 유종별 1주일 요약 표: 유종 | 입하 (차수·L) | 일평균 드럼 (+ L)
    var rows = Array.isArray(n.rows) ? n.rows.filter(function (r) {
      return r && (r.fuel || r.inbound || r.avg || r.avgL);
    }) : [];
    var wrap = $('rnRowsWrap');
    if (wrap) {
      wrap.hidden = !rows.length;
      $('rnRows').innerHTML = rows.map(function (r) {
        var fuel = txt(r.fuel), inbound = txt(r.inbound), avg = txt(r.avg), avgL = txt(r.avgL);
        return '<div class="rn-row">' +
          '<span class="rn-fuel">' + esc(shortFuelLabel(fuel)) + '</span>' +
          '<span class="rn-inbound">' + esc(inbound || '—') + '</span>' +
          '<span class="rn-avg-cell"><strong class="rn-avg">' + esc(avg || '—') + '</strong>' +
            ((avgL || r.sales) ? '<small class="rn-avg-l">' + esc([avgL, r.sales ? ('판매 ' + txt(r.sales)) : ''].filter(Boolean).join(' · ')) + '</small>' : '') +
          '</span>' +
        '</div>';
      }).join('');
    }

    // 하단 3칸 요약: 기초 · 총 입하 · 기말
    var start = txt(n.startStock), end = txt(n.endStock);
    var inboundShort = reportInboundParts(totalInbound).liters;
    $('rnKpis').hidden = !(start || totalInbound || end);
    $('rnStartStock').textContent = start || '—';
    $('rnTotalInbound').textContent = inboundShort || '—';
    $('rnEndStock').textContent = end || '—';

    // v0.1.75: `※ ... 요약으로 정리했어요.` note 라인은 표시하지 않는다 (제출 시각은 그대로 유지)
    var noteEl = $('rnNote');
    if (noteEl) { noteEl.textContent = ''; noteEl.hidden = true; }

    // v0.1.78: 📊 판매량 분석 요약 박스 — n.insights(문자열 배열)가 있을 때만 표시 · 없거나 빈 배열이면 hidden
    var insEl = $('rnInsights');
    if (insEl) {
      var insLines = (Array.isArray(n.insights) ? n.insights : []).map(function (s) {
        return shortFuelLabel(txt(s)).trim();
      }).filter(function (s) { return !!s; }).slice(0, 4);
      insEl.hidden = !insLines.length;
      insEl.innerHTML = insLines.length
        ? '<div class="rn-insights-head"><span aria-hidden="true">📊</span> 판매량 분석 요약</div>' +
          '<ul class="rn-insights-list">' + insLines.map(function (line) {
            return '<li>' + esc(line) + '</li>';
          }).join('') + '</ul>'
        : '';
    }

    var submitted = txt(n.submittedAt);
    $('rnSubmitted').hidden = !submitted;
    $('rnSubmitted').textContent = submitted ? '제출 ' + submitted : '';

    modal.setAttribute('data-report-id', rnViewId || '');
    modal.setAttribute('data-report-mode', auto ? 'auto' : 'history');
    openModal('reportNoticeModal');
  }

  
  function renderReportHistoryCard() {
    var card = $('reportHistCard');
    if (!card) return;
    var isGon = isGonjiamStation();
    var list = reportHistoryList();
    var goBtn = card.querySelector('.rhc-go');
    if (!list.length) {
      if (isGon) {
        // v0.1.36: 곤지암셀프 수급보고가 없을 때는 빈 상태 안내만 보여 준다
        $('rhcSubMain').textContent = '아직 등록된 수급보고가 없어요';
        if (goBtn) goBtn.hidden = true;
        card.hidden = false;
        return;
      }
      card.hidden = true;
      return;
    }
    var latest = list[0];
    var week = reportSimpleTxt(reportWeekLabel(latest)) || reportSimpleTxt(latest.title) || '수급보고';
    var avg = reportSimpleTxt(latest.avgDrums);
    var mainParts = [week];
    if (avg) mainParts.push('일평균 ' + avg + '드럼');
    $('rhcSubMain').textContent = mainParts.join(' · ');
    if (goBtn) goBtn.hidden = false;
    card.hidden = false;
  }

  /* ------------------------------------------------------------------ */
  
  /*   - data/live.json dolgorae.priceAdvice / gonjiam.priceAdvice             */
  /*     (매일 09:12 유가 모니터링이 갱신)                                      */
  /*   - 지금 보고 있는 지점의 제안만 — 돌고래면 돌고래 것, 곤지암이면 곤지암 것  */
  /*   - 표시 대상: 전체 공개 — 대표님 · ?mode=s(안소현님) · gonjiam.html(어머님) · ?mode=ops(아버님·주시현님) */
  /*   - 날짜(priceAdvice.date)가 바뀌면 앱 진입 시 자동 팝업 1회                 */
  /*   - 닫으면 지점별 localStorage 'ksj_price_advice_seen_date_dolgorae' /      */
  /*     'ksj_price_advice_seen_date_gonjiam' 에 오늘 날짜 기록                 */
  /*   - 팝업 구성: 한 줄 결론(headline) · 무연/경유 한 줄 가격 · 2~3줄 핵심 팩트(facts) */
  /*     · 경쟁사/사입가 · 기준 시각 · 확인 버튼                                  */
  /*   - 현황 탭 '오피넷 주변 유가' 카드 아래 '💡 오늘의 가격 제안 보기'로 재열람 */
  /* ------------------------------------------------------------------ */
  var PRICE_ADVICE_SEEN_KEY_PREFIX = 'ksj_price_advice_seen_date_';

  



  var priceAdviceDeepLinkPending = false;
  var priceAdviceDeepLinkActive = false;
  (function initPriceAdviceDeepLink() {
    try {
      if (new URLSearchParams(location.search).get('action') === 'price-advice') priceAdviceDeepLinkPending = true;
    } catch (err) { priceAdviceDeepLinkPending = false; }
  })();
  /* URL 에서 action=price-advice 만 지운다 — mode · u · station · tab 같은 다른 쿼리와 hash 는 그대로 둔다 */
  function clearPriceAdviceDeepLinkParam() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('action') !== 'price-advice') return;
      q.delete('action');
      var qs = q.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || ''));
    } catch (err) { /* ignore */ }
  }

  








  function pageKeyOfPathname(pathname) {
    var p = String(pathname || '');
    if (/\/$/.test(p)) p = p + 'index.html';   // scope 루트('./') 와 'index.html' 은 같은 페이지
    return p;
  }
  function handleServiceWorkerOpenUrl(rawUrl) {
    var u;
    try { u = new URL(String(rawUrl || ''), location.href); } catch (err) { return; }
    if (!u || u.origin !== location.origin) return;
    var currentPath = location.pathname;
    if (pageKeyOfPathname(u.pathname) !== pageKeyOfPathname(currentPath)) {
      setTimeout(function () {
        if (pageKeyOfPathname(location.pathname) === pageKeyOfPathname(currentPath)) location.assign(u.href);
      }, 350);
      return;
    }
    var action = '';
    var chat = '';
    try {
      var q = new URLSearchParams(u.search || '');
      action = q.get('action') || '';
      chat = q.get('chat') || '';
    } catch (err) { /* ignore */ }
    if (action === 'price-advice') {
      priceAdviceDeepLinkPending = true;
      syncPriceAdviceModal();
      return;
    }
    if (action === 'order-confirm') {
      if (!isGonjiamStation()) openOrderConfirmFromPush();
      return;
    }
    if (chat === '1') {
      activateTab('orders');
    }
  }
  
  function openOrderConfirmFromPush() {
    if (isGonjiamStation()) return;
    activateTab('order');
    function tryOpenPending() {
      var po = serverState.pendingOrder;
      if (po && po.status === 'pending') {
        ocDismissedOrderId = null;
        var m = $('orderConfirmModal');
        if (m && m.hidden) openOrderModal();
        return true;
      }
      return false;
    }
    if (tryOpenPending()) return;
    // 서버 상태가 아직 없으면 한 번 새로 받아온 뒤 다시 확인한다
    try {
      fetchServerState().then(function () { tryOpenPending(); }).catch(function () { /* ignore */ });
    } catch (err) { /* ignore */ }
  }

  function paNum(v) {
    if (v == null || v === '') return null;
    var n = Number(String(v).replace(/−/g, '-').replace(/[^\d.\-+]/g, ''));
    return isFinite(n) ? n : null;
  }

  /* live.json 원본을 UI 가 쓰기 좋은 모양으로 정리한다. date 형식이 아니면 버린다. */
  function normalizePriceAdvice(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var date = String(raw.date || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    function fuel(o) {
      if (!o || typeof o !== 'object') return null;
      var cur = paNum(o.current), tgt = paNum(o.target), delta = paNum(o.delta);
      if (delta == null) delta = (cur != null && tgt != null) ? (tgt - cur) : 0;
      var action = o.action != null && String(o.action).trim() ? String(o.action).trim()
        : (delta > 0 ? '인상' : delta < 0 ? '인하' : '유지');
      return {
        action: action,
        delta: Math.round(delta),
        current: cur != null ? Math.round(cur) : null,
        target: tgt != null ? Math.round(tgt) : null
      };
    }
    var gas = fuel(raw.gasoline), die = fuel(raw.diesel);
    if (!gas && !die) return null;
    var comps = [];
    if (raw.competitors && typeof raw.competitors === 'object') {
      Object.keys(raw.competitors).forEach(function (k) {
        var c = raw.competitors[k];
        if (!c || typeof c !== 'object') return;
        comps.push({ name: String(k), gasoline: paNum(c.gasoline), diesel: paNum(c.diesel) });
      });
    }
    var pc = null;
    if (raw.purchaseCost && typeof raw.purchaseCost === 'object') {
      var pg = paNum(raw.purchaseCost.gasoline), pd = paNum(raw.purchaseCost.diesel);
      if (pg != null || pd != null) pc = { gasoline: pg, diesel: pd };
    }
    var facts = [];
    if (Array.isArray(raw.facts)) {
      facts = raw.facts.filter(function (t) { return t != null && String(t).trim(); })
        .map(function (t) { return String(t).trim(); }).slice(0, 3);
    }
    return {
      date: date,
      updatedAt: raw.updatedAt != null ? String(raw.updatedAt) : '',
      headline: raw.headline != null ? String(raw.headline) : '',
      facts: facts,
      gasoline: gas,
      diesel: die,
      competitors: comps,
      purchaseCost: pc
    };
  }

  /* 지금 보고 있는 지점(활성 업장)이 돌고래·곤지암일 때만 그 지점의 제안을 쓴다 */
  function priceAdviceStationId() {
    var act = activeStore();
    return (act && (act.id === 'dolgorae' || act.id === 'gonjiam')) ? act.id : '';
  }
  function priceAdviceStore() {
    var act = activeStore();
    return (act && (act.id === 'dolgorae' || act.id === 'gonjiam')) ? act : null;
  }
  function currentPriceAdvice() {
    var st = priceAdviceStore();
    return (st && st.priceAdvice) ? st.priceAdvice : null;
  }
  
  function canShowPriceAdvice() {
    return !!currentPriceAdvice();
  }
  function readPriceAdviceSeen() {
    var sid = priceAdviceStationId();
    if (!sid) return '';
    try { return localStorage.getItem(PRICE_ADVICE_SEEN_KEY_PREFIX + sid) || ''; } catch (err) { return ''; }
  }
  function writePriceAdviceSeen(d) {
    var sid = priceAdviceStationId();
    if (!sid) return;
    try { localStorage.setItem(PRICE_ADVICE_SEEN_KEY_PREFIX + sid, d || ''); } catch (err) { /* ignore */ }
  }
  function markPriceAdviceSeen() {
    var pa = currentPriceAdvice();
    if (pa && pa.date) writePriceAdviceSeen(pa.date);
  }
  function anyModalOpen(exceptId) {
    var list = document.querySelectorAll('.modal-backdrop:not([hidden])');
    for (var i = 0; i < list.length; i++) {
      if (list[i].id !== exceptId) return true;
    }
    return false;
  }
  
  function paFuelRowHtml(label, fuelKey, f) {
    if (!f) return '';
    var d = Number(f.delta) || 0;
    var cls = d > 0 ? 'is-up' : d < 0 ? 'is-down' : 'is-hold';
    var action = f.action || (d > 0 ? '인상' : d < 0 ? '인하' : '유지');
    var badge = d > 0 ? action + ' +' + fmt(d) + '원'
      : d < 0 ? action + ' −' + fmt(Math.abs(d)) + '원' : action;
    return '<div class="pa-fuel pa-' + fuelKey + ' ' + cls + '">' +
      '<span class="pa-fuel-name"><i class="fuel-dot fuel-' + (fuelKey === 'gasoline' ? 'gasoline' : 'diesel') + '" aria-hidden="true"></i>' + esc(label) + '</span>' +
      '<span class="pa-price">' +
        '<span class="pa-cur">' + (f.current != null ? fmt(f.current) : '—') + '</span>' +
        '<span class="pa-arrow" aria-hidden="true">→</span>' +
        '<span class="pa-target">' + (f.target != null ? fmt(f.target) : '—') + '</span>' +
        '<span class="pa-unit">원</span>' +
      '</span>' +
      '<span class="pa-badge">' + esc(badge) + '</span>' +
    '</div>';
  }
  function renderPriceAdviceModal(pa) {
    if (!pa) return;
    var dateEl = $('paDate');
    if (dateEl) dateEl.textContent = pa.date.replace(/-/g, '.');
    var h = $('paHeadline');
    if (h) h.textContent = pa.headline || '오늘의 가격 제안';
    var fuels = [];
    if (pa.gasoline) fuels.push(paFuelRowHtml('무연', 'gasoline', pa.gasoline));
    if (pa.diesel) fuels.push(paFuelRowHtml('경유', 'diesel', pa.diesel));
    var fw = $('paFuels');
    if (fw) fw.innerHTML = fuels.join('');
    
    var facts = (Array.isArray(pa.facts) ? pa.facts : []).map(function (t) { return String(t == null ? '' : t).trim(); }).filter(Boolean).slice(0, 3);
    if (isSimpleView()) facts = facts.map(simpleViewText).filter(Boolean);
    var fl = $('paFacts');
    if (fl) {
      fl.innerHTML = facts.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      fl.hidden = !facts.length;
    }
    var info = [];
    if (pa.competitors && pa.competitors.length) {
      info.push('<div class="pa-info-line"><span class="pa-info-k">경쟁사</span><span class="pa-info-v">' +
        pa.competitors.map(function (c) {
          return esc(c.name) + ' ' + (c.gasoline != null ? fmt(c.gasoline) : '–') + '/' + (c.diesel != null ? fmt(c.diesel) : '–');
        }).join(' · ') + '</span></div>');
    }
    if (pa.purchaseCost) {
      info.push('<div class="pa-info-line"><span class="pa-info-k">사입가</span><span class="pa-info-v">' +
        '무연 ' + (pa.purchaseCost.gasoline != null ? fmt(pa.purchaseCost.gasoline) : '–') +
        ' · 경유 ' + (pa.purchaseCost.diesel != null ? fmt(pa.purchaseCost.diesel) : '–') + '</span></div>');
    }
    var iw = $('paInfo');
    if (iw) { iw.innerHTML = info.join(''); iw.hidden = !info.length; }
    var up = $('paUpdated');
    if (up) { up.textContent = pa.updatedAt ? pa.updatedAt + ' 기준' : ''; up.hidden = !pa.updatedAt; }
  }
  /* 현황 탭 '오피넷 주변 유가' 카드 아래 '💡 오늘의 가격 제안 보기' 버튼 — 현재 지점에 제안이 있으면 노출 */
  function renderPriceAdviceEntry() {
    var btn = $('priceAdviceOpenBtn');
    if (!btn) return;
    var show = canShowPriceAdvice();
    btn.hidden = !show;
    if (!show) return;
    var pa = currentPriceAdvice();
    var dt = $('paEntryDate');
    if (dt) dt.textContent = pa && pa.date ? pa.date.slice(5).replace('-', '/') : '';
  }
  function openPriceAdviceModal(opts) {
    var auto = !!(opts && opts.auto);
    if (!canShowPriceAdvice()) return false;
    var pa = currentPriceAdvice();
    var modal = $('priceAdviceModal');
    if (!pa || !modal) return false;
    renderPriceAdviceModal(pa);
    modal.setAttribute('data-pa-mode', auto ? 'auto' : 'manual');
    modal.setAttribute('data-pa-station', priceAdviceStationId());
    var btn = $('paConfirmBtn');
    if (btn) btn.textContent = auto ? '확인' : '다시 보기 닫기';
    openModal('priceAdviceModal');
    return true;
  }
  /* 하루 1번 자동 팝업 — 지점별로 오늘 날짜를 아직 안 봤으면 앱 진입 시 한 번 띄운다.
     다른 팝업(주간 수급보고·주문 확인 등)이 열려 있으면 닫힌 뒤에 이어서 띄운다. */
  function syncPriceAdviceModal() {
    var modal = $('priceAdviceModal');
    if (!canShowPriceAdvice()) {
      if (modal && !modal.hidden) {
        modal.hidden = true;
        if (!anyModalOpen()) document.body.style.overflow = '';
      }
      priceAdviceDeepLinkActive = false;
      return;
    }
    var pa = currentPriceAdvice();
    if (!pa) return;
    var deepLink = priceAdviceDeepLinkPending || priceAdviceDeepLinkActive;
    if (modal && !modal.hidden) {
      // v0.1.66: 딥링크 처리 중 팝업이 이미 열려 있으면 딥링크는 처리된 것으로 본다
      if (priceAdviceDeepLinkPending) {
        priceAdviceDeepLinkPending = false;
        priceAdviceDeepLinkActive = true;
        clearPriceAdviceDeepLinkParam();
      }
      // v0.1.63: 열려 있는 팝업이 다른 지점 것이면(지점 전환 등) 지금 지점 제안으로 바꿔 준다
      var curSid = priceAdviceStationId();
      if (modal.getAttribute('data-pa-station') && modal.getAttribute('data-pa-station') !== curSid) {
        modal.setAttribute('data-pa-station', curSid);
        renderPriceAdviceModal(pa);
      }
      return;
    }
    if (anyModalOpen('priceAdviceModal')) return;
    // v0.1.66: 푸시 딥링크(?action=price-advice)면 오늘 이미 닫았어도(seen 무시) 가격 제안 팝업을 바로 연다
    if (deepLink) {
      if (openPriceAdviceModal({ auto: false })) {
        priceAdviceDeepLinkPending = false;
        priceAdviceDeepLinkActive = true;
        clearPriceAdviceDeepLinkParam();
      }
      return;
    }
    if (readPriceAdviceSeen() === pa.date) return;   // 이 지점은 오늘 이미 봤다 — 하루 동안 다시 안 뜸
    openPriceAdviceModal({ auto: true });
  }

  /* ------------------------------------------------------------------ */
  
  /* ------------------------------------------------------------------ */
  function msNum(v) { return (v != null && v !== '' && isFinite(Number(v))) ? Number(v) : null; }
  function msSafe(v) {
    var s = String(v == null ? '' : v);
    return isSimpleView() ? simpleViewText(s) : s;
  }
  function msQuoteObj(o, chgKey) {
    if (!o || typeof o !== 'object') return null;
    var out = { price: msNum(o.price) };
    out[chgKey] = msNum(o[chgKey]);
    return out;
  }
  /* live.json marketSignal → state.marketSignal (gorae·곤지암 공통). 없으면 null 로 비운다. */
  function syncMarketSignal(ms) {
    if (!ms || typeof ms !== 'object') { state.marketSignal = null; return false; }
    var ax = (ms.axes && typeof ms.axes === 'object') ? ms.axes : {};
    state.marketSignal = {
      updated: ms.updated != null ? String(ms.updated) : '',
      syncedAt: ms.syncedAt != null ? String(ms.syncedAt) : '',
      note: ms.note != null ? String(ms.note) : '',
      score: msNum(ms.score),
      signal: (ms.signal === 'up' || ms.signal === 'hold' || ms.signal === 'down') ? ms.signal : '',
      label: ms.label != null ? String(ms.label) : '',
      targetDays: ms.targetDays != null ? String(ms.targetDays) : '',
      wti: msQuoteObj(ms.wti, 'changePct'),
      brent: msQuoteObj(ms.brent, 'changePct'),
      dubai: msQuoteObj(ms.dubai, 'changePct'),
      usdkrw: msQuoteObj(ms.usdkrw, 'change'),
      axes: {
        oil: msNum(ax.oil), fx: msNum(ax.fx), geo: msNum(ax.geo),
        supply: msNum(ax.supply), domestic: msNum(ax.domestic)
      },
      summary: ms.summary != null ? String(ms.summary) : '',
      drivers: Array.isArray(ms.drivers) ? ms.drivers.filter(function (d) {
        return d != null && String(d).trim();
      }).slice(0, 3).map(function (d) { return String(d); }) : [],
      history: Array.isArray(ms.history) ? ms.history.filter(function (h) {
        return h && /^\d{4}-\d{2}-\d{2}$/.test(String(h.date || ''));
      }).map(function (h) {
        return { date: String(h.date), score: msNum(h.score), signal: h.signal || '' };
      }) : []
    };
    return true;
  }
  function marketSignalHasContent(ms) {
    if (!ms || typeof ms !== 'object') return false;
    if (ms.updated || ms.signal || ms.label || ms.summary) return true;
    if (ms.score != null) return true;
    var keys = ['wti', 'brent', 'dubai', 'usdkrw'];
    for (var i = 0; i < keys.length; i++) {
      var q = ms[keys[i]];
      if (q && q.price != null) return true;
    }
    return false;
  }
  function msInt(n) {
    var v = Math.round(Number(n) || 0);
    return v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0';
  }
  function msPct(v) {
    if (v == null) return '—';
    var n = Number(v);
    return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(2) + '%';
  }
  function msSignClass(v) { return v == null ? 'is-flat' : v > 0 ? 'is-up' : v < 0 ? 'is-down' : 'is-flat'; }
  function msPriceText(v) {
    if (v == null) return '—';
    return '$' + Number(v).toFixed(2);
  }
  function msKrwPriceText(v) {
    if (v == null) return '—';
    return Number(v).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  function msKrwChgText(v) {
    if (v == null) return '—';
    var n = Number(v);
    return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(1) + '원';
  }
  function renderMarketSignal() {
    var card = $('marketSignalCard');
    if (!card) return;
    var ms = state.marketSignal;
    if (!marketSignalHasContent(ms)) { card.hidden = true; return; }
    var gon = isGonjiamStation();
    





    var cleanMarket = true;
    card.classList.toggle('is-clean', cleanMarket);
    var sig = ms.signal === 'up' || ms.signal === 'down' ? ms.signal : 'hold';
    card.hidden = false;
    card.classList.remove('is-up', 'is-down', 'is-hold');
    card.classList.add('is-' + sig);

    var badge = $('msBadge');
    if (badge) {
      var label = msSafe(ms.label);
      var base = label || (sig === 'up' ? '상승 · 확대' : sig === 'down' ? '하락 · 축소' : '보합 · 유지');
      badge.textContent = (sig === 'up' ? '▲ ' : sig === 'down' ? '▼ ' : '─ ') + base;
      badge.className = 'ms-badge is-' + sig;
    }
    var sub = $('msSub');
    if (sub) {
      if (cleanMarket) {
        sub.textContent = '';
        sub.hidden = true;
      } else {
        var note = msSafe(ms.note) || '시범 표시 · 1/9 주평 전환 대비';
        sub.textContent = gon ? ('참고 지표 · ' + note) : note;
        sub.hidden = false;
      }
    }

    // 핵심 숫자 4칸: WTI · 브렌트 · 두바이 · 원/달러
    var quotes = $('msQuotes');
    if (quotes) {
      var cells = [
        { label: 'WTI', price: msPriceText(ms.wti && ms.wti.price), chg: msPct(ms.wti && ms.wti.changePct), cls: msSignClass(ms.wti && ms.wti.changePct) },
        { label: '브렌트', price: msPriceText(ms.brent && ms.brent.price), chg: msPct(ms.brent && ms.brent.changePct), cls: msSignClass(ms.brent && ms.brent.changePct) },
        { label: '두바이', price: msPriceText(ms.dubai && ms.dubai.price), chg: msPct(ms.dubai && ms.dubai.changePct), cls: msSignClass(ms.dubai && ms.dubai.changePct) },
        { label: '원/달러', price: msKrwPriceText(ms.usdkrw && ms.usdkrw.price), unit: '원', chg: msKrwChgText(ms.usdkrw && ms.usdkrw.change), cls: msSignClass(ms.usdkrw && ms.usdkrw.change) }
      ];
      quotes.innerHTML = cells.map(function (c) {
        return '<div class="ms-quote">' +
          '<span class="ms-quote-label">' + esc(c.label) + '</span>' +
          '<span class="ms-quote-price">' + esc(c.price) + (c.unit ? '<span class="ms-unit">' + esc(c.unit) + '</span>' : '') + '</span>' +
          '<span class="ms-quote-chg ' + c.cls + '">' + esc(c.chg) + '</span>' +
        '</div>';
      }).join('');
    }

    

    var scoreRow = $('msScoreRow');
    var scoreEl = $('msScore');
    if (!scoreRow && scoreEl && scoreEl.parentNode) scoreRow = scoreEl.parentNode;
    if (scoreRow) scoreRow.hidden = cleanMarket;
    if (scoreEl) {
      scoreEl.textContent = cleanMarket ? '' : ('총점 ' + (ms.score == null ? '—' : msInt(ms.score) + '점'));
      scoreEl.className = 'ms-score is-' + sig;
      scoreEl.hidden = cleanMarket;
    }
    var ax = ms.axes || {};
    var axesEl = $('msAxes');
    if (axesEl) {
      if (cleanMarket) {
        axesEl.textContent = '';
        axesEl.hidden = true;
      } else {
        var parts = [];
        if (ax.oil != null) parts.push('유가 ' + msInt(ax.oil));
        if (ax.fx != null) parts.push('환율 ' + msInt(ax.fx));
        if (ax.geo != null) parts.push('지정학 ' + msInt(ax.geo));
        if (ax.supply != null) parts.push('수급 ' + msInt(ax.supply));
        if (ax.domestic != null) parts.push('국내 ' + msInt(ax.domestic));
        axesEl.textContent = parts.join(' · ');
        axesEl.hidden = !parts.length;
      }
    }
    var targetEl = $('msTarget');
    if (targetEl) {
      var td = cleanMarket ? '' : msSafe(ms.targetDays);
      targetEl.textContent = td ? ('목표 재고 ' + td) : '';
      targetEl.hidden = !td;
    }

    var sumEl = $('msSummary');
    if (sumEl) {
      var sum = msSafe(ms.summary);
      sumEl.textContent = shortFuelLabel(sum);
      sumEl.hidden = !sum;
    }
    var drvEl = $('msDrivers');
    if (drvEl) {
      var drivers = (ms.drivers || []).map(msSafe).filter(function (d) { return d && d.trim(); });
      drvEl.innerHTML = drivers.map(function (d) { return '<li>' + esc(shortFuelLabel(d)) + '</li>'; }).join('');
      drvEl.hidden = !drivers.length;
    }
    var foot = $('msFoot');
    if (foot) {
      if (cleanMarket) {
        foot.textContent = '';
        foot.hidden = true;
      } else {
        var upd = msSafe(ms.updated);
        var footParts = [];
        if (upd) footParts.push('업데이트 ' + upd);
        footParts.push(gon ? '곤지암 주문과 별개인 시장 참고 지표' : '참고 지표 · 2027-01-09 주평 전환 후 주문 판단에 연동');
        foot.textContent = footParts.join(' · ');
        foot.hidden = false;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  
  /*   판매가(오피넷 실시간) − 최근 사입가(S-OIL 13·14차 공급단가) − 판매가 × 1.4593% */
  /*   손익 정보이므로 대표 모드(전체 보기 · PIN 해제)에서만 표시한다.       */
  /*   ?mode=s(안소현님) · ?mode=ops(운영) · 곤지암(gonjiam.html ·          */
  /*   station-gonjiam) · PIN 잠금 상태에서는 카드를 숨기고 내용도 비운다.  */
  /*   버튼·수동 입력 없음 — 자동 학습은 백엔드(유가 모니터링 스케줄)에서만. */
  /* ------------------------------------------------------------------ */
  function lmNum(v) {
    if (v == null || v === '' || typeof v === 'boolean') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function normalizeLiveMargin(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var out = {
      updatedAt: raw.updatedAt != null ? String(raw.updatedAt) : '',
      priceRef: raw.priceRef != null ? String(raw.priceRef) : '',
      basis: raw.basis != null ? String(raw.basis) : '',
      costAsOf: raw.costAsOf != null ? String(raw.costAsOf) : '',
      unleadedMargin: lmNum(raw.unleadedMargin),
      dieselMargin: lmNum(raw.dieselMargin),
      weightedMarginPerL: lmNum(raw.weightedMarginPerL),
      dailyEstProfit: lmNum(raw.dailyEstProfit),
      dailyAvgL: lmNum(raw.dailyAvgL),
      cardFeeRate: lmNum(raw.cardFeeRate),
      cardFeePct: lmNum(raw.cardFeePct),
      autoLearnCount: lmNum(raw.autoLearnCount),
      purchaseCost: {
        gasoline: lmNum((raw.purchaseCost || {}).gasoline),
        diesel: lmNum((raw.purchaseCost || {}).diesel)
      },
      salePrice: {
        gasoline: lmNum((raw.salePrice || {}).gasoline),
        diesel: lmNum((raw.salePrice || {}).diesel)
      }
    };
    if (out.weightedMarginPerL == null || out.unleadedMargin == null || out.dieselMargin == null) return null;
    return out;
  }
  function liveMarginAllowed() {
    if (isGonjiamMode() || isGonjiamOpsMode()) return false;
    if (isSimpleView()) return false;
    try { if (new URLSearchParams(location.search).get('mode') === 'ops') return false; } catch (err) { /* ignore */ }
    if (currentStationId() !== 'dolgorae') return false;
    if (!pnlPinUnlocked) return false;   /* v0.1.106: 서버 잠금 해제 전에는 마진 카드 미표시 */
    return true;
  }
  function lmRateText(v) {
    var n = Number(v);
    if (!isFinite(n)) return '';
    return (Math.round(n * 100) / 100).toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  }
  function lmSigned(v) {
    var n = Math.round(Number(v) * 10) / 10;
    return (n < 0 ? '−' : '+') + Math.abs(n).toFixed(1);
  }
  function lmPlain(v) {
    var n = Math.round(Number(v) * 10) / 10;
    return (n < 0 ? '−' : '') + Math.abs(n).toFixed(1);
  }
  function renderLiveMargin() {
    var card = $('liveMarginCard');
    if (!card) return;
    var store = activeStore();
    var lm = store && store.liveMargin;
    if (!liveMarginAllowed() || !lm) { card.hidden = true; card.innerHTML = ''; card.removeAttribute('title'); return; }
    var feeText = lm.cardFeeRate != null ? lmRateText(lm.cardFeeRate) : '1.46';
    var badge = '추정' + (lm.priceRef ? ' · ' + lm.priceRef : '');
    var profitHtml = lm.dailyEstProfit == null
      ? '—'
      : (lm.dailyEstProfit < 0 ? '−' : '') + fmt(Math.abs(lm.dailyEstProfit)) + '<span class="lm-unit">원</span>';
    card.innerHTML =
      '<div class="card-head">' +
        '<div><h2 class="card-title">💰 실시간 추정 마진</h2></div>' +
        '<span class="lm-badge">' + esc(badge) + '</span>' +
      '</div>' +
      '<div class="lm-hero">' +
        '<div class="lm-hero-main">' +
          '<span class="lm-hero-label">평균 추정 순마진</span>' +
          '<strong class="lm-hero-num">' + esc(lmPlain(lm.weightedMarginPerL)) + '<span class="lm-unit">원/L</span></strong>' +
        '</div>' +
        '<div class="lm-hero-side">' +
          '<span class="lm-hero-label">일 추정 수익</span>' +
          '<strong class="lm-profit-num">' + profitHtml + '</strong>' +
        '</div>' +
      '</div>' +
      '<div class="lm-fuels">' +
        '<span class="lm-chip"><span class="lm-chip-name">무연</span><span class="lm-chip-val">' + esc(lmSigned(lm.unleadedMargin)) + '<span class="lm-chip-unit">원/L</span></span></span>' +
        '<span class="lm-chip"><span class="lm-chip-name">경유</span><span class="lm-chip-val">' + esc(lmSigned(lm.dieselMargin)) + '<span class="lm-chip-unit">원/L</span></span></span>' +
      '</div>' +
      '<p class="lm-note">카드수수료 ' + esc(feeText) + '% 반영 · 사입가 기준</p>';
    if (lm.basis) card.setAttribute('title', lm.basis);
    card.hidden = false;
  }

  function renderReportHistoryList() {
    var host = $('reportHistoryList');
    if (!host) return;
    var list = reportHistoryList();
    var empty = $('reportHistoryEmpty');
    if (empty) empty.hidden = list.length > 0;
    host.hidden = !list.length;
    host.innerHTML = list.map(function (n, i) {
      var week = reportSimpleTxt(reportWeekLabel(n)) || reportSimpleTxt(n.title) || '수급보고';
      var period = reportSimpleTxt(n.period) || '—';
      var avg = reportSimpleTxt(n.avgDrums);
      var inShort = reportInboundParts(reportSimpleTxt(n.totalInbound) || reportSimpleTxt(n.inbound)).liters;
      var parts = [];
      if (avg) parts.push('일평균 ' + avg + ' 드럼');
      if (inShort) parts.push('총 입하 ' + inShort);
      return '<button class="rh-item" type="button" data-report-idx="' + i + '">' +
        '<span class="rh-week">' + esc(week) + '</span>' +
        '<span class="rh-main"><strong>' + esc(period) + '</strong>' +
          (parts.length ? '<span>' + esc(parts.join(' · ')) + '</span>' : '') +
        '</span>' +
        '<span class="rh-go" aria-hidden="true">›</span>' +
      '</button>';
    }).join('');
  }

  function openReportHistoryModal() {
    renderReportHistoryList();
    openModal('reportHistoryModal');
  }

  if ($('reportHistCard')) {
    $('reportHistCard').addEventListener('click', function () { openReportHistoryModal(); });
  }
  // v0.1.63: 현황 탭 '💡 오늘의 가격 제안 보기' — 닫은 뒤에도 언제든 다시 열어 본다 (버튼을 다시 눌러도 오늘 날짜를 봤음으로 기록)
  if ($('priceAdviceOpenBtn')) {
    $('priceAdviceOpenBtn').addEventListener('click', function () { openPriceAdviceModal({ auto: false }); });
  }
  if ($('reportHistoryList')) {
    $('reportHistoryList').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-report-idx]') : null;
      if (!btn) return;
      var n = reportHistoryList()[Number(btn.getAttribute('data-report-idx'))];
      if (!n) return;
      closeModal('reportHistoryModal');
      openReportNoticeModal(n, { auto: false });
    });
  }

  function openOrderModal() {
    var order = serverState.pendingOrder;
    if (!order) { toast('대기 중인 주문안이 없어요'); return; }
    ocModalOrderId = ocOrderKey(order);
    var store = activeStore();
    $('ocArrival').textContent = order.arrivalDate || order.title || '—';
    $('ocStock').textContent = stockSummaryText(store);
    if ($('ocOrderId')) $('ocOrderId').textContent = order.orderId || '—';
    $('ocNote').value = order.note || '';
    buildOrderItemRows(order);
    updateOcDeposit();
    syncOcButtons();
    openModal('orderConfirmModal');
  }

  function submitOrderDecision(decision) {
    if (ocSubmitting) return;
    var order = serverState.pendingOrder;
    if (!order) { toast('대기 중인 주문안이 없어요'); return; }
    var items = collectOrderItems();
    if (decision === 'approved' && !items.length) { toast('주문할 유종과 수량을 선택해 주세요'); return; }
    ocSubmitting = true;
    syncOcButtons();
    var payload = {
      orderId: order.orderId || null,
      decision: decision,
      items: items,
      note: ($('ocNote').value || '').trim(),
      decidedAt: new Date().toISOString()
    };
    apiFetch('/api/order-decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function () {
      ocSubmitting = false;
      syncOcButtons();
      var decidedId = ocOrderKey(order);
      if (decidedId) ocDecidedOrders[decidedId] = decision;
      serverState.pendingOrder.status = decision;
      ocModalOrderId = null;
      renderServerBanners();
      closeModal('orderConfirmModal');
      toast(decision === 'approved' ? '주문하기로 전달했어요' : '보류로 전달했어요');
    }).catch(function (err) {
      ocSubmitting = false;
      syncOcButtons();
      if (err && err.status === 409) {
        toast('주문안이 바뀌었어요. 새 주문안을 불러올게요');
        fetchServerState().then(function () { if (serverState.pendingOrder && serverState.pendingOrder.status === 'pending') openOrderModal(); });
      } else {
        toast('전달하지 못했어요. 잠시 후 다시 시도해 주세요');
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Web Push 알림 UI (v0.1.51: 아이폰·안드로이드 공통 · 지점별 구독)       */
  /* ------------------------------------------------------------------ */
  var pushState = { supported: false, standalone: false, ios: false, subscribed: false, reg: null, permission: 'default', endpoint: '', requesting: false };

  function isIOSDevice() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function isStandalonePWA() {
    return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }

  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  

  function pushStation() { return isGonjiamMode() ? 'gonjiam' : 'dolgorae'; }
  function pushAppName() { return isGonjiamMode() ? '김소장 AI 곤지암' : '김소장 AI'; }
  var PUSH_HINT_TEXT = '알림을 받을 수 있어요.';
  function pushDefaultHintHtml() {
    var html = '홈 화면에 추가한 ' + pushAppName() + ' 앱에서 <strong>알림 켜기</strong>를 누르면 ' + PUSH_HINT_TEXT;
    
    if (isSamsungBrowser) html += '<br><strong class="push-samsung-line">⚠️ 삼성 인터넷에서는 알림이 안 될 수 있어요. Chrome 앱에서 이 주소를 열어 추가해 주세요!</strong>';
    return html;
  }

  function updatePushUI() {
    var status = $('pushStatus');
    var tag = $('pushTag');
    var btn = $('pushEnableBtn');
    var hint = $('pushHint');
    if (!status || !tag || !btn) return;
    btn.disabled = true;
    
    var samNote = $('pushSamsungNote');
    if (samNote) {
      samNote.hidden = !isSamsungBrowser;
      var samBtn = $('pushChromeBtn');
      if (samBtn && isSamsungBrowser) samBtn.setAttribute('href', chromeIntentUrl());
    }
    if (hint) hint.innerHTML = pushDefaultHintHtml();
    if (!pushState.supported) {
      status.textContent = '이 브라우저는 푸시 알림을 지원하지 않아요';
      tag.textContent = '미지원';
      tag.className = 'tag tag-neutral';
      return;
    }
    if (pushState.ios && !pushState.standalone) {
      status.textContent = '공유 → 홈 화면에 추가 후 열어 주세요';
      tag.textContent = '홈 화면 필요';
      tag.className = 'tag tag-warn';
      if (hint) hint.textContent = '아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있어요.';
      return;
    }
    if (!pushState.reg) {
      status.textContent = '알림 상태를 확인하는 중…';
      tag.textContent = '확인 중';
      tag.className = 'tag tag-neutral';
      return;
    }
    if (pushState.subscribed) {
      status.textContent = '알림이 켜져 있어요 · 주문·입금·유가·수급보고·답변 알림을 받아요';
      tag.textContent = '켜짐';
      tag.className = 'tag tag-ok';
      btn.textContent = '알림 끄기';
      btn.className = 'btn btn-secondary';
      btn.disabled = false;
    } else if (pushState.permission === 'denied') {
      status.textContent = pushState.ios
        ? '알림 권한이 꺼져 있어요 · 아이폰 설정 → ' + pushAppName() + ' → 알림에서 켜 주세요'
        : '알림 권한이 꺼져 있어요 · 갤럭시 설정 → 앱 → Chrome → 알림을 허용해 주세요';
      tag.textContent = '권한 꺼짐';
      tag.className = 'tag tag-bad';
      btn.textContent = '알림 켜기';
      btn.className = 'btn btn-primary';
      btn.disabled = false;   // v0.1.54: 꺼짐 상태에서도 다시 눌러 안내를 볼 수 있게
    } else {
      status.textContent = '알림을 켜면 주문·입금·유가·수급보고·답변 알림을 받아요';
      tag.textContent = '꺼짐';
      tag.className = 'tag tag-neutral';
      btn.textContent = '알림 켜기';
      btn.className = 'btn btn-primary';
      btn.disabled = false;
    }
  }

  
  function registerSubscription(sub) {
    var body = sub && sub.toJSON ? sub.toJSON() : sub;
    var endpoint = (body && body.endpoint) || (sub && sub.endpoint) || '';
    if (endpoint) pushState.endpoint = endpoint;
    return apiFetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ station: pushStation(), subscription: body })
    });
  }

  function initPush() {
    pushState.ios = isIOSDevice();
    pushState.standalone = isStandalonePWA();
    pushState.supported = ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
    pushState.permission = pushState.supported && window.Notification ? Notification.permission : 'denied';
    updatePushUI();
    if (!pushState.supported) return;
    if (pushState.ios && !pushState.standalone) return;
    navigator.serviceWorker.ready.then(function (reg) {
      pushState.reg = reg;
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (sub) {
        pushState.subscribed = true;
        return registerSubscription(sub).catch(function () { /* 오프라인이면 나중에 다시 시도 */ });
      }
      return null;
    }).then(function () {
      updatePushUI();
    }).catch(function () {
      pushState.reg = null;
      updatePushUI();
    });
  }

  


  var PUSH_TIMEOUT_MS = 9000;
  function requestNotificationPermissionCompat() {
    return new Promise(function (resolve, reject) {
      var settled = false;
      function done(perm) {
        if (settled) return;
        settled = true;
        resolve(perm || 'default');
      }
      function fail(err) {
        if (settled) return;
        settled = true;
        reject(err || new Error('requestPermission rejected'));
      }
      try {
        var p = Notification.requestPermission(done);
        if (p && typeof p.then === 'function') p.then(done, fail);
      } catch (err) {
        fail(err);
      }
    });
  }

  function setPushStatus(text) {
    var el = $('pushStatus');
    if (el) el.textContent = text;
  }

  function pushErrText(err) {
    var name = (err && err.name) ? String(err.name) : 'Error';
    var msg = (err && err.message) ? String(err.message) : '';
    return msg ? (name + ': ' + msg) : name;
  }

  function showPushSubscribeError(err) {
    updatePushUI();
    setPushStatus('알림 등록 실패 (' + pushErrText(err) + '): 브라우저 설정에서 알림 허용을 확인해 주세요');
    toast('알림 등록 실패 (' + ((err && err.name) || 'Error') + ')');
  }

  
  function refreshPushPermission() {
    if (!pushState.supported || pushState.requesting) return;
    var p = window.Notification ? Notification.permission : pushState.permission;
    if (p !== pushState.permission) {
      pushState.permission = p;
      updatePushUI();
    }
  }

  function onPushEnableClick() {
    var btn = $('pushEnableBtn');
    if (pushState.subscribed) {
      if (btn) { btn.disabled = true; btn.textContent = '알림 끄는 중…'; }
      pushState.reg.pushManager.getSubscription().then(function (sub) {
        if (!sub) return null;
        var endpoint = sub.endpoint;
        return sub.unsubscribe().then(function () {
          pushState.endpoint = '';
          return apiFetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: endpoint })
          }).catch(function () { /* 로컬 구독은 이미 해제 */ });
        });
      }).then(function () {
        pushState.subscribed = false;
        updatePushUI();
        toast('알림을 껐어요');
      }).catch(function () {
        updatePushUI();
        toast('알림을 끄지 못했어요');
      });
      return;
    }
    if (pushState.requesting) return;
    if (!pushState.reg) {
      setPushStatus('알림 준비 중이에요 · 잠시 후 다시 눌러 주세요');
      toast('알림 준비 중이에요 · 잠시 후 다시 눌러 주세요');
      initPush();
      return;
    }

    // 클릭 즉시 눌린 것을 보여 준다
    pushState.requesting = true;
    if (btn) { btn.textContent = '알림 요청 중…'; btn.disabled = true; }
    setPushStatus('권한 확인 중…');

    var phase = 'permission';
    var finished = false;
    var watchdog = null;
    function armWatchdog() {
      if (watchdog) clearTimeout(watchdog);
      watchdog = setTimeout(function () {
        watchdog = null;
        if (finished) return;
        // 응답이 없으면 버튼을 먼저 복구하고, 무슨 단계에서 멈췄는지 화면에 알린다
        pushState.requesting = false;
        updatePushUI();
        if (phase === 'permission') {
          setPushStatus('브라우저 알림 창이 뜨지 않아요. 갤럭시 설정 → 앱 → Chrome → 알림을 허용해 주세요');
          toast('알림 창이 뜨지 않아요 · 갤럭시 알림 설정을 확인해 주세요');
        } else if (phase === 'subscribe') {
          setPushStatus('알림 등록 실패 (TimeoutError: ' + (PUSH_TIMEOUT_MS / 1000) + '초 응답 없음 · 권한 ' + pushState.permission + '): 다시 눌러 주세요');
          toast('알림 등록이 응답하지 않아요 · 다시 눌러 주세요');
        } else {
          setPushStatus('서버 저장 실패 (TimeoutError: ' + (PUSH_TIMEOUT_MS / 1000) + '초 응답 없음): 인터넷 연결을 확인하고 다시 눌러 주세요');
          toast('서버 저장이 응답하지 않아요 · 다시 눌러 주세요');
        }
      }, PUSH_TIMEOUT_MS);
    }
    function finish() {
      finished = true;
      pushState.requesting = false;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    }

    armWatchdog();

    requestNotificationPermissionCompat().then(function (perm) {
      pushState.permission = perm;
      if (perm === 'denied') {
        finish();
        updatePushUI();   // '권한 꺼짐' 배지 + 안내
        toast('알림 권한이 꺼져 있어요 · 설정에서 알림을 허용해 주세요');
        return null;
      }
      if (perm !== 'granted') {
        finish();
        updatePushUI();
        setPushStatus("알림 허용 창을 닫으셨어요. 다시 '알림 켜기'를 눌러 허용해 주세요");
        toast("알림 허용 창을 닫으셨어요 · 다시 눌러 주세요");
        return null;
      }
      phase = 'subscribe';
      armWatchdog();
      setPushStatus('알림 등록 중…');
      var subPromise;
      try {
        subPromise = pushState.reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      } catch (err) {
        finish();
        showPushSubscribeError(err);
        return null;
      }
      if (!subPromise || typeof subPromise.then !== 'function') {
        finish();
        showPushSubscribeError({ name: 'TypeError', message: 'pushManager.subscribe가 Promise를 반환하지 않음' });
        return null;
      }
      return subPromise.then(function (sub) {
        phase = 'server';
        armWatchdog();
        setPushStatus('서버에 저장하는 중…');
        return registerSubscription(sub).then(function () {
          finish();
          pushState.subscribed = true;
          updatePushUI();
          toast('알림을 켰어요!');
        }, function () {
          finish();
          updatePushUI();
          setPushStatus('서버 저장 실패: 인터넷 연결을 확인하고 다시 눌러 주세요');
          toast('서버 저장에 실패했어요 · 인터넷 연결을 확인해 주세요');
        });
      }, function (err) {
        finish();
        showPushSubscribeError(err);
      });
    }).catch(function (err) {
      finish();
      updatePushUI();
      setPushStatus('알림 권한을 확인하지 못했어요 (' + pushErrText(err) + ') · 다시 눌러 주세요');
      toast('알림 권한을 확인하지 못했어요');
    });
  }

  // 배너 · 팝업 · 알림 버튼 이벤트
  if ($('unpaidAlertBanner')) {
    $('unpaidAlertBanner').addEventListener('click', function () {
      activateTab('order');
      var target = $('depOut');
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
  if ($('pendingOrderBanner')) {
    $('pendingOrderBanner').addEventListener('click', function () {
      // 배너를 누르면 ×로 닫아 둔 주문도 언제든 다시 연다.
      var p = serverState.pendingOrder;
      if (p && ocOrderKey(p) === ocDismissedOrderId) ocDismissedOrderId = null;
      openOrderModal();
    });
  }
  if ($('orderConfirmModal')) {
    var ocCloseBtn = $('orderConfirmModal').querySelector('[data-close="orderConfirmModal"]');
    if (ocCloseBtn) {
      // 닫기(×) 버튼을 눌렀을 때만 이 세션 동안 자동 재오픈을 막는다.
      ocCloseBtn.addEventListener('click', function () {
        var p = serverState.pendingOrder;
        var id = ocOrderKey(p);
        if (id) ocDismissedOrderId = id;
        ocModalOrderId = null;
      });
    }
  }
  if ($('ocItems')) {
    // v0.1.109: 주문 모달 — 체크박스 · 차량 칸 select/직접 입력 · +차/− · 소량 유종 원터치 칩
    $('ocItems').addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id.indexOf('ocChk_') === 0) {
        var fuel = t.id.slice(6);
        var st = ocDraft[fuel];
        if (st) {
          st.checked = !!t.checked;
          if (ocIsTruckFuel(fuel) && (!st.trucks || !st.trucks.length)) st.trucks = [OC_TRUCK_FULL];
          renderOcItems();
        }
        updateOcDeposit();
        return;
      }
      if (t.id.indexOf('ocSel_') === 0) {
        var parts = t.id.slice(6).split('_');
        var f2 = parts[0];
        var idx = Number(parts[1]) || 0;
        var s2 = ocDraft[f2];
        if (!s2 || !s2.trucks) return;
        var inp = $('ocTruckCustom_' + f2 + '_' + idx);
        if (t.value === 'custom') {
          if (inp) { if (!inp.value) inp.value = Math.round(Number(s2.trucks[idx]) || 0) || ''; inp.hidden = false; if (inp.focus) inp.focus(); }
        } else {
          ocApplyTruckSelect(s2, idx, t.value);
          if (inp) inp.hidden = true;
        }
        updateOcDeposit();
        return;
      }
      if (t.id.indexOf('ocCustom_') === 0) {
        var f3 = t.id.slice(9);
        if (ocDraft[f3]) { ocDraft[f3].qty = Math.max(0, Math.round(Number(t.value) || 0)); ocDraft[f3].custom = true; }
        updateOcDeposit();
      }
    });
    $('ocItems').addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id.indexOf('ocTruckCustom_') === 0) {
        var parts = t.id.slice(14).split('_');
        var st = ocDraft[parts[0]];
        var idx = Number(parts[1]) || 0;
        if (st && st.trucks) st.trucks[idx] = Math.max(0, Math.round(Number(t.value) || 0));
        updateOcDeposit();
        return;
      }
      if (t.id.indexOf('ocCustom_') === 0) {
        var f2 = t.id.slice(9);
        if (ocDraft[f2]) { ocDraft[f2].qty = Math.max(0, Math.round(Number(t.value) || 0)); ocDraft[f2].custom = true; }
        updateOcDeposit();
      }
    });
    $('ocItems').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn) return;
      var step = btn.getAttribute('data-oc-step');
      if (step) {
        var fuel = btn.getAttribute('data-fuel');
        var st = ocDraft[fuel];
        if (!st) return;
        ocApplyTruckStep(st, step);
        renderOcItems();
        updateOcDeposit();
        return;
      }
      var chip = btn.getAttribute('data-chip');
      if (chip != null) {
        var f2 = btn.getAttribute('data-fuel');
        var s2 = ocDraft[f2];
        if (!s2) return;
        ocApplyChip(s2, chip);
        renderOcItems();
        updateOcDeposit();
        if (chip === 'custom') {
          var inp = $('ocCustom_' + f2);
          if (inp && inp.focus) inp.focus();
        }
      }
    });
  }
  if ($('ocHoldBtn')) $('ocHoldBtn').addEventListener('click', function () { submitOrderDecision('held'); });
  if ($('ocApproveBtn')) $('ocApproveBtn').addEventListener('click', function () { submitOrderDecision('approved'); });
  if ($('pushEnableBtn')) $('pushEnableBtn').addEventListener('click', onPushEnableClick);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (ev) {
      if (!ev || !ev.data) return;
      if (ev.data.type === 'kimsojang-push-resubscribe') { initPush(); return; }
      // v0.1.72: 푸시 알림 클릭 → 열린 창에서 가격 제안 팝업·주문 확인·업무지시 탭 바로 열기
      if (ev.data.type === 'kimsojang-open-url') { handleServiceWorkerOpenUrl(ev.data.url); return; }
    });
  }

  /* ------------------------------------------------------------------ */
  
  /* ------------------------------------------------------------------ */
  var GONJIAM_TUTORIAL_KEY = 'ksj_gonjiam_tutorial_v1';
  var gtStep = 0;
  var gtOps = false;
  var GT_STEPS = 4;
  

  
  var GT_OWNER_STEPS = [
    {
      emoji: '📲', title: '홈 화면에 앱으로 추가하기', install: true,
      desc: '<strong>Chrome</strong> 앱으로 열어야 푸시 알림과 홈 화면 앱이 정상 작동해요!<br><strong>Chrome</strong> 오른쪽 위 <strong>⋮</strong> →<br><strong>「홈 화면에 추가」</strong><br>(또는 <strong>「앱 설치」</strong>)<br>다음부터는 아이콘을 눌러 바로 열려요.<br><span class="gt-samsung-warn">⚠️ 삼성 인터넷에서는 푸시 알림이 안 될 수 있어요.</span>'
    },
    {
      emoji: '🔤', title: '글자 크기 · 탱크 재고',
      desc: '<strong>큰 글씨</strong>가 기본이라 잘 보여요.<br><strong>설정 → 화면 글자 크기</strong>에서 <strong>보통</strong>으로 바꿀 수 있어요.<br><strong>현황</strong> 탭에서 <strong>하이레벨</strong> 탱크 재고와<br><strong>주간 수급보고</strong>를 확인해요.'
    },
    {
      emoji: '🧮', title: '주문 · 입금 계산',
      desc: '<strong>주문·입금</strong> 탭에 <strong>S-OIL e-Biz</strong>의 여신 한도 ·<br>채권잔액 · 출하대기가 자동으로 채워져 있어요.<br><strong>입금할 금액</strong>만 한눈에 확인하시면 돼요.'
    },
    {
      emoji: '🔒', title: '손익 비밀번호 설정',
      desc: '<strong>손익·지출</strong> 탭은 본인만 아는 <strong>4자리 비밀번호</strong>로<br>잠겨 있어요. 처음 열 때 직접 정하고,<br><strong>설정</strong>에서 <strong>지문 · Face ID</strong>도 켤 수 있어요.',
      note: '🔔 <strong>알림을 받으시려면 설정 → 푸시 알림 → 알림 켜기</strong>를 한 번 눌러 주세요.<br>(주문·입금·유가·수급보고·업무지시 답변)'
    }
  ];
  var GT_OPS_STEPS = [
    {
      emoji: '📲', title: '홈 화면에 앱으로 추가하기', install: true,
      desc: '<strong>Chrome</strong> 앱으로 열어야 푸시 알림과 홈 화면 앱이 정상 작동해요!<br><strong>Chrome</strong> 오른쪽 위 <strong>⋮</strong> →<br><strong>「홈 화면에 추가」</strong><br>(또는 <strong>「앱 설치」</strong>)<br>다음부터는 아이콘을 눌러 바로 열려요.<br><span class="gt-samsung-warn">⚠️ 삼성 인터넷에서는 푸시 알림이 안 될 수 있어요.</span>'
    },
    {
      emoji: '⛽', title: '탱크 재고 · 오피넷 유가',
      desc: '<strong>현황</strong> 탭에서 <strong>하이레벨</strong> 탱크별 잔량과<br><strong>오피넷 주변 유가</strong>를 한눈에 확인해요.'
    },
    {
      emoji: '🧮', title: '주문 · 입금 계산',
      desc: '<strong>주문·입금</strong> 탭에 <strong>S-OIL e-Biz</strong>의 여신 한도 ·<br>채권잔액 · 출하대기가 자동으로 채워져 있어요.<br><strong>입금할 금액</strong>만 한눈에 확인하시면 돼요.',
      note: '🔔 <strong>알림을 받으시려면 설정 → 푸시 알림 → 알림 켜기</strong>를 한 번 눌러 주세요.<br>(주문·입금·유가·수급보고·업무지시 답변)'
    }
  ];

  function gonjiamTutorialDone() {
    try { return localStorage.getItem(GONJIAM_TUTORIAL_KEY) === '1'; } catch (err) { return false; }
  }
  function markGonjiamTutorialDone() {
    try { localStorage.setItem(GONJIAM_TUTORIAL_KEY, '1'); } catch (err) { /* ignore */ }
  }
  function clearGonjiamTutorialDone() {
    try { localStorage.removeItem(GONJIAM_TUTORIAL_KEY); } catch (err) { /* ignore */ }
  }
  function gtStepList() { return gtOps ? GT_OPS_STEPS : GT_OWNER_STEPS; }

  

  var gtInstallEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    if (!isGonjiamMode() || isStandalonePWA()) return;
    try { e.preventDefault(); } catch (err) { /* ignore */ }
    gtInstallEvt = e;
    updateGtInstallBtn();
  });
  window.addEventListener('appinstalled', function () {
    if (!isGonjiamMode()) return;
    gtInstallEvt = null;
    updateGtInstallBtn();
    toast('홈 화면에 설치했어요');
  });
  function updateGtInstallBtn() {
    var wrap = $('gtInstallWrap');
    if (!wrap) return;
    
    var show = !!gtInstallEvt && !isStandalonePWA() && !isKakaoInApp && !isSamsungBrowser;
    wrap.hidden = !show;
    var btn = $('gtInstallBtn');
    if (btn) { btn.hidden = !show; btn.disabled = !show; }
  }
  function gtInstallClick() {
    var evt = gtInstallEvt;
    if (!evt || typeof evt.prompt !== 'function') return;
    gtInstallEvt = null;   /* prompt()는 이벤트당 한 번만 쓸 수 있다 — 쓰고 나면 버튼을 숨기고 방법 안내만 남긴다 */
    try { evt.prompt(); } catch (err) { updateGtInstallBtn(); return; }
    try {
      var choice = evt.userChoice;
      if (choice && typeof choice.then === 'function') {
        choice.then(function () { updateGtInstallBtn(); }).catch(function () { updateGtInstallBtn(); });
      } else { updateGtInstallBtn(); }
    } catch (err) { updateGtInstallBtn(); }
  }

  function renderGonjiamTutorialStep() {
    updateGtInstallBtn();
    var steps = document.querySelectorAll('#gtSteps .gt-step');
    Array.prototype.forEach.call(steps, function (el, i) { el.classList.toggle('active', i === gtStep); });
    var count = $('gtCount');
    if (count) count.textContent = (gtStep + 1) + ' / ' + GT_STEPS;
    var dots = $('gtDots');
    if (dots) {
      var html = '';
      for (var i = 0; i < GT_STEPS; i++) html += '<span class="gt-dot' + (i === gtStep ? ' active' : '') + '"></span>';
      dots.innerHTML = html;
    }
    var last = gtStep >= GT_STEPS - 1;
    var modal = $('gonjiamTutorialModal');
    var activeTitle = document.getElementById('gtTitle' + gtStep);
    if (modal && activeTitle) modal.setAttribute('aria-labelledby', activeTitle.id);
    var nextBtn = $('gtNextBtn'), startBtn = $('gtStartBtn'), skipBtn = $('gtSkipBtn'), manualBtn = $('gtManualBtn');
    if (nextBtn) nextBtn.hidden = last;
    if (startBtn) startBtn.hidden = !last;
    if (skipBtn) {
      skipBtn.hidden = last && !gtOps;   // 어머님 마지막 단계: 「사용 설명서 보기」 + 「시작하기」
      skipBtn.textContent = last ? '닫기' : '건너뛰기';
    }
    if (manualBtn) manualBtn.hidden = !(last && !gtOps);
  }
  function openGonjiamTutorial(startAt) {
    var modal = $('gonjiamTutorialModal');
    if (!modal) return;
    gtStep = Math.max(0, Math.min(GT_STEPS - 1, Number(startAt) || 0));
    renderGonjiamTutorialStep();
    openModal('gonjiamTutorialModal');
  }
  function closeGonjiamTutorial() {
    markGonjiamTutorialDone();
    closeModal('gonjiamTutorialModal');
  }
  function initGonjiamTutorial() {
    if (!isGonjiamMode()) return;
    var modal = $('gonjiamTutorialModal');
    if (!modal) return;
    gtOps = isGonjiamOpsMode();
    var list = gtStepList();
    GT_STEPS = list.length;
    var host = $('gtSteps');
    if (host) {
      host.innerHTML = list.map(function (s, i) {
        var install = s.install
          ? '<div class="gt-install-wrap" id="gtInstallWrap" hidden>' +
              '<button class="gt-install-btn" type="button" id="gtInstallBtn">📲 홈 화면에 바로 설치하기</button>' +
              '<p class="gt-install-sub">버튼을 누르면 홈 화면에 바로 추가돼요</p>' +
            '</div>'
          : '';
        var chromeHref = htmlAttrEscape(chromeIntentUrl());
        var kakaoBox = '';
        if (s.install && isKakaoInApp) {
          if (isAndroid) {
            kakaoBox = '<div class="gt-kakao-box" role="note">' +
                '<p class="gt-kakao-head">💬 지금 카카오톡 안에서 열렸어요!</p>' +
                '<p class="gt-kakao-line gt-kakao-warn">삼성 인터넷 대신 <strong>Chrome</strong>으로 열어야<br>푸시 알림과 홈 화면 앱이 정상 작동해요!</p>' +
                '<a class="gt-kakao-btn" id="gtKakaoOpenBtn" href="' + chromeHref + '">🚀 Chrome으로 바로 열기</a>' +
                '<p class="gt-kakao-sub">Chrome이 자동으로 안 열리면 위 버튼을 누르세요.<br>그래도 안 되면 오른쪽 위 ⋮ → 「다른 브라우저로 열기」 → <strong>Chrome</strong></p>' +
                '<p class="gt-kakao-line"><strong>2️⃣ 새 브라우저가 열리면 홈 화면에 추가하세요</strong></p>' +
                '<p class="gt-kakao-sub"><strong>Chrome</strong> 오른쪽 위 ⋮ → 「홈 화면에 추가」(또는 「앱 설치」)</p>' +
              '</div>';
          } else {
            kakaoBox = '<div class="gt-kakao-box" role="note">' +
                '<p class="gt-kakao-head">💬 지금 카카오톡 안에서 열렸어요!</p>' +
                '<a class="gt-kakao-btn" id="gtKakaoOpenBtn" href="' + htmlAttrEscape(kakaoOpenExternalUrl()) + '">🚀 사파리로 바로 열기</a>' +
                '<p class="gt-kakao-sub">버튼이 안 되면 오른쪽 아래(또는 위) ⋮ → 「다른 브라우저로 열기」를 누르세요</p>' +
                '<p class="gt-kakao-line"><strong>2️⃣ 새 브라우저가 열리면 홈 화면에 추가하세요</strong></p>' +
                '<p class="gt-kakao-sub">공유(□↑) → 「홈 화면에 추가」</p>' +
              '</div>';
          }
        }
        var samsungBox = (s.install && !isKakaoInApp && isSamsungBrowser)
          ? '<div class="gt-kakao-box gt-samsung-box" role="note">' +
              '<p class="gt-kakao-head">⚠️ 지금 삼성 인터넷으로 열렸어요</p>' +
              '<p class="gt-kakao-line gt-kakao-warn"><strong>Chrome</strong> 앱으로 열어야<br>푸시 알림과 홈 화면 앱이 정상 작동해요!</p>' +
              '<a class="gt-kakao-btn" id="gtSamsungChromeBtn" href="' + chromeHref + '">🚀 Chrome으로 바로 열기</a>' +
            '</div>'
          : '';
        var kakaoHint = (s.install && !isKakaoInApp)
          ? '<p class="gt-kakao-hint">💬 카톡으로 받으셨다면 <strong>Chrome</strong>으로 열어 주세요</p>'
          : '';
        var desc = (s.install && (isKakaoInApp || isSamsungBrowser)) ? '' : '<p class="gt-desc">' + s.desc + '</p>';
        var note = s.note ? '<p class="gt-desc gt-note">' + s.note + '</p>' : '';
        return '<section class="gt-step" data-step="' + i + '">' +
          kakaoBox +
          samsungBox +
          '<div class="gt-emoji" aria-hidden="true">' + s.emoji + '</div>' +
          '<h2 class="gt-title" id="gtTitle' + i + '">' + s.title + '</h2>' +
          install +
          desc +
          note +
          kakaoHint +
          '</section>';
      }).join('');
    }
    if (host) host.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('#gtInstallBtn') : null;
      if (btn) gtInstallClick();
    });
    modal.setAttribute('data-gt-mode', gtOps ? 'ops' : 'owner');
    if ($('gtNextBtn')) $('gtNextBtn').addEventListener('click', function () {
      if (gtStep < GT_STEPS - 1) { gtStep += 1; renderGonjiamTutorialStep(); }
    });
    if ($('gtSkipBtn')) $('gtSkipBtn').addEventListener('click', closeGonjiamTutorial);
    if ($('gtStartBtn')) $('gtStartBtn').addEventListener('click', function () {
      closeGonjiamTutorial();
      activateTab('status');
      toast('어서 오세요! 필요한 건 여기서 다 볼 수 있어요');
    });
    if ($('gtManualBtn')) $('gtManualBtn').addEventListener('click', function () { markGonjiamTutorialDone(); });
    if ($('tutorialReplayBtn')) $('tutorialReplayBtn').addEventListener('click', function () { openGonjiamTutorial(0); });
    // 좌우로 밀어서(스와이프) 단계 이동
    var stepsEl = $('gtSteps');
    if (stepsEl) {
      var sx = null;
      stepsEl.addEventListener('touchstart', function (e) { if (e.touches && e.touches[0]) sx = e.touches[0].clientX; }, { passive: true });
      stepsEl.addEventListener('touchend', function (e) {
        if (sx == null) return;
        var ex = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : sx;
        var dx = ex - sx; sx = null;
        if (Math.abs(dx) < 40) return;
        if (dx < 0 && gtStep < GT_STEPS - 1) { gtStep += 1; renderGonjiamTutorialStep(); }
        else if (dx > 0 && gtStep > 0) { gtStep -= 1; renderGonjiamTutorialStep(); }
      }, { passive: true });
    }
    updateGtInstallBtn();
    if (!gonjiamTutorialDone()) openGonjiamTutorial(0);
  }

  function applyGonjiamUi() {
    // v0.1.51: 곤지암 전용 진입에서도 푸시 알림을 그대로 쓴다(구독 station 'gonjiam').
    //   푸시 카드 문구·버튼 활성화는 updatePushUI()가 담당하고, 여기서는 더 이상 막지 않는다.
    // v0.1.85: 업장 배너의 `업장 전환 ›`(.store-switch) 제거로 여기서 숨길 항목이 없다 — 빈 함수 유지
  }

  /* ------------------------------------------------------------------ */
  
  /*   - PIN 검증은 서버(POST /api/pnl/unlock · 대표=voucher:owner:pin ·       */
  /*     ?mode=s 안소현=본인 보관증 PIN · 실패 5회/15분 429 retryAfter)        */
  /*   - 성공 시에만 Authorization: Bearer pn_… 로 /api/pnl/history·/api/pnl/live */
  /*   - 잠금 해제 전·?mode=ops 에서는 손익 API 요청 0건 · 데이터는 메모리에만  */
  /* ------------------------------------------------------------------ */
  // v0.1.113: 토큰 저장 키 분리 — 곤지암(어머님)은 ksj_pnl_token_gonjiam_v1 · 돌고래/안소현은 ksj_pnl_token_v1
  var PNL_TOKEN_KEY = isGonjiamMode() ? 'ksj_pnl_token_gonjiam_v1' : 'ksj_pnl_token_v1';
  var PNL_LEGACY_KEYS = ['ksj_pnl_pin_v1', 'ksj_gonjiam_pnl_pin_v1', 'ksj_pnl_history_2026_v1'];
  var PNL_API_HISTORY = API_BASE + '/api/pnl/history';
  var PNL_API_LIVE = API_BASE + '/api/pnl/live';
  var PNL_UNLOCK_URL = API_BASE + '/api/pnl/unlock';
  var PNL_LOCK_URL = API_BASE + '/api/pnl/lock';
  // v0.1.113: 곤지암 어머님 전용 PIN — 공개 상태 확인 · 최초 1회 설정(Worker v23)
  var PNL_STATUS_URL = API_BASE + '/api/pnl/status';
  var PNL_SETUP_URL = API_BASE + '/api/pnl/setup-gonjiam-pin';
  var pnlPinUnlocked = false;
  var pnlGate = { step: 'lock', buf: '', msg: '', lockUntil: 0, busy: false, lockTimer: null, setupPin: '', statusReq: 0, statusBusy: false };
  var pnlLiveData = null;

  
  function pnlCleanupLegacyStorage() {
    try { PNL_LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); }); } catch (err) { /* ignore */ }
  }
  function pnlTokenRead() {
    try {
      var raw = localStorage.getItem(PNL_TOKEN_KEY);
      if (!raw) return null;
      var rec = JSON.parse(raw);
      if (!rec || typeof rec.token !== 'string' || rec.token.indexOf('pn_') !== 0) return null;
      // v0.1.113: 곤지암 토큰은 who:'gonjiam' 만 · 돌고래/안소현 토큰은 gonjiam 이 아닌 것만
      if (isGonjiamMode() ? rec.who !== 'gonjiam' : rec.who === 'gonjiam') { localStorage.removeItem(PNL_TOKEN_KEY); return null; }
      if (!rec.exp || Date.now() >= Number(rec.exp)) { localStorage.removeItem(PNL_TOKEN_KEY); return null; }
      return rec;
    } catch (err) { return null; }
  }
  function pnlTokenValid() { return !!pnlTokenRead(); }
  function pnlTokenWrite(data) {
    try {
      var expMs = Date.parse(data.exp || '') || Number(data.exp) || 0;
      localStorage.setItem(PNL_TOKEN_KEY, JSON.stringify({ token: data.token, exp: expMs, who: data.who || 'owner', name: data.name || '' }));
    } catch (err) { /* ignore */ }
  }
  function pnlTokenClear() { try { localStorage.removeItem(PNL_TOKEN_KEY); } catch (err) { /* ignore */ } }
  function pnlAuthHeaders() {
    var rec = pnlTokenRead();
    return rec ? { 'Authorization': 'Bearer ' + rec.token } : {};
  }
  // v0.1.113: 곤지암(어머님, ?mode=ops 제외) → 'gonjiam' 전용 PIN · 돌고래 ?mode=s(안소현) → '안소현' · 그 외(대표) → 'owner'
  function pnlWho() {
    if (isGonjiamMode()) return isGonjiamOpsMode() ? 'owner' : 'gonjiam';
    return (viewMode === 's') ? '안소현' : 'owner';
  }
  function pnlFmtExp(expMs) {
    var t = Number(expMs);
    if (!isFinite(t) || t <= 0) return '';
    var d = new Date(t + 9 * 3600 * 1000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()) + ' ' + pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
  }
  function pnlClearPrivateStore() {
    state.stores.forEach(function (st) {
      if (!st) return;
      if (st.id === 'dolgorae') { st.monthlyPnL = []; st.profit = null; }
      if (st.id === 'gonjiam') st.monthlyPnL = [];
      st.liveMargin = null;
      if (st.priceAdvice) delete st.priceAdvice.purchaseCost;
    });
  }
  /* 서버 401 — 토큰 삭제 + 잠금 화면으로 */
  function pnlOnAuthLost() {
    pnlTokenClear();
    pnlPinUnlocked = false;
    pnlHistory.data = null;
    pnlHistory.ok = false;
    pnlLiveData = null;
    pnlClearPrivateStore();
    posClearPrivate();   // v0.1.115: 돌고래 POS 실매출·외상 카드도 즉시 숨김
    renderPnlHistory();
    pnlGate.buf = '';
    pnlGate.msg = '다시 열어 주세요';
    pnlApplyLockUi();
    pnlPinRenderCard();
    pnlGateRender();
    if (pnlGateIsGonjiamElder()) pnlGonjiamStatusCheck();   /* v0.1.113: 초기화된 어머님 PIN 이면 최초 설정 화면으로 */
  }
  /* /api/pnl/live 응답(월별손익·실시간마진·사입가) → 메모리 반영 */
  function pnlApplyPrivateLive(data) {
    if (!data || typeof data !== 'object') return;
    ['dolgorae', 'gonjiam'].forEach(function (st) {
      var d = data[st];
      if (!d || typeof d !== 'object') return;
      var store = state.stores.filter(function (x) { return x.id === st; })[0];
      if (!store) return;
      if (Array.isArray(d.monthlyPnL) && d.monthlyPnL.length) {
        if (st === 'dolgorae') {
          var months = normalizeMonthlyPnL(d.monthlyPnL);
          if (months.length) {
            store.monthlyPnL = months;
            var novEntry = months.filter(function (mm) { return mm.key === '2026-11'; })[0];
            if (novEntry && hasPnlFigures(novEntry)) store.profit = novEntry;
          }
        } else {
          store.monthlyPnL = normalizeGonjiamMonthlyPnL(d.monthlyPnL);
        }
      }
      if (d.liveMargin && typeof d.liveMargin === 'object') {
        var lm = normalizeLiveMargin(d.liveMargin);
        if (lm) store.liveMargin = lm;
      }
      if (d.purchaseCost && typeof d.purchaseCost === 'object') pnlAttachPurchaseCost(store, st, d.purchaseCost);
    });
    renderProfit(activeStore());
    renderLiveMargin();
    renderAwards(activeStore(), { noAuto: true });
    if (isGonjiamStation() && !isGonjiamOpsMode()) renderGonjiamPnl(activeStore());
    renderPnlHistory();
    try {
      var pa = currentPriceAdvice();
      var pam = $('priceAdviceModal');
      if (pa && pam && !pam.hidden) renderPriceAdviceModal(pa);
    } catch (err) { /* ignore */ }
  }
  function pnlAttachPurchaseCost(store, station, pc) {
    if (!store) return;
    var src = pc || (pnlLiveData && pnlLiveData[station] && pnlLiveData[station].purchaseCost) || null;
    if (!src || !store.priceAdvice) return;
    store.priceAdvice.purchaseCost = {
      gasoline: src.gasoline != null && isFinite(Number(src.gasoline)) ? Number(src.gasoline) : null,
      diesel: src.diesel != null && isFinite(Number(src.diesel)) ? Number(src.diesel) : null
    };
  }
  /* 유효한 7일 토큰이 있으면 PIN 없이 다시 불러온다(서버가 토큰 검증) */
  function pnlResumeFromToken() {
    return Promise.all([pnlFetchHistory(), pnlFetchLive(), posFetchSummary()]).then(function () {
      if (!pnlTokenValid()) return false;   // 401 → pnlOnAuthLost 가 잠금 처리
      pnlPinUnlocked = true;
      pnlGate.buf = '';
      pnlGate.msg = '';
      pnlGate.lockUntil = 0;
      pnlGateRender();
      pnlApplyLockUi();
      pnlPinRenderCard();
      return true;
    });
  }
  /* PIN 제출 → 서버 검증 → 성공 시 토큰 저장 + history/live 조회 */
  function pnlUnlockRequest(pin) {
    if (pnlGate.busy) return;
    pnlGate.busy = true;
    pnlGate.msg = '';
    pnlGateRender();
    fetch(PNL_UNLOCK_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: String(pin), who: pnlWho() })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      pnlGate.busy = false;
      if (r.status === 200 && r.data && r.data.ok && r.data.token) {
        pnlTokenWrite(r.data);
        pnlGate.buf = '';
        pnlGate.msg = '';
        pnlGate.lockUntil = 0;
        return Promise.all([pnlFetchHistory(), pnlFetchLive(), posFetchSummary()]).then(function () {
          if (!pnlTokenValid()) return;
          pnlPinUnlocked = true;
          pnlGateRender();
          pnlApplyLockUi();
          pnlPinRenderCard();
          toast('손익 잠금을 열었어요');
        });
      }
      pnlGate.buf = '';
      // v0.1.113: 곤지암 어머님 PIN 미설정(409 pin_not_set) → 최초 설정 화면으로
      if (r.status === 409 && r.data && r.data.error === 'pin_not_set') {
        pnlGate.step = 'setup1';
        pnlGate.setupPin = '';
        pnlGate.msg = '';
        pnlGate.busy = false;
        pnlGateRender();
        return;
      }
      if (r.status === 429) {
        var ra = Number(r.data && r.data.retryAfter) || 900;
        pnlGate.lockUntil = Date.now() + ra * 1000;
        pnlGate.msg = '';
        pnlGateStartLockTimer();
        pnlGateRender();
        pnlShake($('pnlPinGate'));
        return;
      }
      if (r.status === 401) pnlGate.msg = '비밀번호가 맞지 않아요';
      else if (r.status === 503) pnlGate.msg = '아직 손익 비밀번호가 설정되지 않았어요';
      else pnlGate.msg = '연결이 안 돼요. 잠시 후 다시 시도해 주세요';
      pnlGateRender();
      pnlShake($('pnlPinGate'));
    }).catch(function () {
      pnlGate.busy = false;
      pnlGate.buf = '';
      pnlGate.msg = '연결이 안 돼요. 잠시 후 다시 시도해 주세요';
      pnlGateRender();
    });
  }
  /* 설정 탭 「지금 잠그기」 — 서버 토큰 즉시 폐기 + 로컬 삭제 */
  function pnlLockNow() {
    var rec = pnlTokenRead();
    var token = rec ? rec.token : '';
    var finish = function () {
      pnlTokenClear();
      pnlPinUnlocked = false;
      pnlHistory.data = null;
      pnlHistory.ok = false;
      pnlLiveData = null;
      pnlClearPrivateStore();
      posClearPrivate();   // v0.1.115: 돌고래 POS 실매출·외상 카드도 즉시 숨김
      renderPnlHistory();
      pnlGate.buf = '';
      pnlGate.msg = '';
      pnlGate.lockUntil = 0;
      pnlApplyLockUi();
      pnlPinRenderCard();
      pnlGateRender();
      toast('지금 잠갔어요');
    };
    if (!token) { finish(); return; }
    fetch(PNL_LOCK_URL, { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } })
      .then(function () { finish(); })
      .catch(function () { finish(); });
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 기본 백업은 위 4자리 PIN 그대로. PIN이 설정된 기기에서만 선택 등록    */
  /*   - credential ID만 해당 기기 localStorage에 저장(서버 전송 없음), 공개키·패스키 원격 저장 없음 */
  /*   - 돌고래(·?mode=s): ksj_pnl_bio_v1 / 곤지암: ksj_gonjiam_pnl_bio_v1     */
  /*   - 실패·취소·미지원이면 언제든 아래 4자리 PIN 패드로 폴백              */
  /* ------------------------------------------------------------------ */
  var PNL_BIO_STORAGE_KEY = isGonjiamMode() ? 'ksj_gonjiam_pnl_bio_v1' : 'ksj_pnl_bio_v1';
  var pnlBio = { supported: null, busy: false };
  
  var pnlBioAutoInFlight = false;

  function pnlB64UrlEncode(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function pnlB64UrlDecode(str) {
    var s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function pnlBioRandom(n) {
    var arr = new Uint8Array(n);
    try { window.crypto.getRandomValues(arr); }
    catch (err) { for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256); }
    return arr;
  }
  function pnlBioRead() {
    try {
      var raw = localStorage.getItem(PNL_BIO_STORAGE_KEY);
      if (!raw) return null;
      var rec = JSON.parse(raw);
      if (rec && typeof rec.credId === 'string' && rec.credId) return rec;
    } catch (err) { /* 손상된 값은 미등록으로 본다 */ }
    return null;
  }
  function pnlBioHas() { return !!pnlBioRead(); }
  function pnlBioWrite(credId) {
    try { localStorage.setItem(PNL_BIO_STORAGE_KEY, JSON.stringify({ v: 1, credId: credId, at: new Date().toISOString() })); } catch (err) { /* ignore */ }
  }
  function pnlBioRemove() {
    try { localStorage.removeItem(PNL_BIO_STORAGE_KEY); } catch (err) { /* ignore */ }
  }
  function pnlBioSupported() {
    try {
      if (!window.isSecureContext) { pnlBio.supported = false; return Promise.resolve(false); }
      if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.create !== 'function' || typeof navigator.credentials.get !== 'function') { pnlBio.supported = false; return Promise.resolve(false); }
      if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') { pnlBio.supported = false; return Promise.resolve(false); }
      return window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(function (ok) {
        pnlBio.supported = !!ok;
        return !!ok;
      }).catch(function () { pnlBio.supported = false; return false; });
    } catch (err) { pnlBio.supported = false; return Promise.resolve(false); }
  }

  function pnlBioRender() {
    var row = $('pnlBioRow');
    var gateBtn = $('pnlPinBioBtn');
    var pinHas = pnlTokenValid();
    var registered = pnlBioHas();
    var supported = pnlBio.supported === true;
    if (row) {
      row.hidden = !(pinHas && supported);
      var tag = $('pnlBioTag'), sub = $('pnlBioSub'), btn = $('pnlBioActionBtn');
      if (tag) { tag.textContent = registered ? '등록됨' : '미등록'; tag.className = 'tag ' + (registered ? 'tag-ok' : 'tag-neutral'); }
      if (sub) sub.textContent = registered ? '이 기기의 Face ID · 지문으로 열 수 있어요.' : '이 기기의 Face ID · 지문으로 열어요.';
      if (btn) { btn.textContent = pnlBio.busy ? '처리 중…' : (registered ? '해제' : '등록하기'); btn.disabled = pnlBio.busy; }
    }
    if (gateBtn) {
      var canUnlock = pinHas && registered && supported && pnlGate.step === 'lock';
      gateBtn.hidden = !canUnlock;
      gateBtn.disabled = !canUnlock || pnlBio.busy;
    }
  }

  function pnlBioRegister() {
    if (pnlBio.busy || !pnlTokenValid()) return;
    if (pnlBio.supported !== true) {
      /* 지원 여부를 아직 모를 때: 확인만 하고, 실제 등록은 다음 누름에서(사용자 제스처 유지) */
      pnlBioSupported().then(function (ok) {
        pnlBioRender();
        if (ok) toast('한 번 더 눌러 생체인증 등록을 진행해 주세요');
        else toast('이 기기에서는 생체인증을 쓸 수 없어요');
      });
      return;
    }
    pnlBio.busy = true;
    pnlBioRender();
    var opts = {
      publicKey: {
        challenge: pnlBioRandom(32),
        rp: { name: isGonjiamMode() ? '김소장 AI 곤지암' : '김소장 AI' },
        user: { id: pnlBioRandom(16), name: 'pnl-unlock', displayName: '손익 잠금 해제' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged', requireResidentKey: false },
        timeout: 60000,
        attestation: 'none'
      }
    };
    var p;
    try { p = navigator.credentials.create(opts); }
    catch (err) { pnlBio.busy = false; pnlBioRender(); toast('생체인증을 등록하지 못했어요. 다시 시도해 주세요'); return; }
    p.then(function (cred) {
      pnlBio.busy = false;
      var rawId = null;
      try { rawId = (cred && cred.rawId) ? new Uint8Array(cred.rawId) : null; } catch (err) { rawId = null; }
      if (!cred || !rawId || !rawId.length) { pnlBioRender(); toast('생체인증을 등록하지 못했어요. 다시 시도해 주세요'); return; }
      pnlBioWrite(pnlB64UrlEncode(rawId));
      pnlBioRender();
      pnlGateRender();
      toast('Face ID · 지문 잠금 해제를 등록했어요');
    }).catch(function (err) {
      pnlBio.busy = false;
      pnlBioRender();
      var name = (err && err.name) || '';
      if (name === 'NotAllowedError' || name === 'AbortError') toast('생체인증 등록을 취소했어요');
      else toast('생체인증을 등록하지 못했어요. 다시 시도해 주세요');
    });
  }

  function pnlBioUnregister() {
    pnlBioRemove();
    pnlBioRender();
    pnlGateRender();
    toast('생체인증 잠금 해제를 해제했어요');
  }

  
  function pnlBioAutoEligible() {
    if (pnlBioAutoInFlight || pnlBio.busy) return false;
    if (isGonjiamOpsMode()) return false;
    if (pnlPinUnlocked || !pnlTokenValid() || !pnlBioHas()) return false;
    if (pnlBio.supported !== true || pnlGate.step !== 'lock') return false;
    return true;
  }
  function pnlBioAutoUnlock() {
    if (!pnlBioAutoEligible()) return false;
    pnlBioAutoInFlight = true;
    pnlBioUnlock({ auto: true });
    return true;
  }

  function pnlBioUnlock(opts) {
    var auto = !!(opts && opts.auto === true);
    var rec = pnlBioRead();
    if (!rec || pnlBio.busy) { if (auto) pnlBioAutoInFlight = false; return; }
    if (pnlBio.supported !== true) {
      if (auto) { pnlBioAutoInFlight = false; return; } /* 자동 호출은 조용히 — PIN 패드만 남긴다 */
      pnlGate.msg = '이 기기에서는 생체인증을 쓸 수 없어요. 아래 비밀번호로 입력해 주세요.';
      pnlGateRender();
      return;
    }
    var allowId;
    try { allowId = pnlB64UrlDecode(rec.credId); }
    catch (err) {
      if (auto) { pnlBioAutoInFlight = false; return; }
      pnlGate.msg = '생체인증을 열지 못했어요. 아래 비밀번호로 입력해 주세요.';
      pnlGateRender();
      return;
    }
    pnlBio.busy = true;
    pnlGate.msg = '';
    pnlGateRender();
    var optsGet = {
      publicKey: {
        challenge: pnlBioRandom(32),
        allowCredentials: [{ id: allowId, type: 'public-key', transports: ['internal'] }],
        timeout: 60000,
        userVerification: 'required'
      }
    };
    var p;
    try { p = navigator.credentials.get(optsGet); }
    catch (err) {
      pnlBio.busy = false;
      pnlBioAutoInFlight = false;
      if (auto) { pnlGate.msg = ''; pnlGateRender(); return; }
      pnlGate.msg = '생체인증을 열지 못했어요. 아래 비밀번호로 입력해 주세요.';
      pnlGateRender();
      return;
    }
    p.then(function (cred) {
      pnlBio.busy = false;
      pnlBioAutoInFlight = false;
      var ok = false;
      try { ok = !!(cred && cred.rawId && pnlB64UrlEncode(new Uint8Array(cred.rawId)) === rec.credId); } catch (err) { ok = false; }
      if (!ok) {
        pnlGate.msg = auto ? '' : '생체인증을 확인하지 못했어요. 아래 비밀번호로 입력해 주세요.';
        pnlGateRender();
        return;
      }
      
      if (!pnlTokenValid()) { pnlGate.msg = '토큰이 만료됐어요. 비밀번호를 다시 입력해 주세요'; pnlGateRender(); return; }
      pnlGate.buf = '';
      pnlGate.msg = '';
      pnlGate.lockUntil = 0;
      pnlResumeFromToken().then(function () { toast('Face ID · 지문으로 열었어요'); });
    }).catch(function (err) {
      pnlBio.busy = false;
      pnlBioAutoInFlight = false;
      if (auto) {
        
        pnlGate.msg = '';
      } else {
        var name = (err && err.name) || '';
        if (name === 'NotAllowedError' || name === 'AbortError') pnlGate.msg = '생체인증이 취소됐어요. 아래 비밀번호로 입력해 주세요.';
        else pnlGate.msg = '생체인증을 열지 못했어요. 아래 비밀번호로 입력해 주세요.';
      }
      pnlGateRender();
    });
  }

  function pnlBuildPad(container, handler) {
    if (!container) return;
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
    var html = '';
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!k) { html += '<span class="pnl-key-gap" aria-hidden="true"></span>'; continue; }
      if (k === 'del') html += '<button class="pnl-key pnl-key-del" type="button" data-pnl-key="del" aria-label="지우기">⌫</button>';
      else html += '<button class="pnl-key" type="button" data-pnl-key="' + k + '" aria-label="' + k + '">' + k + '</button>';
    }
    container.innerHTML = html;
    container.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-pnl-key]') : null;
      if (!btn || btn.disabled) return;
      handler(btn.getAttribute('data-pnl-key'));
    });
  }
  function pnlSetDots(rootId, count) {
    var root = $(rootId);
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('.pnl-dot'), function (d, i) { d.classList.toggle('is-filled', i < count); });
  }
  function pnlShake(el) {
    if (!el) return;
    el.classList.remove('pnl-shake');
    void el.offsetWidth; /* 애니메이션 재시작 */
    el.classList.add('pnl-shake');
  }

  function pnlApplyLockUi() {
    var section = $('tab-profit');
    var gate = $('pnlPinGate');
    renderLiveMargin();   // v0.1.70: PIN 잠금 ↔ 해제에 따라 현황 탭의 💰 실시간 추정 마진 카드도 함께 숨김/표시
    
    if (typeof activeStore === 'function' && $('awardCard')) renderAwards(activeStore(), { noAuto: true });
    if (!section || !gate) return;
    var locked = !pnlPinUnlocked;
    section.classList.toggle('pnl-locked', locked);
    gate.hidden = !locked;
  }

  function pnlPinRenderCard() {
    var status = $('pnlPinStatus');
    var tag = $('pnlPinTag');
    var btn = $('pnlPinActionBtn');
    if (!status || !btn) return;
    var rec = pnlTokenRead();
    if (rec) {
      status.textContent = '잠금 해제됨 · ' + pnlFmtExp(rec.exp) + '까지 유지';
      if (tag) { tag.textContent = '해제됨'; tag.className = 'tag tag-ok'; }
      btn.disabled = false;
    } else {
      status.textContent = isGonjiamMode() ? '잠겨 있음 · 손익·지출 탭에서 어머님 비밀번호로 열어요' : '잠겨 있음 · 손익·지출 탭에서 보관증 비밀번호로 열어요';
      if (tag) { tag.textContent = '잠김'; tag.className = 'tag tag-neutral'; }
      btn.disabled = true;
    }
    pnlBioRender();
  }

  // v0.1.113: 곤지암 사장님 화면(어머님 · ?mode=ops 제외) — 어르신용 큰 글씨 게이트
  function pnlGateIsGonjiamElder() { return isGonjiamMode() && !isGonjiamOpsMode(); }

  function pnlGateRender() {
    var gate = $('pnlPinGate');
    if (!gate) return;
    var gonElder = pnlGateIsGonjiamElder();
    var step = pnlGate.step;
    var isSetup = gonElder && (step === 'setup1' || step === 'setup2');
    gate.classList.toggle('pnl-gate-gonjiam', gonElder);
    gate.classList.toggle('pnl-gate-setup', isSetup);
    var title = $('pnlPinGateTitle');
    var sub = $('pnlPinGateSub');
    var msgEl = $('pnlPinGateMsg');
    var foot = $('pnlPinGateFoot');
    if (title) title.textContent = '🔒 손익 잠금';
    var bioReady = pnlTokenValid() && pnlBioHas() && pnlBio.supported === true;
    if (sub) {
      /* 4자리 PIN 전용 안내 — 곤지암은 어머님 전용 비밀번호(최초 설정 2단계 포함) */
      if (gonElder && step === 'setup1') sub.textContent = '어머님 전용 비밀번호 4자리를 만들어 주세요';
      else if (gonElder && step === 'setup2') sub.textContent = '같은 숫자 4자리를 한 번 더 눌러 주세요';
      else sub.textContent = (gonElder ? '어머님 비밀번호 4자리를 입력해 주세요' : '보관증 비밀번호 4자리를 입력해 주세요') + (bioReady ? ' · Face ID는 아래 버튼' : '');
    }
    if (foot) {
      if (gonElder && step === 'setup1') foot.textContent = '어머님만 아는 4자리 숫자예요. 처음 한 번만 만들면 돼요.';
      else if (gonElder && step === 'setup2') foot.textContent = '처음 누른 숫자와 같아야 해요.';
      else if (gonElder) foot.textContent = '어머님 비밀번호로 열면 이 기기에서 7일 동안 유지돼요.';
      else foot.textContent = '손익 데이터는 서버가 비밀번호를 확인한 뒤에만 불러와요. 한 번 열면 이 기기에서 7일 동안 유지돼요.';
    }
    pnlSetDots('pnlPinGateDots', pnlGate.buf.length);
    var rem = pnlGate.lockUntil - Date.now();
    var lockedOut = rem > 0;
    gate.classList.toggle('is-locked-out', lockedOut);
    var msg = lockedOut ? ('비밀번호를 5번 잘못 입력했어요. ' + Math.ceil(rem / 1000) + '초 후에 다시 시도해 주세요.') : (pnlGate.msg || '');
    if (msgEl) { msgEl.textContent = msg; msgEl.hidden = !msg; }
    var pad = $('pnlPinGatePad');
    if (pad) {
      Array.prototype.forEach.call(pad.querySelectorAll('button'), function (b) { b.disabled = lockedOut || pnlGate.busy || pnlBio.busy; });
    }
    pnlBioRender();
  }

  // v0.1.113: 곤지암 어머님 전용 PIN 서버 상태 확인 — pinSet:false 면 최초 설정(setup1)으로
  function pnlGonjiamStatusCheck() {
    if (!pnlGateIsGonjiamElder()) return;
    if (pnlGate.statusBusy) return;   /* 이미 진행 중인 확인이 있으면 한 번만 */
    pnlGate.statusBusy = true;
    var reqId = ++pnlGate.statusReq;
    fetch(PNL_STATUS_URL + '?who=gonjiam', { cache: 'no-store' }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      if (reqId !== pnlGate.statusReq) return;
      pnlGate.statusBusy = false;
      if (pnlPinUnlocked) return;
      var ok = !!(r.status === 200 && r.data && r.data.ok);
      if (ok && r.data.pinSet === false && pnlGate.step === 'lock') {
        pnlGate.step = 'setup1';
        pnlGate.buf = '';
        pnlGate.setupPin = '';
        pnlGate.msg = '';
        pnlGate.busy = false;
        pnlGateRender();
      } else if (ok && r.data.pinSet === true && (pnlGate.step === 'setup1' || pnlGate.step === 'setup2')) {
        pnlGate.step = 'lock';
        pnlGate.buf = '';
        pnlGate.setupPin = '';
        pnlGate.msg = '';
        pnlGate.busy = false;
        pnlGateRender();
      }
    }).catch(function () { if (reqId === pnlGate.statusReq) pnlGate.statusBusy = false; /* 오프라인 등 — 기존 잠금 화면 유지(서버가 pin_not_set 이면 409 로 안내) */ });
  }

  // v0.1.113: 최초 설정 — setup1 4자리 완료 → 같은 숫자를 한 번 더 확인(setup2)
  function pnlGateSetupNext() {
    if (pnlGate.step !== 'setup1') { pnlGate.busy = false; return; }
    if (pnlGate.buf.length !== 4) { pnlGate.busy = false; pnlGateRender(); return; }
    pnlGate.setupPin = pnlGate.buf;
    pnlGate.buf = '';
    pnlGate.msg = '';
    pnlGate.step = 'setup2';
    pnlGate.busy = false;
    pnlGateRender();
  }

  // v0.1.113: 최초 설정 — setup2 확인 숫자. 불입치면 '다시 확인해 주세요' 후 setup1, 일치 시 서버에 설정 요청
  function pnlGateSetupSubmit() {
    pnlGate.busy = false;
    if (pnlGate.step !== 'setup2') return;
    if (pnlGate.buf.length !== 4) {
      pnlGate.msg = '같은 숫자 4자리를 한 번 더 눌러 주세요';
      pnlGateRender();
      return;
    }
    if (pnlGate.buf !== pnlGate.setupPin) {
      pnlGate.step = 'setup1';
      pnlGate.buf = '';
      pnlGate.setupPin = '';
      pnlGate.msg = '다시 확인해 주세요';
      pnlGateRender();
      pnlShake($('pnlPinGate'));
      return;
    }
    pnlSetupRequest(pnlGate.buf);
  }

  // v0.1.113: POST /api/pnl/setup-gonjiam-pin — 성공 시 토큰 즉시 저장 + 잠금 해제
  function pnlSetupRequest(pin) {
    if (pnlGate.busy) return;
    pnlGate.busy = true;
    pnlGate.msg = '';
    pnlGateRender();
    fetch(PNL_SETUP_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: String(pin) })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      pnlGate.busy = false;
      if (r.status === 200 && r.data && r.data.ok && r.data.token) {
        pnlTokenWrite(r.data);
        pnlGate.step = 'lock';
        pnlGate.buf = '';
        pnlGate.setupPin = '';
        pnlGate.msg = '';
        pnlGate.lockUntil = 0;
        return Promise.all([pnlFetchHistory(), pnlFetchLive()]).then(function () {
          if (!pnlTokenValid()) return;
          pnlPinUnlocked = true;
          pnlGateRender();
          pnlApplyLockUi();
          pnlPinRenderCard();
          toast('어머님 비밀번호를 만들었어요');
        });
      }
      pnlGate.buf = '';
      if (r.status === 409) {
        /* 그사이 이미 설정됨 — 입력 화면으로 */
        pnlGate.step = 'lock';
        pnlGate.setupPin = '';
        pnlGate.msg = '이미 비밀번호가 있어요. 비밀번호를 입력해 주세요';
        pnlGateRender();
        return;
      }
      if (r.status === 400) {
        pnlGate.step = 'setup1';
        pnlGate.setupPin = '';
        pnlGate.msg = '4자리 숫자로 다시 만들어 주세요';
        pnlGateRender();
        pnlShake($('pnlPinGate'));
        return;
      }
      pnlGate.msg = '연결이 안 돼요. 잠시 후 다시 시도해 주세요';
      pnlGateRender();
      pnlShake($('pnlPinGate'));
    }).catch(function () {
      pnlGate.busy = false;
      pnlGate.buf = '';
      pnlGate.msg = '연결이 안 돼요. 잠시 후 다시 시도해 주세요';
      pnlGateRender();
    });
  }

  function pnlGateStartLockTimer() {
    if (pnlGate.lockTimer) return;
    pnlGate.lockTimer = setInterval(function () {
      if (pnlGate.lockUntil <= Date.now()) {
        clearInterval(pnlGate.lockTimer);
        pnlGate.lockTimer = null;
        pnlGate.lockUntil = 0;
        pnlGate.msg = '';
      }
      pnlGateRender();
    }, 250);
  }

  function pnlGatePress(key) {
    if (pnlPinUnlocked) return;
    if (pnlGate.lockUntil > Date.now()) { pnlGateRender(); return; }
    if (pnlGate.busy) return;
    if (key === 'del') {
      if (!pnlGate.buf) return;
      pnlGate.buf = pnlGate.buf.slice(0, -1);
      pnlGate.msg = '';
      pnlGateRender();
      return;
    }
    if (!/^[0-9]$/.test(key)) return;
    /* 4자리 PIN 전용 — 4번째 숫자를 누르면 자동 진행(설정 1단계 → 확인 2단계 → 제출) */
    if (pnlGate.buf.length >= 4) return;
    pnlGate.buf += key;
    pnlGate.msg = '';
    pnlGateRender();
    if (pnlGate.buf.length === 4) {
      pnlGate.busy = true;
      var step = pnlGate.step;
      if (step === 'setup1') setTimeout(pnlGateSetupNext, 120);
      else if (step === 'setup2') setTimeout(pnlGateSetupSubmit, 120);
      else setTimeout(pnlGateSubmit, 120);
    }
  }

  function pnlGateSubmit() {
    pnlGate.busy = false;
    if (pnlGate.lockUntil > Date.now()) { pnlGateRender(); return; }
    if (!pnlGate.buf || pnlGate.buf.length < 4) {
      pnlGate.msg = pnlGateIsGonjiamElder() ? '어머님 비밀번호 4자리를 입력해 주세요' : '보관증 비밀번호 4자리를 입력해 주세요';
      pnlGateRender();
      return;
    }
    pnlUnlockRequest(pnlGate.buf);
  }

  function pnlGateBegin() {
    if (isGonjiamOpsMode()) return;
    pnlGate.step = 'lock';
    pnlGate.buf = '';
    pnlGate.busy = false;
    pnlGate.msg = '';
    pnlGate.setupPin = '';
    pnlApplyLockUi();
    pnlGateRender();
    if (!pnlPinUnlocked && pnlTokenValid()) { pnlResumeFromToken(); return; }
    // v0.1.113: 곤지암은 서버 상태를 확인해 PIN 미설정이면 최초 설정 화면으로
    if (pnlGateIsGonjiamElder()) pnlGonjiamStatusCheck();
  }

  function pnlRelock() {
    pnlPinUnlocked = false;
    pnlGate.step = 'lock';
    pnlGate.buf = '';
    pnlGate.busy = false;
    pnlGate.msg = '';
    pnlGate.setupPin = '';
    pnlGate.statusReq = (pnlGate.statusReq || 0) + 1;
    pnlGate.statusBusy = false;
    pnlHistory.data = null;
    pnlHistory.ok = false;
    pnlLiveData = null;
    pnlClearPrivateStore();
    posClearPrivate();   // v0.1.116: POS 전용 탭 데이터도 다른 탭으로 나가면 즉시 비움
    renderPnlHistory();
    pnlApplyLockUi();
    pnlPinRenderCard();
    var section = $('tab-profit');
    if (section && section.classList.contains('active') && !isGonjiamOpsMode()) pnlGateBegin();
  }

  function pnlOnTabActivated(name) {
    /* v0.1.116: POS 탭은 손익·지출 탭과 같은 PIN 세션을 쓴다 — 같은 게이트(pnlGateBegin)로 토큰 재개 */
    if (name === 'profit' || name === 'pos') {
      if (isGonjiamOpsMode()) return;   /* v0.1.106: ?mode=ops 는 손익 요청·게이트 진입 자체를 하지 않는다 */
      if (pnlPinUnlocked) { pnlApplyLockUi(); renderPosTab(); return; }
      pnlGateBegin();
      renderPosTab();
      return;
    }
    pnlRelock(); /* 다른 탭으로 나가면 즉시 다시 잠금 */
  }

  function initPnlPin() {
    pnlBuildPad($('pnlPinGatePad'), pnlGatePress);
    var act = $('pnlPinActionBtn');
    if (act) act.addEventListener('click', function () {
      if (!pnlTokenValid()) { toast('이미 잠겨 있어요'); return; }
      pnlLockNow();
    });
    
    var bioAct = $('pnlBioActionBtn');
    if (bioAct) bioAct.addEventListener('click', function () {
      if (pnlBio.busy) return;
      if (pnlBioHas()) pnlBioUnregister(); else pnlBioRegister();
    });
    var bioGate = $('pnlPinBioBtn');
    if (bioGate) bioGate.addEventListener('click', pnlBioUnlock);
    pnlPinRenderCard();
    pnlApplyLockUi();
    pnlGateRender();
    pnlBioSupported().then(function () {
      pnlPinRenderCard();
      pnlGateRender();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { pnlRelock(); return; }
      var section = $('tab-profit');
      if (section && section.classList.contains('active') && !pnlPinUnlocked) pnlGateBegin();
      var posSection = $('tab-pos');   /* v0.1.116: POS 탭도 같은 PIN 세션으로 복귀 */
      if (posSection && posSection.classList.contains('active') && !pnlPinUnlocked) pnlGateBegin();
    });
    window.addEventListener('pagehide', function () { pnlRelock(); });
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 하단 탭 `업무지시`: 상단 카드 = 입력창 + `지시 보내기` /            */
  /*     하단 카드 = `최근 업무 지시 · 처리 현황` (최신순 카드 목록)            */
  /*   - 카테고리 버튼 없음 — 지시 내용은 그대로 POST /api/chat 으로 보낸다.   */
  /*   - station: 보고 있는 지점(돌고래 ↔ 곤지암 스위처 반영 · gonjiam.html 은 곤지암) */
  /*   - sender: 화면 모드로 자동 — 대표님 / 안소현님 / 어머님(곤지암) /        */
  /*             아버님(곤지암) / 주시현님(곤지암)                              */
  /*   - 상태 배지: handled:false → `확인 중`(앰버) · handled:true → `처리 완료`(그린) */
  /*   - 각 지시(user) 카드에 매칭되는 김소장 AI 답글(replyToId 우선, 없으면   */
  /*     이후 시간순 assistant)을 아래 박스에 표시                              */
  /*   - 안 읽은 답글: 업무지시 탭에서 마지막으로 본 김소장 AI 답글 시각 이후의   */
  /*     답글이 있으면 탭 아이콘 위에 빨간 숫자 배지. 탭에 들어가면 읽음 처리.   */
  /*   - 정체성은 오직 「김소장 AI」 — 다른 이름 문구는 쓰지 않는다.            */
  /* ------------------------------------------------------------------ */
  var CHAT_SEEN_KEY = 'ksj_chat_seen_v1';   // { dolgorae: '<마지막으로 본 김소장 AI 답글 timestamp>', gonjiam: '...' }
  var chatState = { station: null, messages: [], loading: false, loaded: false, sending: false, pollTimer: null, lastHtml: null, sentIds: {} };

  function chatStation() { return isGonjiamStation() ? 'gonjiam' : 'dolgorae'; }
  function chatSender() {
    
    if (isGonjiamMode()) {
      if (gonjiamOps) return gonjiamOpsWho() === 'dad' ? '아버님(곤지암)' : '주시현님(곤지암)'; // v0.1.53: 동생분 성함(주시현님) 반영
      return '어머님(곤지암)';
    }
    return viewMode === 's' ? '안소현님' : '대표님';
  }
  
  function chatSenderLabel() { return '사장님'; }
  function chatSeenRead() {
    try { var raw = localStorage.getItem(CHAT_SEEN_KEY); var o = raw ? JSON.parse(raw) : null; return (o && typeof o === 'object') ? o : {}; } catch (err) { return {}; }
  }
  function chatSeenWrite(station, ts) {
    try { var o = chatSeenRead(); o[station] = ts; localStorage.setItem(CHAT_SEEN_KEY, JSON.stringify(o)); } catch (err) { /* ignore */ }
  }
  function chatLatestAssistantTs(messages) {
    var ts = '';
    (messages || []).forEach(function (m) { if (m && m.role === 'assistant' && typeof m.timestamp === 'string' && m.timestamp > ts) ts = m.timestamp; });
    return ts;
  }
  function chatUnreadCount(messages, station) {
    var seen = chatSeenRead()[station] || '';
    var n = 0;
    (messages || []).forEach(function (m) { if (m && m.role === 'assistant' && typeof m.timestamp === 'string' && m.timestamp > seen) n++; });
    return n;
  }
  function chatRenderBadge(count) {
    var b = $('ordersNavBadge');
    if (!b) return;
    if (count > 0) {
      b.textContent = count > 9 ? '9+' : String(count);
      b.hidden = false;
      b.setAttribute('aria-label', '안 읽은 답글 ' + count + '개');
    } else {
      b.hidden = true;
      b.textContent = '';
      b.removeAttribute('aria-label');
    }
  }
  function chatFetch(station, since) {
    var url = '/api/chat?station=' + encodeURIComponent(station) + '&t=' + Date.now();
    if (since) url += '&since=' + encodeURIComponent(since);
    return apiFetch(url, { cache: 'no-store' }).then(function (data) {
      if (data && data.ok && Array.isArray(data.messages)) return data.messages;
      throw new Error('bad_chat_response');
    });
  }
  
  function chatLatestTimestamp(messages) {
    var ts = '';
    (messages || []).forEach(function (m) { if (m && typeof m.timestamp === 'string' && m.timestamp > ts) ts = m.timestamp; });
    return ts;
  }
  function chatMergeInto(existing, incoming) {
    var list = Array.isArray(existing) ? existing.slice() : [];
    var seen = {};
    list.forEach(function (m) { if (m && m.id) seen[m.id] = true; });
    (incoming || []).forEach(function (m) { if (m && m.id && !seen[m.id]) { list.push(m); seen[m.id] = true; } });
    list.sort(function (a, b) { return String((a && a.timestamp) || '') < String((b && b.timestamp) || '') ? -1 : 1; });
    if (list.length > 100) list = list.slice(-100);
    return list;
  }
  // Cloudflare KV는 결과 일관성이라 방금 보낸 메시지가 몇 초 뒤 조회에서 빠져 보일 수 있다.
  // 이 세션에서 방금 보낸 사용자 메시지(5분 이내)는 조회 목록에 나타날 때까지 화면에서 유지한다.
  // (그 외 KV 목록에 없는 오래된 메시지는 다시 붙이지 않는다 — 예전 목록이 중복으로 남지 않게)
  function chatMergeLocal(fetched) {
    var list = Array.isArray(fetched) ? fetched : [];
    var ids = {};
    list.forEach(function (m) { if (m && m.id) ids[m.id] = true; });
    var sent = chatState.sentIds || {};
    var now = Date.now();
    var extra = [];
    (chatState.messages || []).forEach(function (m) {
      if (!m || !m.id || m.role !== 'user') return;
      if (ids[m.id]) { delete sent[m.id]; return; }   // 서버 목록에 나타났으면 더는 따로 붙이지 않는다
      var t = Date.parse(m.timestamp || '');
      if (sent[m.id] && (!isFinite(t) || (now - t) < 300000)) extra.push(m);
    });
    chatState.sentIds = sent;
    if (!extra.length) return list;
    return list.concat(extra);
  }
  function ordersTabActive() {
    var panel = $('tab-orders');
    return !!(panel && panel.classList.contains('active'));
  }
  // 업무지시 탭 아이콘 배지 갱신 — 보고 있는 지점의 김소장 AI 답글 중 안 읽은 것
  function chatRefreshBadge() {
    if (ordersTabActive() || !$('ordersNavBadge')) return;
    var station = chatStation();
    chatFetch(station).then(function (messages) {
      if (ordersTabActive()) return;               // 그사이 업무지시 탭에 들어갔으면 그쪽이 처리
      if (chatStation() !== station) return;       // 그사이 지점을 바꿨으면 새 지점 기준으로 다시
      chatRenderBadge(chatUnreadCount(messages, station));
    }).catch(function () { /* 오프라인 등 — 배지는 마지막 상태 유지 */ });
  }
  function chatFormatTime(iso) {
    var t = Date.parse(iso || '');
    if (!isFinite(t)) return '';
    var d = new Date(t + 9 * 3600 * 1000);   // KST
    var h = d.getUTCHours();
    var ap = h < 12 ? '오전' : '오후';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return ap + ' ' + h12 + ':' + pad2(d.getUTCMinutes());
  }
  // 사용자 지시 1건 + 매칭되는 김소장 AI 답글을 묶어 최신순 카드 목록으로 만든다.
  //   - 답글 매칭: replyToId === 지시 id 우선, 없으면 그 지시 이후 시간순 assistant
  function ordersBuildItems(messages) {
    var list = Array.isArray(messages) ? messages : [];
    var users = [];
    var replies = [];
    list.forEach(function (m, idx) {
      if (!m || typeof m !== 'object') return;
      if (m.role === 'user') users.push({ m: m, idx: idx });
      else if (m.role === 'assistant') replies.push({ m: m, idx: idx });
    });
    function byTime(a, b) {
      var ta = String(a.m.timestamp || ''), tb = String(b.m.timestamp || '');
      if (ta !== tb) return ta < tb ? -1 : 1;
      return a.idx - b.idx;
    }
    users.sort(byTime);
    replies.sort(byTime);
    var byId = {};
    var ordered = [];
    users.forEach(function (u) {
      var item = { m: u.m, replies: [] };
      byId[u.m.id] = item;
      ordered.push(item);
    });
    replies.forEach(function (r) {
      var rid = r.m.replyToId;
      if (rid && byId[rid]) { byId[rid].replies.push(r.m); return; }
      // replyToId 가 없으면: 그 답글 시각까지의 사용자 지시 중 가장 최근 지시에 붙인다
      var target = null;
      var rts = String(r.m.timestamp || '');
      for (var i = 0; i < ordered.length; i++) {
        var uts = String(ordered[i].m.timestamp || '');
        if (!rts || !uts || uts <= rts) target = ordered[i];
      }
      if (target) target.replies.push(r.m);
    });
    ordered.reverse();   // 최신순
    return ordered;
  }
  function ordersRender() {
    var box = $('ordersList');
    if (!box) return;
    var msgs = chatState.messages || [];
    var html;
    if (chatState.loading && !msgs.length) {
      html = '<p class="orders-empty">불러오는 중…</p>';
    } else {
      var items = ordersBuildItems(msgs);
      if (!items.length) {
        html = '<p class="orders-empty">아직 보낸 업무 지시가 없어요. 위 칸에 편하게 적어 보내 주세요.</p>';
      } else {
        html = items.map(function (it) {
          var m = it.m;
          var done = m.handled === true;
          var sender = m.sender ? esc(chatSenderLabel()) : '';   // v0.1.76: 표시 호칭은 항상 `사장님`
          var time = esc(chatFormatTime(m.timestamp));
          var text = esc(m.text || '');
          var replyHtml = '';
          if (it.replies.length) {
            replyHtml = '<div class="order-reply">' +
              it.replies.map(function (r) {
                return '<span class="order-reply-name">김소장 AI</span>' +
                  '<p class="order-reply-text">' + esc(r.text || '') + '</p>';
              }).join('') +
            '</div>';
          }
          return '<article class="order-card' + (done ? ' is-done' : ' is-pending') + '">' +
            '<div class="order-card-top">' +
              (sender ? '<span class="order-sender">' + sender + '</span>' : '') +
              (time ? '<span class="order-time">' + time + '</span>' : '') +
              '<span class="order-badge ' + (done ? 'is-done' : 'is-pending') + '">' + (done ? '처리 완료' : '확인 중') + '</span>' +
            '</div>' +
            '<p class="order-text">' + text + '</p>' +
            replyHtml +
          '</article>';
        }).join('');
      }
    }
    // 5초 폴링에서 내용이 그대로면 다시 그리지 않는다 (스크롤·선택 유지)
    if (chatState.lastHtml === html) return;
    chatState.lastHtml = html;
    box.innerHTML = html;
  }
  function ordersMarkSeen() {
    var station = chatState.station || chatStation();
    var latest = chatLatestAssistantTs(chatState.messages);
    if (latest && latest > (chatSeenRead()[station] || '')) chatSeenWrite(station, latest);
    if (station === chatStation()) chatRenderBadge(chatUnreadCount(chatState.messages, station));
  }
  function ordersLoad() {
    var station = chatStation();
    if (chatState.station !== station) { chatState.station = station; chatState.messages = []; chatState.loaded = false; chatState.lastHtml = null; chatState.sentIds = {}; }
    var reqStation = station;
    var sinceTs = chatState.loaded ? chatLatestTimestamp(chatState.messages) : '';
    return chatFetch(reqStation, sinceTs).then(function (fetched) {
      if (chatStation() !== reqStation) return;   // 그사이 지점을 바꿨으면 새 지점 기준으로 다시 불러온다
      var messages = sinceTs ? chatMergeInto(chatState.messages, fetched) : fetched;
      chatState.messages = chatMergeLocal(messages);
      chatState.loading = false;
      chatState.loaded = true;
      if (ordersTabActive()) {
        ordersRender();
        ordersMarkSeen();
      } else if (reqStation === chatStation()) {
        chatRenderBadge(chatUnreadCount(chatState.messages, reqStation));
      }
    }).catch(function () {
      chatState.loading = false;
      if (ordersTabActive() && !chatState.loaded) {
        var box = $('ordersList');
        if (box) { chatState.lastHtml = ''; box.innerHTML = '<p class="orders-empty">지금은 연결이 안 돼요. 잠시 후 다시 들어와 주세요.</p>'; }
      }
    });
  }
  function ordersStopPoll() {
    if (chatState.pollTimer) { clearInterval(chatState.pollTimer); chatState.pollTimer = null; }
  }
  function ordersStartPoll() {
    ordersStopPoll();
    chatState.pollTimer = setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      if (!ordersTabActive()) { ordersStopPoll(); return; }
      ordersLoad();
    }, POLL_CHAT_MS);
  }
  function ordersOnTabActivated() {
    var station = chatStation();
    if (chatState.station !== station) { chatState.station = station; chatState.messages = []; chatState.loaded = false; chatState.lastHtml = null; chatState.sentIds = {}; }
    chatState.loading = !chatState.loaded;
    ordersRender();
    ordersLoad();
    ordersStartPoll();
  }
  function ordersOnTabDeactivated() {
    ordersStopPoll();
    // 이전에 업무지시 탭을 본 적이 있으면(앱 시작 때 불필요한 조회를 막는다) 그새 도착한 답글이 있는지 배지로 갱신
    if (chatState.station) chatRefreshBadge();
  }
  function chatOnResume() {
    if (ordersTabActive()) ordersLoad();
    else chatRefreshBadge();
  }
  function chatOnStationChanged() {
    if (ordersTabActive()) ordersOnTabActivated();
    else chatRefreshBadge();
  }
  function ordersAutoGrow() {
    var el = $('ordersInput');
    if (!el) return;
    el.style.height = 'auto';
    var h = Math.min(el.scrollHeight, 300);
    if (h > 0) el.style.height = h + 'px';
  }
  function ordersSend() {
    var input = $('ordersInput');
    if (!input) return;
    var text = String(input.value || '').replace(/^\s+|\s+$/g, '');
    if (!text) { input.focus(); return; }
    if (chatState.sending) return;
    var station = chatStation();
    chatState.sending = true;
    var btn = $('ordersSendBtn');
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    apiFetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ station: station, sender: chatSender(), text: text })
    }).then(function (data) {
      chatState.sending = false;
      if (btn) { btn.disabled = false; btn.textContent = '지시 보내기'; }
      if (!data || !data.ok || !data.message) { toast('보내지 못했어요. 잠시 후 다시 해 주세요'); return; }
      if (chatState.station !== station) { chatState.station = station; chatState.messages = []; chatState.loaded = false; chatState.lastHtml = null; chatState.sentIds = {}; }
      input.value = '';
      ordersAutoGrow();
      if (data.message.id) chatState.sentIds[data.message.id] = true;
      chatState.messages.push(data.message);
      chatState.loaded = true;
      chatState.loading = false;
      ordersRender();
    }).catch(function () {
      chatState.sending = false;
      if (btn) { btn.disabled = false; btn.textContent = '지시 보내기'; }
      toast('보내지 못했어요. 인터넷 연결을 확인해 주세요');
    });
  }
  function initChat() {
    var form = $('ordersForm');
    if (!form) return;
    form.addEventListener('submit', function (e) { e.preventDefault(); ordersSend(); });
    var input = $('ordersInput');
    if (input) input.addEventListener('input', ordersAutoGrow);
    chatRefreshBadge();
    setInterval(function () {
      if (document.visibilityState === 'visible' && !ordersTabActive()) chatRefreshBadge();
    }, POLL_BADGE_MS);
    // 푸시 알림 「💬 김소장 AI 답글 도착」 링크(?chat=1)로 열리면 업무지시 탭으로 바로 전환한다
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('chat') === '1') {
        activateTab('orders');
        q.delete('chat');
        var qs = q.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || ''));
      }
    } catch (err) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ */
  
  /*   - ?mode=ops 로 한 번 열면 ksj_gonjiam_ops_mode='1' 저장, ?mode=owner 로 해제 */
  /*   - 하단 4탭(v0.1.49: 현황·주문·입금·업무지시·설정), 손익·지출 탭·손익 비밀번호 카드 숨김 */
  /* ------------------------------------------------------------------ */
  var GONJIAM_OPS_KEY = 'ksj_gonjiam_ops_mode';
  var gonjiamOps = false;
  function initGonjiamOpsMode() {
    if (!isGonjiamMode()) { gonjiamOps = false; return; }
    try {
      var qm = new URLSearchParams(location.search).get('mode');
      if (qm === 'ops') localStorage.setItem(GONJIAM_OPS_KEY, '1');
      else if (qm === 'owner') localStorage.removeItem(GONJIAM_OPS_KEY);
      gonjiamOps = localStorage.getItem(GONJIAM_OPS_KEY) === '1';
    } catch (err) { gonjiamOps = false; }
  }
  function isGonjiamOpsMode() { return isGonjiamMode() && gonjiamOps; }
  


  var GONJIAM_OPS_WHO_KEY = 'ksj_gonjiam_ops_who_v1';
  function gonjiamOpsWho() {
    try { return localStorage.getItem(GONJIAM_OPS_WHO_KEY) === 'dad' ? 'dad' : 'bro'; } catch (err) { return 'bro'; }
  }
  function initGonjiamOpsWho() {
    if (!isGonjiamMode()) return;
    try {
      var qs = new URLSearchParams(location.search);
      var u = qs.get('u');
      if (u === 'dad') localStorage.setItem(GONJIAM_OPS_WHO_KEY, 'dad');
      else if (u === 'bro' || u === 'dongsaeng' || u === 'ops') localStorage.removeItem(GONJIAM_OPS_WHO_KEY);
    } catch (err) { /* ignore */ }
  }
  function applyGonjiamOpsUi() {
    if (!isGonjiamOpsMode()) return;
    document.body.classList.add('gonjiam-ops');
    // 하단 탭: 손익·지출 제거 → 4탭 균등 (현황 · 주문·입금 · 업무지시 · 설정)
    var pBtn = document.querySelector('.nav-btn[data-tab="profit"]');
    if (pBtn && pBtn.parentNode) pBtn.parentNode.removeChild(pBtn);
    applyNavCols();
    // 손익·지출 탭 숨김
    var panel = $('tab-profit');
    if (panel) { panel.classList.remove('active'); panel.hidden = true; }
    // 설정 탭의 손익 비밀번호 카드 제거 (v0.1.106: 변경 모달 없음)
    var pinCard = $('pnlPinCard');
    if (pinCard && pinCard.parentNode) pinCard.parentNode.removeChild(pinCard);
  }

  /* ------------------------------------------------------------------ */
  
  /*   - 선택값은 곤지암 전용 키 ksj_gonjiam_font_mode_v1 에 저장            */
  /* ------------------------------------------------------------------ */
  var FONT_MODE_KEY = 'ksj_gonjiam_font_mode_v1';
  function fontModeRead() {
    try {
      var v = localStorage.getItem(FONT_MODE_KEY);
      if (v === 'large' || v === 'normal') return v;
    } catch (err) { /* ignore */ }
    if (!isGonjiamMode()) return 'normal';
    if (!isGonjiamOpsMode()) return 'large';          // 어머님(사장 마스터) — 큰 글씨 기본
    return gonjiamOpsWho() === 'dad' ? 'large' : 'normal';   // 아버님(?mode=ops&u=dad) 큰 글씨 · 동생분(?mode=ops) 보통
  }
  function applyFontMode() {
    var mode = isGonjiamMode() ? fontModeRead() : 'normal';
    var on = mode === 'large';
    document.documentElement.classList.toggle('font-large', on);
    if (document.body) document.body.classList.toggle('font-large', on);
    var seg = $('fontSizeSeg');
    if (seg) {
      Array.prototype.forEach.call(seg.querySelectorAll('button'), function (b) {
        var active = b.getAttribute('data-font-size') === mode;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    var tag = $('fontSizeTag');
    if (tag) tag.textContent = on ? '큰 글씨' : '보통';
  }
  function initFontMode() {
    var seg = $('fontSizeSeg');
    if (seg) {
      seg.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('button[data-font-size]') : null;
        if (!btn) return;
        var v = btn.getAttribute('data-font-size');
        if (v !== 'large' && v !== 'normal') return;
        try { localStorage.setItem(FONT_MODE_KEY, v); } catch (err) { /* ignore */ }
        applyFontMode();
        toast(v === 'large' ? '큰 글씨로 바꿨어요' : '보통 글씨로 바꿨어요');
      });
    }
    applyFontMode();
  }

  /* ------------------------------------------------------------------ */
  /* 시작                                                                */
  /* ------------------------------------------------------------------ */
  initGonjiamOpsMode();
  initGonjiamOpsWho();   // v0.1.48: 아버님(?mode=ops&u=dad) · 동생분(?mode=ops) 발신자 구분
  initViewMode();
  pnlCleanupLegacyStorage();   // v0.1.106: 옛 로컬 PIN 해시·공개 손익 캐시 삭제
  pnlClearPrivateStore();      // v0.1.106: 손익·마진·사입가는 잠금 해제 뒤 서버(/api/pnl/*)에서만
  applyGonjiamOpsUi();
  applyNavCols();        // v0.1.92: 남은 하단 탭 버튼 수에 맞춰 열 수 적용 — 돌고래 index.html 4탭(nav-4) · 곤지암 5탭(nav-5)
  applyViewModeDom();
  initTheme();   // v0.1.83: 화면 테마 3단(라이트/밤낮 자동/다크) 적용 + 1분 재점검
  initAwards();  // v0.1.102: 🏆 판매 축하 ON/OFF 토글 · 축하 오버레이 닫기 바인딩 (돌고래·곤지암 공통 · 미리보기 버튼 제거)
  if (isGonjiamMode()) applyGonjiamUi();
  renderStore();
  initPnlPin();
  posFetchSummary();   // v0.1.115: 손익 PIN 토큰 있으면 돌고래 POS 요약 먼저 불러오기(없으면 요청 0건)
  if ($('posUnlockGoBtn')) $('posUnlockGoBtn').addEventListener('click', posUnlockGo);   // v0.1.116: POS 탭 잠금 안내 버튼
  if ($('posCreditCsvBtn')) $('posCreditCsvBtn').addEventListener('click', posDownloadCreditCsv);
  /* v0.1.117: [일별 | 월별] 세그먼트 · 날짜/월 화살표 · 미니 막대 · 월 누적 버튼 */
  if ($('posSegDay')) $('posSegDay').addEventListener('click', function () { posSetView('day'); });
  if ($('posSegMonth')) $('posSegMonth').addEventListener('click', function () { posSetView('month'); });
  if ($('posPrevBtn')) $('posPrevBtn').addEventListener('click', function () { posGoMonth(-1); });
  if ($('posNextBtn')) $('posNextBtn').addEventListener('click', function () { posGoMonth(1); });
  if ($('posDayPrevBtn')) $('posDayPrevBtn').addEventListener('click', function () { posGoDay(-1); });
  if ($('posDayNextBtn')) $('posDayNextBtn').addEventListener('click', function () { posGoDay(1); });
  if ($('posDayMonthSumBtn')) $('posDayMonthSumBtn').addEventListener('click', function () { posSetView('month'); });
  if ($('posDayBars')) $('posDayBars').addEventListener('click', function (ev) {
    var t = ev && ev.target;
    var el = (t && t.closest) ? t.closest('[data-day]') : null;
    if (el) posDayJump(el.getAttribute('data-day'));
  });
  initFontMode();

  // 실시간 데이터 동기화: 앱 실행 시 · 백그라운드에서 다시 열 때 · ↻ 버튼 클릭 시
  
  syncLive(false);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      applyTheme();   // v0.1.83: 화면 복귀 시 한국 시각 기준 테마 재적용(밤낮 자동 경계)
      syncLive(false);
      fetchServerState();
      posRefreshCurrent();   // v0.1.117: 보고 있는 달(없으면 최신) POS 요약 갱신(토큰 있을 때만)
      chatOnResume();   // v0.1.49: 업무지시 탭이면 목록 새로고침 / 다른 탭이면 안 읽은 답글 배지 갱신
      refreshPushPermission();   // v0.1.54: 갤럭시 설정에서 알림 권한을 바꾸고 돌아오면 배지·버튼 상태 반영
    }
  });
  window.addEventListener('online', function () { syncLive(false); fetchServerState(); });
  window.addEventListener('focus', function () { fetchServerState(); });
  $('liveRefreshBtn').addEventListener('click', function () { syncLive(true); fetchServerState(); });

  // 서버 상태(주문 확인 대기 · 미입금 경고) + 푸시 알림 초기화
  fetchServerState().then(function () {
    try {
      var params = new URLSearchParams(location.search);
      if (params.get('action') === 'order-confirm' && !isGonjiamStation()) {
        activateTab('order');
        var po = serverState.pendingOrder;
        if (po && po.status === 'pending') {
          ocDismissedOrderId = null;
          if ($('orderConfirmModal').hidden) openOrderModal();
        }
      }
    } catch (err) { /* ignore */ }
  });
  setInterval(function () {
    if (document.visibilityState === 'visible') fetchServerState();
  }, POLL_STATE_MS);
  // v0.1.59: 하이레벨 10분 자동 조회(Worker v9 크론) 결과를 화면에 자동 반영 — 화면이 보일 때만 10분마다 실시간 동기화
  setInterval(function () {
    if (document.visibilityState === 'visible') syncLive(false);
  }, 10 * 60 * 1000);
  if (isGonjiamMode()) {
    initGonjiamTutorial();
  }
  initPush();   // v0.1.51: 곤지암(gonjiam.html · ?mode=ops · ?mode=ops&u=dad)에서도 푸시 알림을 켠다

  // 마지막으로 보던 탭 복원 (?tab=... 링크 우선, 예전 ?tab=rules는 설정 탭으로)
  try {
    var qtab = normalizeTab(new URLSearchParams(location.search).get('tab') || '');
    if (qtab && document.getElementById('tab-' + qtab)) {
      activateTab(qtab);
    } else if (isGonjiamMode()) {
      activateTab('status');
    } else {
      var savedTab = normalizeTab(sessionStorage.getItem('kimsojang.tab') || '');
      if (savedTab && document.getElementById('tab-' + savedTab)) activateTab(savedTab);
    }
  } catch (err) { /* ignore */ }

  initChat();   // v0.1.49: 업무지시 탭 (지시 보내기 · 목록 · 탭 배지 · ?chat=1 → 업무지시 탭)

  /* 서비스 워커 등록 + v0.1.71 무인 자동 업데이트 (상대 경로 → GitHub Pages 서브패스에서도 동작)
     - 앱 시작 · 백그라운드 → 포그라운드 복귀(visibilitychange) · 30분 주기로 reg.update() 로 새 sw.js 확인
     - controllerchange(새 서비스 워커 활성화) 시: 첫 설치(기존 컨트롤러 없음)는 새로고침하지 않고,
       입력 중인 input/textarea 가 있으면 포커스가 빠질 때까지 기다렸다가 10초 가드 뒤 자동 새로고침한다.
     - 사용자에게 팝업·배너를 띄우지 않는다 (완전 무인 자동 반영) */
  if ('serviceWorker' in navigator) {
    var SW_RELOAD_GUARD_KEY = 'ksj.sw.reloadedAt';
    var SW_RELOAD_MIN_GAP_MS = 10 * 1000;
    var SW_UPDATE_INTERVAL_MS = 30 * 60 * 1000;
    var swReg = null;
    var swHadController = !!navigator.serviceWorker.controller;
    var swReloadPending = false;
    var swPendingTimer = null;

    function swIsTyping() {
      var el = document.activeElement;
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toUpperCase();
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') return false;
      var type = String(el.type || '').toLowerCase();
      if (tag === 'INPUT' && /^(checkbox|radio|button|submit|reset|range|color|file|hidden|image)$/.test(type)) return false;
      if (String(el.value || '').length === 0) return false;
      // 화면에 보이지 않는(숨긴) 입력란은 입력 중으로 보지 않는다
      if (el.getClientRects && el.getClientRects().length === 0) return false;
      return true;
    }

    function swReloadOnce() {
      try {
        var last = parseInt(sessionStorage.getItem(SW_RELOAD_GUARD_KEY) || '0', 10) || 0;
        if (Date.now() - last < SW_RELOAD_MIN_GAP_MS) return;   // 10초 내 중복 새로고침 금지
        sessionStorage.setItem(SW_RELOAD_GUARD_KEY, String(Date.now()));
      } catch (err) { /* sessionStorage 를 못 써도 1회는 새로고침 */ }
      location.reload();
    }

    function swApplyUpdate() {
      if (swIsTyping()) {
        // 입력 중인 값 보호: 포커스가 빠지거나 값이 비워진 뒤에 새로고침
        swReloadPending = true;
        if (swPendingTimer) return;
        swPendingTimer = setInterval(function () {
          if (!swReloadPending) { clearInterval(swPendingTimer); swPendingTimer = null; return; }
          if (document.visibilityState !== 'visible') return;
          if (swIsTyping()) return;
          swReloadPending = false;
          clearInterval(swPendingTimer); swPendingTimer = null;
          swReloadOnce();
        }, 1000);
        return;
      }
      swReloadOnce();
    }

    // 입력란에서 포커스가 빠지면 대기 중이던 새로고침을 바로 실행
    document.addEventListener('focusout', function () {
      if (!swReloadPending) return;
      setTimeout(function () {
        if (!swReloadPending) return;
        if (swIsTyping()) return;
        swReloadPending = false;
        if (swPendingTimer) { clearInterval(swPendingTimer); swPendingTimer = null; }
        swReloadOnce();
      }, 250);
    }, true);

    // 새 서비스 워커가 활성화(controllerchange)될 때만 자동 새로고침
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!swHadController) {
        // 최초 방문(이전 컨트롤러 없음) + clients.claim → 새로고침 금지 (불필요한 리로드 방지)
        swHadController = true;
        return;
      }
      swApplyUpdate();
    });

    function swActivateWaiting(reg) {
      if (reg && reg.waiting) {
        try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (err) { /* ignore */ }
      }
    }

    function swCheckForUpdate() {
      if (!swReg) return;
      swActivateWaiting(swReg);
      try {
        var p = swReg.update();
        if (p && typeof p.then === 'function') {
          p.then(function (reg) { swActivateWaiting(reg || swReg); }).catch(function () {});
        }
      } catch (err) { /* ignore */ }
    }

    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        swReg = reg;
        swActivateWaiting(reg);
        // 새 워커가 설치되면 기존 탭을 바로 최신으로 교체
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              try { nw.postMessage({ type: 'SKIP_WAITING' }); } catch (err) { /* ignore */ }
            }
          });
        });
        swCheckForUpdate();   // 앱 시작 시 즉시 새 버전 확인
      }).catch(function (err) {
        if (window.console && console.warn) console.warn('Service worker registration failed:', err);
      });
    });

    // 백그라운드 → 포그라운드 복귀 시 새 버전 확인
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') swCheckForUpdate();
    });
    // 30분마다 새 버전 확인 (앱을 켜 둔 채 오래 두어도 자동 반영)
    setInterval(function () {
      if (document.visibilityState === 'visible') swCheckForUpdate();
    }, SW_UPDATE_INTERVAL_MS);
  }
})();
