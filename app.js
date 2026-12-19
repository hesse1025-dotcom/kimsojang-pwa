/* ==========================================================================
   김소장 — S-OIL 주유소 범용 관리 PWA
   - 멀티 업장(돌고래주유소 실측 스냅샷 + 곤지암 셀프 샘플 템플릿 + 새 업장 추가)
   - 모든 상태는 이 기기의 localStorage 에만 저장됩니다. (서버 전송 없음)
   - 공개 저장소 배포용: 연락처·계좌번호·사업자번호·비밀번호 등 민감 정보 없음
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'kimsojang.pwa.v1';
  var APP_VERSION = 'v0.1.6';
  var DEFAULT_IDS = ['dolgorae', 'gonjiam'];

  var FUELS = {
    diesel: { label: '경유', className: 'fuel-diesel' },
    gasoline: { label: '휘발유', className: 'fuel-gasoline' },
    premium: { label: '고급', className: 'fuel-premium' },
    kerosene: { label: '등유', className: 'fuel-kerosene' }
  };
  var FUEL_KEYS = ['diesel', 'gasoline', 'premium', 'kerosene'];
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  /* ------------------------------------------------------------------ */
  /* 유틸                                                                */
  /* ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }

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

  function round1(n) { return Math.round((Number(n) || 0) * 10 + 1e-7) / 10; }
  function fmt1(n) {
    return round1(n).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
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
  function withCommas(value) {
    var d = digitsOnly(value).replace(/^0+(?=\d)/, '');
    if (!d) return '';
    return d.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function parseNumber(value) {
    var d = digitsOnly(value);
    return d ? Number(d) : 0;
  }
  function setCommaValue(el, value) {
    if (!el) return;
    if (value == null || value === '') { el.value = ''; return; }
    el.value = withCommas(String(value));
  }
  function formatCommaInput(el) {
    var raw = el.value;
    var caret = (typeof el.selectionStart === 'number') ? el.selectionStart : raw.length;
    var digitsBefore = digitsOnly(raw.slice(0, caret)).length;
    var formatted = withCommas(raw);
    if (formatted === raw) return;
    el.value = formatted;
    if (document.activeElement === el && typeof el.setSelectionRange === 'function') {
      var pos = 0, seen = 0;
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
  function toYMD(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseYMD(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || '');
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? null : d;
  }
  function fmtDateKR(d) { return (d.getMonth() + 1) + '/' + d.getDate() + '(' + WEEKDAYS[d.getDay()] + ')'; }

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
      updated: '12/19 14:07',
      tanks: [
        { id: 'T1', label: '경유주', fuel: 'diesel', role: 'dieselMain', vol: 39718, cap: 50000 },
        { id: 'T2', label: '휘발주', fuel: 'gasoline', role: 'gasMain', vol: 17971, cap: 50000 },
        { id: 'T3', label: '고급', fuel: 'premium', role: 'premium', vol: 17754, cap: 50000 },
        { id: 'T4', label: '경유보', fuel: 'diesel', role: 'aux', vol: 1583, cap: 50000 },
        { id: 'T5', label: '휘발', fuel: 'gasoline', role: 'aux', vol: 9138, cap: 50000 },
        { id: 'T6', label: '경유', fuel: 'diesel', role: 'aux', vol: 15753, cap: 50000 },
        { id: 'T7', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 2216, cap: 50000 }
      ],
      dailyAvg: { diesel: 20017, gasoline: 15484, premium: 1476, kerosene: 360 },
      prices: {
        updated: '12/19 18:22',
        rows: [
          { name: '돌고래주유소', mine: true, gasoline: 1755, diesel: 1745, premium: 2240 },
          { name: '행정타운주유소', gasoline: 1755, diesel: 1745, premium: null },
          { name: '탄벌주유소', gasoline: 1773, diesel: 1763, premium: 2240 },
          { name: '광주제일주유소', gasoline: 1773, diesel: 1763, premium: null },
          { name: '청정에너지주유소', gasoline: 1775, diesel: 1775, premium: 2135 }
        ]
      },
      connections: [
        { icon: '🛢️', name: '탱크몬 (하이레벨)', desc: '7개 탱크 재고 스냅샷', status: '연결됨', ok: true },
        { icon: '🧾', name: 'S-OIL e-Biz', desc: '여신 한도 · 주문 · 입고 대조', status: '연결됨', ok: true },
        { icon: '📋', name: 'oilreport 수급보고', desc: '매주 월요일 자동 제출', status: '연결됨', ok: true }
      ],
      settings: { cutoff: '18:00', arrival: '06:00', checks: '05:00, 07:00, 11:00, 14:00', priceAm: '09:12', pricePm: '18:12' },
      rules: { mainMin: 6000, baseDiesel: 28000, baseGasoline: 28000, premiumMin: 3000, premiumDrums: 80, keroseneMin: 2000, keroseneSet: 'set', weekendPre: true, dropMode: 'min' },
      unitPrices: { diesel: 1713, gasoline: 1724, premium: null, kerosene: 1320 },
      deposit: { creditLimit: 150000000, arBalance: 68335015, waitAmount: 142000000 },
      expenses: [
        { name: '임대료', amount: 10000000 },
        { name: '인건비 (직원 4명)', amount: 12000000 }
      ],
      profitMode: 'pos',
      profit: {
        monthLabel: '2026년 11월 월별 손익',
        volume: 935070.2,
        days: 30,
        revenue: 1709217292,
        txCount: 24862,
        stockDrop: 14611,
        stockCost: 24417463,
        pos: {
          margin: 46136391,
          sub: 'POS 순매출 1,709,217,292원 · 재고 감소 14,611L 보정'
        },
        opinet: {
          margin: 55878624,
          sub: '오피넷 월평균판매가 × 매입량 − 매입액 (기존 공식)'
        },
        incentive: 2574338,
        cardFee: 24659768,
        cardFeeNote: '1.5% · 카드매출 실액 기준',
        warSupport: 26064840,
        warBasis: '전쟁지원금 30원/L × 868,828L = 26,064,840원',
        cashback: 1509096,
        footnote: '2026년 11월 POS 24,862건 실측 · 재고 감소 14,611L(원가 약 24,417,463원) 보정 · 부가세 환산 ÷1.1 · 고정지출은 아래 입력값을 반영해요.'
      },
      recentOrders: [
        { title: '12/21(월) 06:00 예정 · 경유 20,000L + 등유 8,000L', desc: '등유 세트 주문 · 출하대기', status: '출하대기', cls: 'tag-warn' },
        { title: '12/19(토) 06:00 입고 · 경유 56,185L + 휘발유 28,196L', desc: '실출하량 · 탱크 실측 대조 완료', status: '입고완료', cls: 'tag-ok' },
        { title: '12/18(금) 06:00 입고 · 고급휘발유 16,000L (80드럼)', desc: '온산 출하 · 실측 확인', status: '입고완료', cls: 'tag-ok' }
      ]
    };
  }

  function defaultGonjiam() {
    return {
      id: 'gonjiam',
      name: '곤지암 셀프 S-OIL',
      region: '경기 광주',
      kind: '셀프',
      mode: 'template',
      updated: '샘플 템플릿',
      tanks: [
        { id: 'T1', label: '경유', fuel: 'diesel', role: 'dieselMain', vol: 16800, cap: 30000 },
        { id: 'T2', label: '휘발유', fuel: 'gasoline', role: 'gasMain', vol: 11200, cap: 30000 },
        { id: 'T3', label: '고급', fuel: 'premium', role: 'premium', vol: 3600, cap: 20000 },
        { id: 'T4', label: '등유', fuel: 'kerosene', role: 'kerosene', vol: 2400, cap: 10000 }
      ],
      dailyAvg: { diesel: 4200, gasoline: 3100, premium: 180, kerosene: 90 },
      prices: {
        updated: '샘플',
        rows: [
          { name: '곤지암 셀프 (샘플)', mine: true, gasoline: 1699, diesel: 1689, premium: 2199 },
          { name: '인근 A 주유소 (샘플)', gasoline: 1709, diesel: 1699, premium: null },
          { name: '인근 B 주유소 (샘플)', gasoline: 1715, diesel: 1705, premium: 2215 }
        ]
      },
      connections: [
        { icon: '🛢️', name: '탱크몬 (하이레벨)', desc: '연결하면 4개 탱크를 자동 인식해요', status: '미연결', ok: false },
        { icon: '🧾', name: 'S-OIL e-Biz', desc: '연결하면 여신 한도·주문을 읽어와요', status: '미연결', ok: false },
        { icon: '📋', name: 'oilreport 수급보고', desc: '연결하면 주간 보고를 자동화해요', status: '미연결', ok: false }
      ],
      settings: { cutoff: '18:00', arrival: '06:00', checks: '05:00, 07:00, 11:00, 14:00', priceAm: '09:12', pricePm: '18:12' },
      rules: { mainMin: 6000, baseDiesel: 20000, baseGasoline: 20000, premiumMin: 3000, premiumDrums: 40, keroseneMin: 2000, keroseneSet: 'set', weekendPre: true, dropMode: 'min' },
      unitPrices: { diesel: 1713, gasoline: 1724, premium: null, kerosene: 1320 },
      deposit: { creditLimit: 100000000, arBalance: 0, waitAmount: 0 },
      expenses: [
        { name: '임대료', amount: 0 },
        { name: '인건비', amount: 0 }
      ],
      profitMode: 'pos',
      profit: null,
      recentOrders: []
    };
  }

  function freshState() {
    return {
      version: 1,
      activeStoreId: 'dolgorae',
      stores: [defaultDolgorae(), defaultGonjiam()],
      reservations: [],
      theme: 'system'
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.stores) || !parsed.stores.length) return freshState();
      if (!Array.isArray(parsed.reservations)) parsed.reservations = [];
      if (!parsed.theme) parsed.theme = 'system';
      if (!parsed.stores.some(function (s) { return s.id === parsed.activeStoreId; })) {
        parsed.activeStoreId = parsed.stores[0].id;
      }
      return parsed;
    } catch (err) {
      return freshState();
    }
  }

  var state = loadState();

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 저장 공간 부족 등 무시 */ }
  }

  function activeStore() {
    return state.stores.filter(function (s) { return s.id === state.activeStoreId; })[0] || state.stores[0];
  }

  function defaultExpensesFor(store) {
    if (store.id === 'dolgorae') return [{ name: '임대료', amount: 10000000 }, { name: '인건비 (직원 4명)', amount: 12000000 }];
    return [{ name: '임대료', amount: 0 }, { name: '인건비', amount: 0 }];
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
  /* 테마 · 온라인 상태                                                   */
  /* ------------------------------------------------------------------ */
  var darkMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyTheme() {
    var pref = state.theme || 'system';
    var dark = pref === 'dark' || (pref === 'system' && darkMedia && darkMedia.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var sel = $('themeSelect');
    if (sel) sel.value = pref;
  }
  if (darkMedia && darkMedia.addEventListener) {
    darkMedia.addEventListener('change', function () { if ((state.theme || 'system') === 'system') applyTheme(); });
  }

  function updateNet() {
    var on = navigator.onLine !== false;
    $('netText').textContent = on ? '온라인' : '오프라인';
    $('netPill').classList.toggle('is-off', !on);
  }
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);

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
  function activateTab(name) {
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
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { activateTab(btn.dataset.tab); });
  });

  /* ------------------------------------------------------------------ */
  /* 모달 공통                                                           */
  /* ------------------------------------------------------------------ */
  function openModal(id) {
    var el = $(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal(id) {
    var el = $(id);
    if (!el) return;
    el.hidden = true;
    if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.style.overflow = '';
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
  /* 상단 업장 배너                                                       */
  /* ------------------------------------------------------------------ */
  function renderStoreBanner(store) {
    $('storeName').textContent = store.name;
    var tag = $('storeTag');
    tag.textContent = store.mode === 'live' ? '실측 데이터' : '샘플 템플릿';
    tag.classList.toggle('is-live', store.mode === 'live');
    var meta = '탱크 ' + store.tanks.length + '개';
    meta += store.mode === 'live' ? ' · ' + store.updated + ' 기준' : ' · 직접 입력 가능';
    if (store.region) meta = store.region + ' · ' + meta;
    $('storeMeta').textContent = meta;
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
      return '<div class="tank' + (low ? ' is-low' : '') + '">' +
        '<div class="tank-id">' + esc(t.id) + '</div>' +
        '<div class="tank-label">' + esc(t.label) + '</div>' +
        '<div class="tank-bar" role="img" aria-label="' + esc(t.id + ' ' + t.label + ' ' + fmt(vol) + '리터, ' + Math.round(pct) + '퍼센트') + '">' +
          '<span class="tank-fill ' + fuel.className + '" style="height:' + height.toFixed(1) + '%"></span>' +
        '</div>' +
        '<div class="tank-pct">' + Math.round(pct) + '%</div>' +
        '<div class="tank-vol">' + fmt(vol) + '</div>' +
      '</div>';
    }).join('');

    $('tankUpdated').textContent = store.updated + (store.mode === 'live' ? ' 기준' : '') + ' · 단위 L';
    var r = store.rules || {};
    var note = 'T1·T2 하한 ' + fmt(r.mainMin) + 'L · T3 고급 ' + fmt(r.premiumMin) + 'L · 등유 ' + fmt(r.keroseneMin) + 'L. 하한 이하가 되면 빨간색으로 표시돼요.';
    if (store.dailyAvg) {
      note += ' 잔여일수는 최근 7일 일평균 기준(경유 ' + fmt(store.dailyAvg.diesel) + ' · 휘발유 ' + fmt(store.dailyAvg.gasoline) + ' · 고급 ' + fmt(store.dailyAvg.premium) + ' · 등유 ' + fmt(store.dailyAvg.kerosene) + ' L/일).';
    } else {
      note += ' 일평균을 입력하면 유종별 잔여일수가 표시돼요.';
    }
    $('tankFootnote').textContent = note;
  }

  function renderFuelSummary(store) {
    var totals = { diesel: 0, gasoline: 0, premium: 0, kerosene: 0 };
    var present = {};
    store.tanks.forEach(function (t) {
      if (totals[t.fuel] == null) totals[t.fuel] = 0;
      totals[t.fuel] += Number(t.vol) || 0;
      present[t.fuel] = true;
    });
    $('fuelSummary').innerHTML = FUEL_KEYS.filter(function (f) { return present[f]; }).map(function (f) {
      var avg = store.dailyAvg ? Number(store.dailyAvg[f]) : 0;
      var days = avg > 0 ? totals[f] / avg : null;
      return '<div class="fuel-chip">' +
        '<div class="fuel-chip-head"><span class="fuel-dot ' + FUELS[f].className + '"></span>' + FUELS[f].label + '</div>' +
        '<div class="fuel-chip-total">' + fmt(totals[f]) + ' L</div>' +
        '<div class="fuel-chip-days">' + (days != null ? '약 ' + days.toFixed(1) + '일분' : '일평균 미입력') + '</div>' +
      '</div>';
    }).join('');
  }

  function renderPrices(store) {
    var p = store.prices || { rows: [] };
    $('priceUpdated').textContent = (p.updated ? p.updated + ' · ' : '') + '원/L';
    var rows = p.rows || [];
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
    $('connList').innerHTML = (store.connections || []).map(function (c) {
      return '<div class="conn-item">' +
        '<span class="conn-icon" aria-hidden="true">' + esc(c.icon) + '</span>' +
        '<div class="conn-info"><div class="conn-name">' + esc(c.name) + '</div><div class="conn-desc">' + esc(c.desc) + '</div></div>' +
        '<span class="tag ' + (c.ok ? 'tag-ok' : 'tag-neutral') + '">' + esc(c.status) + '</span>' +
      '</div>';
    }).join('');
    $('syncTime').textContent = store.mode === 'live' ? '마지막 동기화 ' + store.updated : '샘플 템플릿 · 계정 미연결';
  }

  /* ------------------------------------------------------------------ */
  /* TAB 2: 주문·입금                                                    */
  /* ------------------------------------------------------------------ */
  function syncSimInputs(store) {
    var d = roleTank(store, 'dieselMain');
    var g = roleTank(store, 'gasMain');
    var p = roleTank(store, 'premium');
    var k = roleTank(store, 'kerosene');
    $('simDiesel').value = d ? d.vol : 0;
    $('simGasoline').value = g ? g.vol : 0;
    $('simPremium').value = p ? p.vol : 0;
    $('simKerosene').value = k ? k.vol : 0;
  }

  function populateRules(store) {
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

  function populateUnitPrices(store) {
    var u = store.unitPrices || {};
    setCommaValue($('priceDiesel'), u.diesel == null ? '' : u.diesel);
    setCommaValue($('priceGasoline'), u.gasoline == null ? '' : u.gasoline);
    setCommaValue($('pricePremium'), u.premium == null ? '' : u.premium);
    setCommaValue($('priceKerosene'), u.kerosene == null ? '' : u.kerosene);
  }

  function populateDeposit(store) {
    var d = store.deposit || { creditLimit: 0, arBalance: 0, waitAmount: 0 };
    setCommaValue($('depCreditLimit'), d.creditLimit);
    setCommaValue($('depAr'), d.arBalance);
    setCommaValue($('depWait'), d.waitAmount);
  }

  function simDateValue() {
    var input = $('simDate');
    if (!input.value) input.value = toYMD(new Date());
    return input.value;
  }

  function computeOrder(store, sim) {
    var r = store.rules;
    var dieselLow = sim.diesel <= r.mainMin;
    var gasLow = sim.gasoline <= r.mainMin;
    var premLow = sim.premium <= r.premiumMin;
    var kerLow = sim.kerosene <= r.keroseneMin;

    var dieselQty = dieselLow ? Number(r.baseDiesel) || 0 : 0;
    var gasQty = gasLow ? Number(r.baseGasoline) || 0 : 0;
    var premQty = premLow ? (Number(r.premiumDrums) || 0) * 200 : 0;
    var kerQty = 0;
    var kerReportOnly = false;
    var kerSetRides = false;

    if (kerLow) {
      if (r.keroseneSet === 'set') {
        kerQty = 8000;
        if (dieselLow) {
          kerSetRides = true; // 경유 1차 주문에 합차
        } else {
          dieselQty = 20000; // 경유 20,000L + 등유 8,000L 세트
        }
      } else {
        kerReportOnly = true;
      }
    }

    var lines = [];
    if (dieselQty > 0) {
      lines.push({ fuel: 'diesel', name: '경유_초저유황', qty: dieselQty, unit: store.unitPrices.diesel,
        note: (!dieselLow && kerLow) ? '등유 세트(경유 20,000L + 등유 8,000L)로 함께 주문' : (kerSetRides ? '등유 8,000L가 이 주문에 합차돼요' : '기본 주문량') });
    }
    if (gasQty > 0) lines.push({ fuel: 'gasoline', name: '휘발유', qty: gasQty, unit: store.unitPrices.gasoline, note: '기본 주문량' });
    if (premQty > 0) lines.push({ fuel: 'premium', name: '고급휘발유', qty: premQty, unit: store.unitPrices.premium, note: r.premiumDrums + '드럼 × 200L · 하한 ' + fmt(r.premiumMin) + 'L' });
    if (kerQty > 0) lines.push({ fuel: 'kerosene', name: '등유', qty: kerQty, unit: store.unitPrices.kerosene, note: '경유 20,000L + 등유 8,000L 세트 규칙' });

    return {
      dieselLow: dieselLow, gasLow: gasLow, premLow: premLow, kerLow: kerLow,
      kerReportOnly: kerReportOnly, lines: lines,
      sim: sim, rules: r
    };
  }

  function currentSim(store) {
    return {
      diesel: numFrom('simDiesel'),
      gasoline: numFrom('simGasoline'),
      premium: numFrom('simPremium'),
      kerosene: numFrom('simKerosene')
    };
  }

  function renderSimResult(store) {
    store = store || activeStore();
    var sim = currentSim(store);
    var result = computeOrder(store, sim);
    var r = result.rules;

    // 주문 기준일 안내
    var dateStr = simDateValue();
    var dateObj = parseYMD(dateStr);
    var notice = $('simDayNotice');
    var noticeText = '';
    var arrivalText = '다음 영업일 ' + (store.settings ? store.settings.arrival : '06:00') + ' 입고';
    if (dateObj) {
      var dow = dateObj.getDay();
      if (dow === 0 || dow === 6) {
        noticeText = (dow === 0 ? '일요일' : '토요일') + '은 e-Biz 주문을 넣을 수 없어요. 주말 입고분은 금요일에 미리 주문해요.';
        arrivalText = '주말 · 주문 불가';
      } else if (dow === 5) {
        var sat = new Date(dateObj.getTime()); sat.setDate(sat.getDate() + 1);
        var mon = new Date(dateObj.getTime()); mon.setDate(mon.getDate() + 3);
        noticeText = '금요일이에요. 토요일 ' + store.settings.arrival + '(경유 1차 + 휘발유 1차)과 월요일 ' + store.settings.arrival + ' 입고분을 함께 주문해요.';
        arrivalText = fmtDateKR(sat) + ' ' + store.settings.arrival + ' · ' + fmtDateKR(mon) + ' ' + store.settings.arrival + ' 입고';
      } else {
        var next = new Date(dateObj.getTime()); next.setDate(next.getDate() + 1);
        arrivalText = fmtDateKR(next) + ' ' + store.settings.arrival + ' 입고';
      }
    }
    if (noticeText) { notice.textContent = noticeText; notice.hidden = false; } else { notice.hidden = true; }

    var judge = [
      { label: '경유 (T1)', sim: sim.diesel, min: r.mainMin, need: result.dieselLow },
      { label: '휘발유 (T2)', sim: sim.gasoline, min: r.mainMin, need: result.gasLow },
      { label: '고급 (T3)', sim: sim.premium, min: r.premiumMin, need: result.premLow },
      { label: '등유 (T7)', sim: sim.kerosene, min: r.keroseneMin, need: result.kerLow }
    ];
    var html = '<div class="judge-grid">' + judge.map(function (j) {
      return '<div class="judge-item">' +
        '<div><div class="judge-name">' + j.label + '</div><div class="judge-sub">' + fmt(j.sim) + 'L / 하한 ' + fmt(j.min) + 'L</div></div>' +
        '<span class="sim-judge ' + (j.need ? 'need' : 'ok') + '">' + (j.need ? '주문 필요' : '여유') + '</span>' +
      '</div>';
    }).join('') + '</div>';

    if (!result.lines.length) {
      html += '<div class="sim-empty"><strong>오늘은 주문할 유종이 없어요</strong>' +
        (result.kerReportOnly ? '등유는 하한 미달이지만 "보고만" 설정이라 주문하지 않아요.' : '주유 탱크가 모두 하한 위에 있어요. 다음 재고 확인 때 다시 판단해요.') +
      '</div>';
    } else {
      var total = 0;
      var missingPrice = false;
      var rows = result.lines.map(function (line) {
        var amount = null;
        if (line.unit != null && line.unit !== '' && Number(line.unit) > 0) {
          amount = line.qty * Number(line.unit);
          total += amount;
        } else {
          missingPrice = true;
        }
        return '<div class="sim-line">' +
          '<div class="sim-line-info">' +
            '<div class="sim-line-name"><span class="fuel-dot ' + FUELS[line.fuel].className + '"></span>' + esc(line.name) +
              '<span class="sim-judge need">주문 필요</span></div>' +
            '<div class="sim-line-note">' + esc(line.note) + '</div>' +
          '</div>' +
          '<div>' +
            '<div class="sim-line-qty">' + fmt(line.qty) + ' L</div>' +
            '<div class="sim-line-amt">' + (amount != null ? fmt(amount) + '원' : '단가 입력 필요') + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
      html += rows +
        '<div class="sim-total"><span class="sim-total-label">예상 주문 금액 · ' + esc(arrivalText) + '</span>' +
        '<span class="sim-total-num">' + fmt(total) + '원</span></div>' +
        '<div class="sim-basis">단가: 경유 ' + (store.unitPrices.diesel != null ? fmt(store.unitPrices.diesel) : '—') +
        ' · 휘발유 ' + (store.unitPrices.gasoline != null ? fmt(store.unitPrices.gasoline) : '—') +
        ' · 고급 ' + (store.unitPrices.premium != null ? fmt(store.unitPrices.premium) : '미입력') +
        ' · 등유 ' + (store.unitPrices.kerosene != null ? fmt(store.unitPrices.kerosene) : '—') + '원/L' +
        (missingPrice ? ' · 고급 단가를 입력하면 총액에 더해져요.' : '') + '</div>';
    }
    $('simResult').innerHTML = html;
  }

  function simSummaryText(store) {
    var sim = currentSim(store);
    var result = computeOrder(store, sim);
    var dateObj = parseYMD(simDateValue());
    var header = '[' + store.name + ' 주문안] ' + (dateObj ? fmtDateKR(dateObj) : '') + ' 기준';
    if (!result.lines.length) return header + ' — 주문할 유종 없음';
    var total = 0;
    var lines = result.lines.map(function (line) {
      var amount = null;
      if (line.unit != null && line.unit !== '' && Number(line.unit) > 0) {
        amount = line.qty * Number(line.unit);
        total += amount;
      }
      return '- ' + line.name + ' ' + fmt(line.qty) + 'L' + (amount != null ? ' (' + fmt(amount) + '원)' : '');
    });
    return header + '\n' + lines.join('\n') + '\n예상 주문 금액: ' + fmt(total) + '원\n※ 사장님 승인 후 e-Biz에 주문해요.';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }

  function updateDeposit() {
    var store = activeStore();
    var lim = numFrom('depCreditLimit');
    var ar = numFrom('depAr');
    var wait = numFrom('depWait');
    var excess = Math.max(0, wait - lim);
    var dep = ar + excess;
    $('depOut').innerHTML = fmt(dep) + '<span class="unit">원</span>';
    $('depFormula').textContent = '채권잔액 ' + fmt(ar) + '원 + 초과분 max(0, 출하대기 ' + fmt(wait) + ' − 여신한도 ' + fmt(lim) + ') = ' + fmt(excess) + '원';
    store.deposit = { creditLimit: lim, arBalance: ar, waitAmount: wait };
    saveState();
  }

  function renderRecentOrders(store) {
    var el = $('recentOrders');
    if (!store.recentOrders || !store.recentOrders.length) {
      el.innerHTML = '<p class="footnote" style="margin-top:0;">아직 주문·입고 내역이 없어요. e-Biz를 연결하면 자동으로 대조해요.</p>';
      return;
    }
    el.innerHTML = store.recentOrders.map(function (o) {
      return '<div class="row-item">' +
        '<div><div class="row-title">' + esc(o.title) + '</div><div class="row-desc">' + esc(o.desc) + '</div></div>' +
        '<span class="tag ' + esc(o.cls || 'tag-neutral') + '">' + esc(o.status) + '</span>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* TAB 3: 손익·지출                                                    */
  /* ------------------------------------------------------------------ */
  function renderProfit(store) {
    store = store || activeStore();
    var p = store.profit;
    var body = $('profitBody');
    var empty = $('profitEmpty');
    var seg = $('profitModeSeg');

    if (!p) {
      $('profitMonthLabel').textContent = '월별 손익';
      seg.hidden = true;
      body.hidden = true;
      empty.hidden = false;
      return;
    }
    seg.hidden = false;
    body.hidden = false;
    empty.hidden = true;
    $('profitMonthLabel').textContent = p.monthLabel || '월별 손익';

    var mode = store.profitMode === 'opinet' ? 'opinet' : 'pos';
    seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });

    var base = mode === 'pos' ? p.pos : p.opinet;
    var expSum = totalExpenses(store);
    var preVat = base.margin + p.incentive - p.cardFee;
    var afterVat = Math.round(preVat / 1.1);
    var net = Math.round(afterVat - expSum);

    var netEl = $('netProfitDisplay');
    netEl.innerHTML = (net < 0 ? '−' : '+') + fmt(Math.abs(net)) + '<span class="unit">원</span>';
    netEl.classList.toggle('is-negative', net < 0);
    netEl.classList.toggle('is-positive', net >= 0);
    $('profitSub').textContent = base.sub || '';

    $('statVolume').textContent = fmt(p.volume) + ' L';
    $('statRevenue').textContent = (p.revenue / 100000000).toFixed(2) + '억';
    $('statStock').textContent = fmt(p.stockDrop) + ' L';
    $('statWar').textContent = Math.round(p.warSupport / 10000).toLocaleString('ko-KR') + '만';

    // 일평균 판매 드럼 (1드럼 = 200L)
    var vol = Number(p.volume) || 0;
    var days = profitDays(p);
    var monthDrums = vol / 200;
    $('dailySalesDays').textContent = days + '일 기준';
    if (vol > 0) {
      $('statDailyDrums').textContent = fmt1(monthDrums / days) + ' 드럼';
      $('statDailySub').textContent = fmt(vol / days) + ' L · 월 ' + fmt1(monthDrums) + '드럼';
    } else {
      $('statDailyDrums').textContent = '—';
      $('statDailySub').textContent = '순판매량 데이터 없음';
    }

    $('pnlRows').innerHTML =
      row('유류 차익 합계', fmtSigned(base.margin) + '원', base.margin >= 0 ? 'pos' : 'neg') +
      row('판매장려금 (당월 발생)', fmtSigned(p.incentive) + '원', 'pos') +
      row('카드수수료 (' + esc(p.cardFeeNote || '1.5%') + ')', fmtSigned(-p.cardFee) + '원', 'neg') +
      row('차감 전 합계', fmtSigned(preVat) + '원', preVat >= 0 ? 'pos' : 'neg', 'sub') +
      row('부가세 환산 (÷ 1.1)', fmtSigned(afterVat) + '원', afterVat >= 0 ? 'pos' : 'neg', 'sub') +
      row('월 고정지출', '−' + fmt(expSum) + '원', 'neg', 'sub') +
      row('월 순이익', (net < 0 ? '−' : '+') + fmt(Math.abs(net)) + '원', net >= 0 ? 'pos' : 'neg', 'total');

    $('warNote').textContent = p.warBasis + ' · 캐시백/쿠폰 ' + fmt(p.cashback) + '원 (공식 제외, 별도 참고)';
    $('profitFootnote').textContent = p.footnote || '';

    function row(label, value, tone, extra) {
      return '<div class="pnl-row' + (extra ? ' ' + extra : '') + '">' +
        '<span class="lbl">' + label + '</span>' +
        '<span class="val ' + (tone || '') + '">' + value + '</span>' +
      '</div>';
    }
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
  /* TAB 4: 규칙·시간                                                    */
  /* ------------------------------------------------------------------ */
  function populateSettings(store) {
    var s = store.settings;
    $('setCutoff').value = s.cutoff;
    $('setArrival').value = s.arrival;
    $('setChecks').value = s.checks;
    $('setPriceAm').value = s.priceAm;
    $('setPricePm').value = s.pricePm;
  }

  function renderTimeline(store) {
    store = store || activeStore();
    var s = store.settings;
    var daily = [];
    var checks = parseTimes(s.checks);
    var checkDesc = {
      '05:00': { title: '하이레벨 야간 재고 확인', desc: '밤사이 재고와 야간 출고를 점검해요.' },
      '07:00': { title: '입고 검증', desc: '실출하량과 탱크 실측 증가분을 대조해요.' },
      '11:00': { title: '재고 확인 + e-Biz 일일 주문 판단', desc: '하한 미달 유종만 주문안을 만들어 사장님 승인을 받아요.' },
      '14:00': { title: '재고 확인 + 일일 출고 계산·보고', desc: '24시간 순출고와 7일 일평균 잔여일수를 계산해요.' }
    };
    checks.forEach(function (t) {
      var info = checkDesc[t] || { title: '하이레벨 재고 확인', desc: '탱크별 재고를 확인해요.' };
      daily.push({ time: t, title: info.title, desc: info.desc });
    });
    daily.push({ time: s.arrival, title: '주문분 입고', desc: '전날 마감 전 승인된 주문이 도착해요. 온도출하는 실출하량 기준으로 대조해요.' });
    daily.push({ time: s.priceAm, title: '오피넷 오전 유가 모니터링', desc: '우리 판매가와 인근 5곳 유가를 비교해요. 가격은 보고만 해요.' });
    daily.push({ time: '10:42', title: '주유소 메일함 확인', desc: 'S-OIL 정산·공지·거래처 메일을 확인해요.' });
    daily.push({ time: s.pricePm, title: '오피넷 오후 유가 모니터링', desc: '오후 유가 변동과 내일 인하·인상 예고를 점검해요.' });
    daily.push({ time: s.cutoff, title: 'e-Biz 주문 마감', desc: '승인된 주문안이 있으면 이 시각 전에 제출해요. 승인이 없으면 주문하지 않아요.' });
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
      { time: '월 10:00', title: '주간 수급보고 (oilreport)', desc: '전주 월~일 실적 · 일요일 마감 실측 기준 · 제출 후 보고실적 재검토까지 확인해요.' },
      { time: '매월 7일', title: '월별 손익 정산', desc: '전월 POS 실측 기준 · 고정지출을 반영해 순이익을 계산하고 보고해요.' },
      { time: '14·25·29·30일', title: '급여일', desc: '직원 급여 지급일 · 주말이면 직전 평일에 지급해요.' },
      { time: '25일 전후', title: '최고가격제 차수 전환 확인', desc: '13차(12/12~25) → 14차(12/25 전후) 전환 기준으로 주문 물량을 조절해요.' }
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
    saveState();
    renderStore();
    closeModal('storeSheet');
    toast(target.name + ' 업장으로 전환했어요');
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
      unitPrices: { diesel: null, gasoline: null, premium: null, kerosene: null },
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
    document.title = '김소장 · ' + store.name;
    renderStoreBanner(store);
    syncSimInputs(store);
    populateRules(store);
    populateUnitPrices(store);
    populateDeposit(store);
    populateSettings(store);
    applyTheme();
    renderTanks(store);
    renderFuelSummary(store);
    renderPrices(store);
    renderConnections(store);
    renderRecentOrders(store);
    renderProfit(store);
    renderExpenses(store);
    renderSimResult(store);
    updateDeposit();
    renderTimeline(store);
    renderStoreList();
    $('appVersion').textContent = APP_VERSION;
  }

  /* ------------------------------------------------------------------ */
  /* 이벤트 바인딩                                                        */
  /* ------------------------------------------------------------------ */
  // 업장 배너 / 시트
  $('storeBanner').addEventListener('click', function () {
    renderStoreList();
    openModal('storeSheet');
  });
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

  // 탱크 재고 입력 모달
  $('openTankEditBtn').addEventListener('click', function () {
    var store = activeStore();
    $('tankModalTitle').textContent = store.name + ' · 탱크 재고 입력';
    $('tankModalDesc').textContent = '탱크별 현재고(L)를 입력하세요. 변경값은 이 기기에만 저장돼요.';
    $('tankEditList').innerHTML = store.tanks.map(function (t, i) {
      return '<div class="tank-edit-row" data-idx="' + i + '">' +
        '<div class="tank-edit-info"><div class="tank-edit-name">' + esc(t.id) + ' · ' + esc(t.label) + '</div>' +
        '<div class="tank-edit-sub">용량 ' + fmt(t.cap) + ' L</div></div>' +
        '<input class="inp" type="number" inputmode="numeric" min="0" max="' + Number(t.cap) + '" step="10" value="' + (Number(t.vol) || 0) + '" aria-label="' + esc(t.id + ' ' + t.label + ' 재고') + '">' +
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
    saveState();
    closeModal('tankModal');
    renderTanks(store);
    renderFuelSummary(store);
    syncSimInputs(store);
    renderSimResult(store);
    renderStoreBanner(store);
    toast('탱크 재고를 저장했어요');
  });

  // 금액 입력칸 천 단위 콤마 포맷 바인딩 (공급단가·입금액 계산기·고정지출)
  ['priceDiesel', 'priceGasoline', 'pricePremium', 'priceKerosene',
    'depCreditLimit', 'depAr', 'depWait'
  ].forEach(function (id) { bindCommaInput($(id)); });

  // 주문 시뮬레이터
  var dateInput = $('simDate');
  dateInput.value = toYMD(new Date());
  dateInput.addEventListener('change', function () { renderSimResult(); });

  ['simDiesel', 'simGasoline', 'simPremium', 'simKerosene'].forEach(function (id) {
    $(id).addEventListener('input', function () { renderSimResult(); });
  });
  $('simResetBtn').addEventListener('click', function () {
    var store = activeStore();
    syncSimInputs(store);
    renderSimResult(store);
    toast('실측값으로 되돌렸어요');
  });
  $('simCopyBtn').addEventListener('click', function () {
    var store = activeStore();
    copyText(simSummaryText(store)).then(function () {
      toast('주문안 요약을 복사했어요');
    }).catch(function () {
      toast('복사에 실패했어요. 직접 선택해 복사해 주세요');
    });
  });

  // 자동주문 규칙
  function bindRule(id, key, isNumber, isSelect) {
    var el = $(id);
    var evt = isSelect ? 'change' : 'input';
    el.addEventListener(evt, function () {
      var store = activeStore();
      store.rules[key] = isNumber ? Math.max(0, Number(el.value) || 0) : el.value;
      saveState();
      renderTanks(store);
      renderSimResult(store);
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
  $('ruleWeekendPre').addEventListener('change', function () {
    var store = activeStore();
    store.rules.weekendPre = $('ruleWeekendPre').checked;
    saveState();
    renderSimResult(store);
  });

  // 예상 단가
  [['priceDiesel', 'diesel'], ['priceGasoline', 'gasoline'], ['pricePremium', 'premium'], ['priceKerosene', 'kerosene']].forEach(function (pair) {
    $(pair[0]).addEventListener('input', function () {
      var store = activeStore();
      var raw = $(pair[0]).value.trim();
      store.unitPrices[pair[1]] = raw === '' ? null : Math.max(0, parseNumber(raw));
      saveState();
      renderSimResult(store);
    });
  });

  // 입금액 계산기
  ['depCreditLimit', 'depAr', 'depWait'].forEach(function (id) {
    $(id).addEventListener('input', updateDeposit);
  });

  // 손익 모드 전환
  $('profitModeSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-mode]');
    if (!b) return;
    var store = activeStore();
    if (!store.profit) return;
    store.profitMode = b.dataset.mode;
    saveState();
    renderProfit(store);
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

  // 업장 시간 설정
  function bindSetting(id, key) {
    $(id).addEventListener('change', function () {
      var store = activeStore();
      var value = $(id).value;
      if (key === 'checks') {
        value = parseTimes(value).join(', ');
        $(id).value = value;
      } else {
        var n = normTime(value);
        if (!n) { $(id).value = store.settings[key]; toast('시간 형식을 확인해 주세요'); return; }
        value = n;
      }
      store.settings[key] = value;
      saveState();
      renderTimeline(store);
      renderSimResult(store);
      toast('업장 시간을 저장했어요');
    });
  }
  bindSetting('setCutoff', 'cutoff');
  bindSetting('setArrival', 'arrival');
  bindSetting('setChecks', 'checks');
  bindSetting('setPriceAm', 'priceAm');
  bindSetting('setPricePm', 'pricePm');

  // 테마
  $('themeSelect').addEventListener('change', function () {
    state.theme = $('themeSelect').value;
    saveState();
    applyTheme();
  });

  // 데이터 초기화
  $('resetDataBtn').addEventListener('click', function () {
    if (!window.confirm('이 기기에 저장된 테스트 데이터(업장 추가·수정값·지출·사전예약)를 모두 초기화할까요?')) return;
    state = freshState();
    saveState();
    renderStore();
    toast('테스트 데이터를 초기화했어요');
  });

  /* ------------------------------------------------------------------ */
  /* 시작                                                                */
  /* ------------------------------------------------------------------ */
  applyTheme();
  updateNet();
  renderStore();

  // 마지막으로 보던 탭 복원
  try {
    var savedTab = sessionStorage.getItem('kimsojang.tab');
    if (savedTab && document.getElementById('tab-' + savedTab)) activateTab(savedTab);
  } catch (err) { /* ignore */ }

  // 서비스 워커 등록 (상대 경로 → GitHub Pages 서브패스에서도 동작)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function (err) {
        if (window.console && console.warn) console.warn('Service worker registration failed:', err);
      });
    });
  }
})();
