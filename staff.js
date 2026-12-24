/* ==========================================================================
   김소장 보관증 — 직원 전용 (staff.html)
   - 본인 이름 + 개인 4자리 PIN (처음 1회 본인 설정 → 7일 세션 자동 로그인)
   - 딱 2가지 기능: ① 보관증 발급(금액 → 영수증 사진(필수) → 발급 → 1회용 번호/QR)
                    ② 사용완료 처리(6자리 번호 조회 → 1터치 사용완료 → 영구 잠금)
   - v0.1.27: 유종 선택·표시 UI 제거 — Worker 스키마 호환용으로 발급 시 fuel:'diesel'만 조용히 전송
   - v0.1.28: 장수(매수 1~50)·손님 휴대폰 번호(선택) 추가 — 1~9장은 개별 초록 쿠폰 이미지, 10장 이상은 묶음 지갑 링크(wallet.html?batch=)
   - v0.1.30: 2~9장 그리드↔좌우 토글 제거(항상 2열 그리드) · 카드 승인번호 입력 제거 · 결제 영수증 사진 필수
   - v0.1.31: 영수증 사진 중복(409 duplicate_receipt) 안내 · 앨범 선택 제거(카메라 직찍 1버튼) · 발급 완료 화면 닫기/탭 재선택으로 새 발급 복귀
   - 공개 저장소에는 PIN·시크릿 등 민감정보가 없다. 모든 동적 값은 이스케이프해 렌더링.
   ========================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://kimsojang-api.hesse1025.workers.dev';
  var SESSION_KEY = 'kimsojang.staff.session';
  var DEFAULT_STAFF = ['주민호', '안소현', '박재선', '김동기', '천봉진', '박진석'];
  // v0.1.21: 관리자 마감 권한 — 주민호·안소현 두 명만 (일반 직원 4명은 서버 403 + 버튼 미표시)
  var MANAGER_NAMES = ['주민호', '안소현'];
  // v0.1.27: 화면에서 유종 선택은 없앴지만 Worker API(kimsojang-api)는 fuel 필드를 검증하므로 기본값만 보낸다.
  var ISSUE_FUEL = 'diesel';
  var MIN_AMOUNT = 1000;
  var MAX_AMOUNT = 2000000;
  var MIN_COUNT = 1;
  var MAX_COUNT = 50;
  var PHOTO_MAX_WIDTH = 900;
  var PHOTO_JPEG_QUALITY = 0.72;

  var state = {
    token: null,
    name: null,
    exp: 0,
    staffList: DEFAULT_STAFF.map(function (n) { return { name: n, pinSet: false }; }),
    selectedName: null,
    loginMode: null, // 'login' | 'setup'
    mode: 'issue',   // 'issue' | 'use'
    amountPreset: 50000,
    amountCustom: false,
    qtyPreset: 1,
    qtyCustom: false,
    customerPhone: '',
    issuedList: [],     // v0.1.28: 한 번에 발급된 보관증 전체
    issuedBatchId: null,
    smsStatus: null,
    walletUrl: '',
    photoDataUrl: null,
    photoBytes: 0,
    issued: null,     // 발급된 voucher
    useVoucher: null, // 조회된 voucher
    useReceiptUrl: null,
    cancelTarget: null, // 취소 요청 대상 voucher
    busy: false,
    pendingCode: null,
    // v0.1.21: 관리자 마감 (주민호·안소현 전용)
    isManager: false,
    closingPreview: null,
    closingHistory: [],
    closingLoading: false,
    closingError: null,
    closingSubmitting: false
  };

  /* ------------------------------------------------------------------ */
  /* 유틸                                                                */
  /* ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(n) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString('ko-KR');
  }
  function digitsOnly(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  function fmtCodeSpaced(code) {
    var d = digitsOnly(code).slice(0, 6);
    return d.length > 3 ? d.slice(0, 3) + ' - ' + d.slice(3) : d;
  }
  function fmtDateTime(iso) {
    var d = new Date(iso || '');
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function fmtTime(iso) {
    var d = new Date(iso || '');
    if (isNaN(d.getTime())) return '';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function ticketStatus(v) {
    return v && v.status === 'used' ? 'used' : v && v.status === 'cancelled' ? 'cancelled' : 'active';
  }
  function ticketStatusLabel(v) {
    var s = ticketStatus(v);
    return s === 'active' ? '사용 가능' : s === 'used' ? '사용 완료' : '취소됨';
  }
  // v0.1.30: 승인번호는 선택으로 바뀜 — 옛 보관증에 값이 있을 때만 표시하고 없으면 빈 문자열
  function approvalLabel(v) {
    var a = v && v.approvalLast4 != null ? digitsOnly(v.approvalLast4) : '';
    return a.length === 4 ? '승인 ****' + a : '';
  }

  var toastTimer = null;
  function toast(msg, ms) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2200);
  }

  /* ------------------------------------------------------------------ */
  /* API                                                                 */
  /* ------------------------------------------------------------------ */
  function api(path, opts) {
    var o = opts || {};
    var headers = {};
    if (o.body != null) headers['Content-Type'] = 'application/json';
    if (o.auth !== false && state.token) headers['Authorization'] = 'Bearer ' + state.token;
    return fetch(API_BASE + path, {
      method: o.method || 'GET',
      headers: headers,
      body: o.body != null ? JSON.stringify(o.body) : undefined,
      cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var e = new Error('HTTP ' + res.status);
          e.status = res.status;
          e.data = data || {};
          throw e;
        }
        return data;
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 세션 (7일 localStorage 자동 로그인)                               */
  /* ------------------------------------------------------------------ */
  function loadSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (s && s.token && s.name && s.exp && Number(s.exp) > Date.now()) return s;
      localStorage.removeItem(SESSION_KEY);
    } catch (err) { /* ignore */ }
    return null;
  }
  function saveSession(token, name, expiresAt) {
    var exp = expiresAt ? Date.parse(expiresAt) : (Date.now() + 7 * 24 * 3600 * 1000);
    state.token = token;
    state.name = name;
    state.exp = exp;
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ token: token, name: name, exp: exp })); } catch (err) { /* ignore */ }
  }
  function clearSession(message) {
    state.token = null;
    state.name = null;
    state.exp = 0;
    state.issued = null;
    state.useVoucher = null;
    state.selectedName = null;
    state.loginMode = null;
    state.isManager = false;
    state.closingPreview = null;
    state.closingHistory = [];
    state.closingLoading = false;
    state.closingError = null;
    state.closingSubmitting = false;
    if (state.mode === 'closing') state.mode = 'issue';
    var modal = $('closingModal');
    if (modal) modal.hidden = true;
    var cpanel = $('closingPanel');
    if (cpanel) cpanel.hidden = true;
    var cbtn = $('closingModeBtn');
    if (cbtn) cbtn.hidden = true;
    var seg = $('modeSeg');
    if (seg) seg.classList.remove('has-closing');
    try { localStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
    showLogin(message || '');
  }

  function onAuthFailure(err) {
    if (err && err.status === 401) {
      clearSession('로그인이 만료됐어요. 다시 PIN을 설정하거나 입력해 주세요.');
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* 로그인 / 최초 PIN 설정                                              */
  /* ------------------------------------------------------------------ */
  function renderNameGrid() {
    var grid = $('nameGrid');
    if (!grid) return;
    grid.innerHTML = state.staffList.map(function (s) {
      var active = state.selectedName === s.name;
      var badge = s.pinSet ? 'PIN 로그인' : '처음 설정';
      return '<button type="button" class="name-btn' + (active ? ' is-active' : '') + '" data-name="' + esc(s.name) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        esc(s.name) + '<span class="name-state">' + badge + '</span>' +
      '</button>';
    }).join('');
  }

  function fetchStaffList() {
    return api('/api/voucher/staff', { auth: false }).then(function (data) {
      if (data && Array.isArray(data.staff) && data.staff.length) {
        state.staffList = data.staff.map(function (s) {
          return { name: String(s.name || ''), pinSet: !!s.pinSet };
        }).filter(function (s) { return s.name; });
        renderNameGrid();
      }
      return state.staffList;
    }).catch(function () { return state.staffList; });
  }

  function setLoginMessage(id, text) {
    var el = $(id);
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = text;
    el.hidden = false;
  }

  function selectName(name) {
    state.selectedName = name;
    var entry = null;
    for (var i = 0; i < state.staffList.length; i++) {
      if (state.staffList[i].name === name) { entry = state.staffList[i]; break; }
    }
    state.loginMode = entry && entry.pinSet ? 'login' : 'setup';
    renderNameGrid();
    $('pinLoginBlock').hidden = state.loginMode !== 'login';
    $('pinSetupBlock').hidden = state.loginMode !== 'setup';
    setLoginMessage('loginMsg', '');
    setLoginMessage('setupMsg', '');
    $('loginPin').value = '';
    $('setupPin').value = '';
    $('setupPin2').value = '';
    if (state.loginMode === 'setup') {
      $('setupHint').innerHTML = '<strong>' + esc(name) + '</strong> 님, 처음 방문이시네요. 본인만 사용할 <strong>4자리 PIN</strong>을 정해 주세요.';
      try { $('setupPin').focus(); } catch (err) { /* ignore */ }
    } else {
      try { $('loginPin').focus(); } catch (err) { /* ignore */ }
    }
  }

  function submitLogin() {
    var name = state.selectedName;
    if (!name) { toast('본인 이름을 먼저 골라 주세요'); return; }
    var pin = digitsOnly($('loginPin').value);
    if (pin.length !== 4) { setLoginMessage('loginMsg', 'PIN 4자리를 입력해 주세요.'); return; }
    if (state.busy) return;
    state.busy = true;
    $('loginBtn').disabled = true;
    api('/api/voucher/staff/login', { method: 'POST', auth: false, body: { name: name, pin: pin } })
      .then(function (data) {
        state.busy = false;
        $('loginBtn').disabled = false;
        state.isManager = typeof data.isManager === 'boolean' ? data.isManager : isManagerName(data.name || name);
        saveSession(data.token, data.name || name, data.expiresAt);
        enterApp();
      })
      .catch(function (err) {
        state.busy = false;
        $('loginBtn').disabled = false;
        $('loginPin').value = '';
        var d = (err && err.data) || {};
        if (err && err.status === 429) {
          var sec = Number(d.retryAfter) || 60;
          setLoginMessage('loginMsg', 'PIN을 여러 번 틀려 잠겼어요. ' + Math.ceil(sec / 60) + '분 뒤에 다시 시도해 주세요.');
        } else if (d.error === 'pin_not_set') {
          fetchStaffList().then(function () { selectName(name); });
          setLoginMessage('setupMsg', '아직 PIN을 설정하지 않았어요. 새 PIN을 정해 주세요.');
        } else {
          setLoginMessage('loginMsg', 'PIN이 맞지 않아요. 5회 연속 틀리면 15분 동안 잠겨요.');
        }
      });
  }

  function submitSetup() {
    var name = state.selectedName;
    if (!name) { toast('본인 이름을 먼저 골라 주세요'); return; }
    var pin = digitsOnly($('setupPin').value);
    var pin2 = digitsOnly($('setupPin2').value);
    if (pin.length !== 4) { setLoginMessage('setupMsg', '숫자 4자리 PIN을 입력해 주세요.'); return; }
    if (/^(\d)\1{3}$/.test(pin)) { setLoginMessage('setupMsg', '같은 숫자 4개는 쓸 수 없어요. 다른 PIN을 정해 주세요.'); return; }
    if (pin !== pin2) { setLoginMessage('setupMsg', '두 번 입력한 PIN이 서로 달라요.'); return; }
    if (state.busy) return;
    state.busy = true;
    $('setupBtn').disabled = true;
    api('/api/voucher/staff/set-pin', { method: 'POST', auth: false, body: { name: name, pin: pin, confirm: pin2 } })
      .then(function (data) {
        state.busy = false;
        $('setupBtn').disabled = false;
        state.isManager = typeof data.isManager === 'boolean' ? data.isManager : isManagerName(data.name || name);
        saveSession(data.token, data.name || name, data.expiresAt);
        toast('PIN을 설정했어요. 다음부터는 PIN으로 로그인해요');
        enterApp();
      })
      .catch(function (err) {
        state.busy = false;
        $('setupBtn').disabled = false;
        var d = (err && err.data) || {};
        if (err && err.status === 409 || d.error === 'already_set') {
          fetchStaffList().then(function () {
            state.loginMode = 'login';
            renderNameGrid();
            $('pinLoginBlock').hidden = false;
            $('pinSetupBlock').hidden = true;
            setLoginMessage('loginMsg', '이미 PIN이 설정돼 있어요. 본인 PIN을 입력해 주세요.');
          });
        } else {
          setLoginMessage('setupMsg', 'PIN을 설정하지 못했어요. 잠시 후 다시 시도해 주세요.');
        }
      });
  }

  function logout() {
    var token = state.token;
    if (token) {
      api('/api/voucher/logout', { method: 'POST', body: {} }).catch(function () { /* ignore */ });
    }
    clearSession('');
    toast('로그아웃했어요');
  }

  /* ------------------------------------------------------------------ */
  /* 화면 전환                                                           */
  /* ------------------------------------------------------------------ */
  function showLogin(message) {
    $('appView').hidden = true;
    $('loginView').hidden = false;
    renderNameGrid();
    $('pinLoginBlock').hidden = true;
    $('pinSetupBlock').hidden = true;
    setLoginMessage('loginNotice', message || '');
    setLoginMessage('loginMsg', '');
    fetchStaffList();
  }

  function enterApp() {
    $('loginView').hidden = true;
    $('appView').hidden = false;
    $('whoName').textContent = state.name || '';
    applyManagerUI();
    resetIssueForm();
    setMode('issue');
    loadMyHistory();
    if (state.pendingCode) {
      var code = state.pendingCode;
      state.pendingCode = null;
      setMode('use');
      $('useCodeInput').value = fmtCodeSpaced(code);
      lookupCode();
    }
  }

  function isManagerName(name) {
    return MANAGER_NAMES.indexOf(name) >= 0;
  }

  // 관리자 마감 탭 버튼은 주민호·안소현에게만 표시한다. 일반 직원 4명은 숨김 상태 그대로 둔다.
  function applyManagerUI() {
    var mgr = !!state.isManager;
    var btn = $('closingModeBtn');
    if (btn) btn.hidden = !mgr;
    var seg = $('modeSeg');
    if (seg) seg.classList.toggle('has-closing', mgr);
    if (!mgr) {
      var cpanel = $('closingPanel');
      if (cpanel) cpanel.hidden = true;
      if (state.mode === 'closing') state.mode = 'issue';
    }
  }

  function setMode(mode) {
    if (mode === 'closing' && !state.isManager) mode = 'issue';
    state.mode = mode === 'use' ? 'use' : mode === 'closing' ? 'closing' : 'issue';
    document.querySelectorAll('#modeSeg button').forEach(function (b) {
      var on = b.dataset.mode === state.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('issuePanel').hidden = state.mode !== 'issue' || !!state.issued;
    $('issuedPanel').hidden = state.mode !== 'issue' || !state.issued;
    $('usePanel').hidden = state.mode !== 'use';
    $('closingPanel').hidden = state.mode !== 'closing';
    if (state.mode === 'closing') loadClosing();
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------ */
  /* 1) 보관증 발급                                                      */
  /* ------------------------------------------------------------------ */
  function currentAmount() {
    if (state.amountCustom) return Number(digitsOnly($('customAmount').value)) || 0;
    return state.amountPreset;
  }

  function currentQty() {
    if (state.qtyCustom) return Number(digitsOnly($('customQty').value)) || 0;
    return state.qtyPreset;
  }
  function qtyValid() {
    var q = currentQty();
    return isFinite(q) && Math.floor(q) === q && q >= MIN_COUNT && q <= MAX_COUNT;
  }
  function formatPhoneInput(raw) {
    var d = digitsOnly(raw).slice(0, 11);
    if (d.length > 7) return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
    if (d.length > 3) return d.slice(0, 3) + '-' + d.slice(3);
    return d;
  }

  function renderAmountState() {
    document.querySelectorAll('#amountGrid button').forEach(function (b) {
      var on = state.amountCustom ? b.dataset.amount === 'custom' : Number(b.dataset.amount) === state.amountPreset;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('customAmountWrap').hidden = !state.amountCustom;
    var amount = currentAmount();
    var el = $('selectedAmount');
    var valid = amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;
    if (amount <= 0) {
      el.textContent = state.amountCustom ? '금액을 입력해 주세요' : '금액을 선택해 주세요';
      el.classList.add('is-invalid');
    } else if (!valid) {
      el.textContent = fmt(amount) + '원 · ' + fmt(MIN_AMOUNT) + '~' + fmt(MAX_AMOUNT) + '원만 발급할 수 있어요';
      el.classList.add('is-invalid');
    } else {
      el.textContent = fmt(amount) + '원';
      el.classList.remove('is-invalid');
    }
    renderQtyState();
  }

  function renderQtyState() {
    document.querySelectorAll('#qtyGrid button').forEach(function (b) {
      var on = state.qtyCustom ? b.dataset.qty === 'custom' : Number(b.dataset.qty) === state.qtyPreset;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var wrap = $('customQtyWrap');
    if (wrap) wrap.hidden = !state.qtyCustom;
    var amount = currentAmount();
    var q = currentQty();
    var okQ = qtyValid();
    var okA = amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;
    var eq = $('qtyTotalEq'), sum = $('qtyTotalSum'), box = $('qtyTotal');
    if (eq && sum && box) {
      if (!okQ) {
        eq.textContent = (okA ? fmt(amount) + '원' : '금액 확인') + ' × ?장';
        sum.textContent = '장수는 1~50장';
        box.classList.add('is-invalid');
      } else {
        eq.textContent = fmt(amount) + '원 × ' + q + '장';
        sum.textContent = '총 ' + fmt(amount * q) + '원';
        box.classList.toggle('is-invalid', !okA);
      }
    }
    updateIssueButton();
  }

  function renderPhoneState() {
    var el = $('customerPhone');
    if (!el) return;
    var formatted = formatPhoneInput(el.value);
    if (el.value !== formatted) el.value = formatted;
    var d = digitsOnly(el.value);
    state.customerPhone = d;
    var hint = $('customerPhoneHint');
    el.classList.remove('is-ok', 'is-bad');
    if (hint) hint.classList.remove('is-ok', 'is-bad');
    if (!d.length) {
      if (hint) hint.textContent = '비워 두면 링크·이미지로 직접 전달해요. 번호를 넣으면 알림톡 발송을 시도해요.';
    } else if (!/^010\d{8}$/.test(d)) {
      el.classList.add('is-bad');
      if (hint) { hint.textContent = '010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요 (' + d.length + '/11)'; hint.classList.add('is-bad'); }
    } else {
      el.classList.add('is-ok');
      if (hint) { hint.textContent = '알림톡 발송 대상 · ' + formatted; hint.classList.add('is-ok'); }
    }
  }

  function canIssue() {
    var amount = currentAmount();
    return !state.busy && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT && qtyValid() && !!state.photoDataUrl;
  }
  function updateIssueButton() {
    var btn = $('issueBtn');
    if (btn) btn.disabled = !canIssue();
  }

  function resetIssueForm() {
    state.issued = null;
    clearTicketPng();
    state.photoDataUrl = null;
    state.photoBytes = 0;
    state.amountPreset = 50000;
    state.amountCustom = false;
    state.qtyPreset = 1;
    state.qtyCustom = false;
    state.customerPhone = '';
    state.issuedList = [];
    state.issuedBatchId = null;
    state.smsStatus = null;
    state.walletUrl = '';
    $('customAmount').value = '';
    if ($('customQty')) $('customQty').value = '';
    if ($('customerPhone')) $('customerPhone').value = '';
    $('memoInput').value = '';
    $('memoDetails').open = false;
    $('photoPreview').hidden = true;
    if ($('photoPickRow')) $('photoPickRow').hidden = false;
    $('photoImg').removeAttribute('src');
    $('photoStatus').textContent = '';
    $('photoInput').value = '';
    if ($('photoReqHint')) $('photoReqHint').hidden = false;
    hideDuplicateReceiptWarn();
    renderAmountState();
    renderPhoneState();
  }

  function hideDuplicateReceiptWarn() {
    var el = $('photoDupWarn');
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
  }

  function clearPhoto(keepDupWarn) {
    state.photoDataUrl = null;
    state.photoBytes = 0;
    $('photoPreview').hidden = true;
    if ($('photoPickRow')) $('photoPickRow').hidden = false;
    $('photoImg').removeAttribute('src');
    $('photoStatus').textContent = '';
    $('photoInput').value = '';
    if ($('photoReqHint')) $('photoReqHint').hidden = false;
    if (keepDupWarn !== true) hideDuplicateReceiptWarn();
    updateIssueButton();
  }

  // v0.1.31: 서버 409 duplicate_receipt — 이미 다른 보관증에 쓰인 영수증 사진 안내 + 바로 다시 찍게 비운다.
  function showDuplicateReceiptWarn(d) {
    var ex = (d && d.existingVoucher) || {};
    var when = '';
    if (ex.issuedAt) {
      try {
        var dt = new Date(ex.issuedAt);
        when = (dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
      } catch (err) { when = ''; }
    }
    var code = ex.code ? fmtCodeSpaced(digitsOnly(ex.code)) : '';
    var msg = '이미 사용된 영수증 사진이에요! 방금 찍은 새 영수증으로 다시 올려 주세요.';
    if (code) msg += ' (기존 보관증 ' + code + (when ? ' · ' + when + ' 발행' : '') + ')';
    var el = $('photoDupWarn');
    if (el) { el.textContent = msg; el.hidden = false; }
    toast(msg, 3800);
    clearPhoto(true);
    try { $('photoArea').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { /* ignore */ }
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var w0 = img.naturalWidth || img.width;
          var h0 = img.naturalHeight || img.height;
          if (!w0 || !h0) { URL.revokeObjectURL(url); reject(new Error('empty_image')); return; }
          var scale = Math.min(1, PHOTO_MAX_WIDTH / w0);
          var w = Math.max(1, Math.round(w0 * scale));
          var h = Math.max(1, Math.round(h0 * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var dataUrl = canvas.toDataURL('image/jpeg', PHOTO_JPEG_QUALITY);
          URL.revokeObjectURL(url);
          if (!/^data:image\/jpeg;base64,/.test(dataUrl)) { reject(new Error('encode_failed')); return; }
          resolve({ dataUrl: dataUrl, width: w, height: h, bytes: Math.round((dataUrl.length - 23) * 0.75) });
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image_load_failed')); };
      img.src = url;
    });
  }

  function onPhotoPicked(e) {
    var input = (e && e.target && e.target.files) ? e.target : $('photoInput');
    var file = input.files && input.files[0];
    if (!file) return;
    input.value = '';
    $('photoStatus').textContent = '사진을 줄이는 중…';
    compressImage(file).then(function (out) {
      state.photoDataUrl = out.dataUrl;
      state.photoBytes = out.bytes;
      hideDuplicateReceiptWarn();
      $('photoImg').src = out.dataUrl;
      $('photoPreview').hidden = false;
      if ($('photoPickRow')) $('photoPickRow').hidden = true;
      if ($('photoReqHint')) $('photoReqHint').hidden = true;
      $('photoStatus').textContent = '영수증 사진 준비 완료 · ' + out.width + '×' + out.height + ' · 약 ' + Math.max(1, Math.round(out.bytes / 1024)) + 'KB';
      updateIssueButton();
    }).catch(function () {
      state.photoDataUrl = null;
      state.photoBytes = 0;
      if ($('photoReqHint')) $('photoReqHint').hidden = false;
      $('photoStatus').textContent = '사진을 읽지 못했어요. 다시 찍어 주세요.';
      updateIssueButton();
    });
  }

  function submitIssue() {
    var phoneDigits = digitsOnly(state.customerPhone || '');
    if (!canIssue()) {
      if (!state.photoDataUrl) {
        toast('결제 영수증 사진을 찍어 주세요 (필수)');
        try { $('photoArea').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { /* ignore */ }
      } else if (!qtyValid()) {
        toast('장수는 1~50장까지 가능해요');
        try { $('customQty').focus(); } catch (err) { /* ignore */ }
      } else {
        toast('금액을 확인해 주세요');
      }
      return;
    }
    if (phoneDigits && !/^010\d{8}$/.test(phoneDigits)) {
      toast('손님 휴대폰 번호를 확인해 주세요 (010-0000-0000)');
      try { $('customerPhone').focus(); } catch (err) { /* ignore */ }
      return;
    }
    var payload = {
      amount: currentAmount(),
      fuel: ISSUE_FUEL,
      memo: ($('memoInput').value || '').trim().slice(0, 80),
      photo: state.photoDataUrl || '',
      count: currentQty(),
      customerPhone: phoneDigits || ''
    };
    state.busy = true;
    updateIssueButton();
    $('issueBtn').textContent = '발급 중…';
    api('/api/voucher/issue', { method: 'POST', body: payload })
      .then(function (data) {
        state.busy = false;
        $('issueBtn').textContent = '보관증 발급';
        var vouchers = (data && Array.isArray(data.vouchers) && data.vouchers.length) ? data.vouchers : ((data && data.voucher) ? [data.voucher] : []);
        if (!vouchers.length) throw new Error('empty');
        state.issuedList = vouchers;
        state.issued = vouchers[0];
        state.issuedBatchId = (data && data.batchId) || null;
        state.smsStatus = (data && data.smsStatus) || null;
        state.walletUrl = state.issuedBatchId ? walletLink(state.issuedBatchId) : '';
        renderIssued();
        setMode('issue');
        loadMyHistory();
        toast(vouchers.length > 1 ? ('보관증 ' + vouchers.length + '장을 발급했어요') : '보관증을 발급했어요');
      })
      .catch(function (err) {
        state.busy = false;
        $('issueBtn').textContent = '보관증 발급';
        updateIssueButton();
        if (onAuthFailure(err)) return;
        var d = (err && err.data) || {};
        if (d.error === 'duplicate_receipt') { showDuplicateReceiptWarn(d); return; }
        if (d.error === 'receipt_required' || d.error === 'invalid_photo') toast('결제 영수증 사진을 찍어 주세요 (필수)');
        else if (d.error === 'invalid_count') toast('장수는 1~50장까지 가능해요');
        else if (d.error === 'invalid_customer_phone') toast('손님 휴대폰 번호를 확인해 주세요 (010-0000-0000)');
        else if (d.error === 'photo_too_large') toast('사진 용량이 너무 커요. 다시 찍어 주세요');
        else if (d.error === 'invalid_approval_last4') toast('카드 승인번호 뒷 4자리 숫자를 확인해 주세요');
        else if (err && err.status === 429) toast('잠시 후 다시 시도해 주세요');
        else toast('발급하지 못했어요. 잠시 후 다시 시도해 주세요');
      });
  }

  /* ------------------------------------------------------------------ */
  /* 쿠폰 티켓 (손님 전달용 디지털 보관증)                                */
  /* ------------------------------------------------------------------ */
  function pageBase() {
    try { return new URL('./', location.href).href; } catch (err) { return ''; }
  }
  // QR 내부 값은 직원이 찍는 용도이므로 그대로 staff.html?code=XXXXXX 유지한다.
  function qrContent(code) {
    return pageBase() + 'staff.html?code=' + digitsOnly(code).slice(0, 6);
  }
  // v0.1.26: 손님에게 나가는 링크·문자 공유는 로그인 없는 손님 전용 coupon.html?code=XXXXXX
  function couponLink(code) {
    return pageBase() + 'coupon.html?code=' + digitsOnly(code).slice(0, 6);
  }
  // v0.1.28: 10장 이상 묶음 지갑 링크 — 로그인 없이 보관증 전체를 보고 1장씩 꺼내 쓰는 wallet.html?batch=
  function walletLink(batchId) {
    return pageBase() + 'wallet.html?batch=' + encodeURIComponent(String(batchId || ''));
  }
  function walletShareText() {
    var list = state.issuedList || [];
    var total = list.reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
    var unit = list.length ? list[0].amount : 0;
    return '[S-OIL 돌고래주유소] 디지털 유류보관증 ' + list.length + '장\n' +
      '총 ' + fmt(total) + '원 (' + fmt(unit) + '원 × ' + list.length + '장)\n' +
      (state.walletUrl || walletLink(state.issuedBatchId || '')) + '\n\n' +
      '링크를 누르면 보관증을 한 번에 보고 1장씩 꺼내 쓸 수 있어요.\n주유하실 때 직원에게 이 화면(또는 QR)을 보여 주세요. 1회용이며 사용 후 잠깁니다.';
  }

  function makeQr(text) {
    if (typeof window.qrcode !== 'function') return null;
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr;
    } catch (err) { return null; }
  }

  function qrSvg(text) {
    var qr = makeQr(text);
    if (!qr) return '<p class="quiet">QR을 불러오지 못했어요</p>';
    return qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true, alt: '1회용 보관증 QR 코드' });
  }

  function ticketHtml(v) {
    var st = ticketStatus(v);
    var code = digitsOnly(v.code).slice(0, 6);
    var rows = '';
    rows += '<div class="ticket-meta-row"><span class="tm-k">발행</span><span class="tm-v">' + esc(fmtDateTime(v.issuedAt)) + ' · ' + esc(v.issuedBy || '') + '</span></div>';
    if (st === 'used' && v.usedAt) {
      rows += '<div class="ticket-meta-row"><span class="tm-k">사용</span><span class="tm-v">' + esc(fmtDateTime(v.usedAt)) + ' · ' + esc(v.usedBy || '') + '</span></div>';
    }
    if (st === 'cancelled' && v.cancelledAt) {
      rows += '<div class="ticket-meta-row"><span class="tm-k">취소</span><span class="tm-v">' + esc(fmtDateTime(v.cancelledAt)) + ' · ' + esc(v.cancelledBy || '') + '</span></div>';
    }
    var stamp = st === 'used' ? '사용 완료' : st === 'cancelled' ? '취소됨' : '';
    return '<div class="ticket" data-status="' + st + '" data-code="' + esc(code) + '">' +
      '<div class="ticket-top">' +
        '<div class="ticket-brand"><span class="ticket-soil">S-OIL</span><span class="ticket-station">돌고래주유소</span></div>' +
        '<span class="ticket-kind">디지털 유류보관증</span>' +
      '</div>' +
      '<div class="ticket-body">' +
        '<div class="ticket-amount"><span class="ticket-amount-num">' + esc(fmt(v.amount)) + '</span><span class="ticket-amount-unit">원</span></div>' +
        '<div class="ticket-qr" role="img" aria-label="1회용 보관증 QR 코드">' + qrSvg(qrContent(code)) + '</div>' +
        '<div class="ticket-code" aria-label="1회용 번호 ' + esc(code) + '">' + esc(fmtCodeSpaced(code)) + '</div>' +
        '<div class="ticket-status-row"><span class="ticket-status status-' + st + '">' + esc(ticketStatusLabel(v)) + '</span></div>' +
      '</div>' +
      '<div class="ticket-perf" aria-hidden="true"><span class="notch notch-l"></span><span class="notch notch-r"></span></div>' +
      '<div class="ticket-foot">' + rows +
        '<div class="ticket-rule">1회용 · 사용 후 자동 잠금</div>' +
      '</div>' +
      '<div class="ticket-veil" aria-hidden="true"></div>' +
      (stamp ? '<div class="ticket-stamp" aria-hidden="true">' + stamp + '</div>' : '') +
    '</div>';
  }

  function renderIssued() {
    var v = state.issued;
    if (!v) return;
    var list = (state.issuedList && state.issuedList.length) ? state.issuedList : [v];
    var n = list.length;
    var single = $('issuedSingle'), multi = $('issuedMulti'), wallet = $('issuedWallet');
    if (single) single.hidden = n !== 1;
    if (multi) multi.hidden = !(n >= 2 && n <= 9);
    if (wallet) wallet.hidden = n < 10;

    // 손님 번호로 알림톡 발송을 시도한 결과 (v0.1.28)
    var smsEl = $('smsStatus');
    if (smsEl) {
      var st = state.smsStatus;
      smsEl.className = 'sms-status';
      smsEl.hidden = false;
      if (st === 'sent') {
        smsEl.textContent = '손님 번호로 알림톡 발송을 완료했어요';
        smsEl.classList.add('is-ok');
      } else if (st === 'pending_approval') {
        smsEl.textContent = '알림톡 준비 중(템플릿 승인·충전 후 자동 발송) — 지금은 링크·이미지로 먼저 전달해 주세요';
      } else if (st === 'failed') {
        smsEl.textContent = '알림톡 발송에 실패했어요 — 링크·이미지로 전달해 주세요';
        smsEl.classList.add('is-bad');
      } else {
        smsEl.hidden = true;
        smsEl.textContent = '';
      }
    }

    if (n === 1) {
      $('issuedTicket').innerHTML = ticketHtml(v);
      var appr1 = approvalLabel(v);
      $('issuedMeta').textContent = '직원 확인용' + (appr1 ? ' · ' + appr1 : '') + ' · ' + (v.hasReceipt ? '영수증 있음' : '영수증 없음');
      $('savePngBtn').disabled = false;
      // v0.1.25: 발급 완료 화면이 열리는 순간 쿠폰 PNG를 미리 만들어 둔다 (iPhone Safari user-activation 대비)
      prepareTicketPng(v);
    } else if (n <= 9) {
      var total = list.reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
      $('issuedMultiSummary').textContent = fmt(v.amount) + '원 × ' + n + '장 · 총 ' + fmt(total) + '원';
      var apprM = approvalLabel(v);
      $('issuedMultiMeta').textContent = '직원 확인용' + (apprM ? ' · ' + apprM : '') + ' · 장별 쿠폰 이미지를 손님에게 하나씩 보내 주세요';
      renderIssuedMultiList();
      list.forEach(function (x) { prepareTicketPng(x); });
    } else {
      var totalW = list.reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
      $('walletSummary').textContent = '보관증 ' + n + '장 · 총 ' + fmt(totalW) + '원 (' + fmt(v.amount) + '원 × ' + n + '장)';
      var wurl = state.walletUrl || (state.issuedBatchId ? walletLink(state.issuedBatchId) : '');
      state.walletUrl = wurl;
      var linkEl = $('walletLink');
      if (linkEl) { linkEl.textContent = wurl; linkEl.href = wurl || '#'; }
    }
  }

  function renderIssuedMultiList() {
    var list = state.issuedList || [];
    var host = $('issuedMultiList');
    if (!host) return;
    host.className = 'issued-grid';
    host.innerHTML = list.map(function (v, i) {
      var code = digitsOnly(v.code).slice(0, 6);
      return '<div class="cq-card" data-code="' + esc(code) + '">' +
        '<div class="cq-top"><span class="cq-soil">S-OIL</span><span class="cq-station">돌고래주유소</span><span class="cq-idx">' + (i + 1) + '/' + list.length + '</span></div>' +
        '<div class="cq-amount"><strong>' + esc(fmt(v.amount)) + '</strong><span>원</span></div>' +
        '<div class="cq-qr" role="img" aria-label="1회용 보관증 QR 코드">' + qrSvg(qrContent(code)) + '</div>' +
        '<div class="cq-code">' + esc(fmtCodeSpaced(code)) + '</div>' +
        '<div class="cq-actions">' +
          '<button class="btn btn-primary cq-share" type="button" data-cq-share="' + esc(code) + '">쿠폰 이미지 공유</button>' +
          '<button class="btn btn-secondary cq-save" type="button" data-cq-save="' + esc(code) + '">이미지 저장</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function findIssuedByCode(code) {
    var list = state.issuedList || [];
    for (var i = 0; i < list.length; i++) {
      if (digitsOnly(list[i].code).slice(0, 6) === digitsOnly(code).slice(0, 6)) return list[i];
    }
    return null;
  }

  function shareText(v) {
    var code = digitsOnly(v.code).slice(0, 6);
    return '[S-OIL 돌고래주유소] 디지털 유류보관증\n' +
      fmt(v.amount) + '원\n' +
      '1회용 번호: ' + fmtCodeSpaced(code) + '\n' +
      couponLink(code) + '\n\n' +
      '주유하실 때 직원에게 이 번호(또는 QR)를 보여 주세요. 1회용이며 사용 후 잠깁니다.';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return false; });
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return Promise.resolve(ok);
    } catch (err) { return Promise.resolve(false); }
  }

  /* ---------- PNG 이미지 저장 (Canvas로 티켓 그대로 그리기) ---------- */
  function rrPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawTicketCanvas(v) {
    var W = 360;
    var S = 2;
    var st = ticketStatus(v);
    // v0.1.27: 유종 배지가 빠진 만큼 QR 이하를 24px 위로 올리고 캔버스 높이도 줄였다.
    var H = st === 'active' ? 488 : 508;
    var canvas = document.createElement('canvas');
    canvas.width = W * S;
    canvas.height = H * S;
    var ctx = canvas.getContext('2d');
    ctx.scale(S, S);
    var FONT = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif';

    var code = digitsOnly(v.code).slice(0, 6);

    // 흰 카드 바탕 (둥근 모서리)
    ctx.save();
    rrPath(ctx, 0, 0, W, H, 22);
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // 상단 딥그린 헤더
    var grad = ctx.createLinearGradient(0, 0, W, 56);
    grad.addColorStop(0, '#008B45');
    grad.addColorStop(0.58, '#006F37');
    grad.addColorStop(1, '#00582B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 56);

    // S-OIL 노란 배지 + 돌고래주유소
    ctx.fillStyle = '#FFD200';
    rrPath(ctx, 15, 18, 47, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#063D22';
    ctx.font = '900 11px ' + FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('S-OIL', 20, 28.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 15px ' + FONT;
    ctx.fillText('돌고래주유소', 68, 28.5);

    // 우측 노란 배지: 디지털 유류보관증
    ctx.font = '800 10.5px ' + FONT;
    var kindText = '디지털 유류보관증';
    var kw = ctx.measureText(kindText).width + 14;
    ctx.fillStyle = '#FFD200';
    rrPath(ctx, W - 15 - kw, 17.5, kw, 21, 10.5);
    ctx.fill();
    ctx.fillStyle = '#063D22';
    ctx.textAlign = 'center';
    ctx.fillText(kindText, W - 15 - kw / 2, 28.5);

    // 금액 (v0.1.27: 유종 배지 없이 금액+단위를 정확히 가운데 정렬)
    ctx.fillStyle = '#08381F';
    var amtText = fmt(v.amount);
    var amtY = 98;
    ctx.font = '900 42px ' + FONT;
    var aw = ctx.measureText(amtText).width;
    ctx.font = '800 19px ' + FONT;
    var uw = ctx.measureText('원').width;
    var amtGap = 5;
    var groupX = (W - (aw + amtGap + uw)) / 2;
    ctx.textAlign = 'left';
    ctx.font = '900 42px ' + FONT;
    ctx.fillText(amtText, groupX, amtY);
    ctx.font = '800 19px ' + FONT;
    ctx.fillText('원', groupX + aw + amtGap, amtY + 8);
    ctx.textAlign = 'center';

    // QR 코드
    var qrBox = 176;
    var qx = (W - qrBox) / 2;
    var qy = 126;
    ctx.fillStyle = '#FFFFFF';
    rrPath(ctx, qx - 1, qy - 1, qrBox + 2, qrBox + 2, 12);
    ctx.fill();
    ctx.strokeStyle = '#E1EDE6';
    ctx.lineWidth = 1;
    rrPath(ctx, qx - 0.5, qy - 0.5, qrBox + 1, qrBox + 1, 12);
    ctx.stroke();
    var qr = makeQr(qrContent(code));
    if (qr) {
      var n = qr.getModuleCount();
      var pad = 10;
      var cell = (qrBox - pad * 2) / n;
      ctx.fillStyle = '#0B1B14';
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (qr.isDark(r, c)) ctx.fillRect(qx + pad + c * cell, qy + pad + r * cell, cell + 0.45, cell + 0.45);
        }
      }
    }

    // 6자리 번호
    ctx.fillStyle = '#06351F';
    ctx.font = '900 30px ' + FONT;
    ctx.fillText(fmtCodeSpaced(code), W / 2 + 2, qy + qrBox + 34);

    // 상태 배지
    var slabel = ticketStatusLabel(v);
    ctx.font = '800 12.5px ' + FONT;
    var sw = ctx.measureText(slabel).width + (st === 'active' ? 38 : 24);
    var sy = qy + qrBox + 52;
    ctx.fillStyle = st === 'active' ? '#E4F5EA' : st === 'used' ? '#E9EDEB' : '#FBE4E4';
    rrPath(ctx, W / 2 - sw / 2, sy, sw, 22, 11);
    ctx.fill();
    ctx.fillStyle = st === 'active' ? '#006F37' : st === 'used' ? '#4A5550' : '#C62828';
    if (st === 'active') {
      ctx.beginPath();
      ctx.arc(W / 2 - sw / 2 + 15, sy + 11, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#00A651';
      ctx.fill();
      ctx.fillStyle = '#006F37';
      ctx.fillText(slabel, W / 2 + 6, sy + 11.5);
    } else {
      ctx.fillText(slabel, W / 2, sy + 11.5);
    }

    // 절취선
    var perfY = sy + 44;
    ctx.strokeStyle = '#C9DCD2';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(14, perfY);
    ctx.lineTo(W - 14, perfY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 좌우 반원 홈 (투명하게 뚫기)
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(0, perfY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W, perfY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    // 하단 메타
    var fy = perfY + 26;
    ctx.font = '700 12px ' + FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#849089';
    ctx.fillText('발행', 18, fy);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1D2B25';
    ctx.fillText(fmtDateTime(v.issuedAt) + ' · ' + (v.issuedBy || ''), W - 18, fy);
    if (st === 'used' && v.usedAt) {
      fy += 20;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#849089';
      ctx.fillText('사용', 18, fy);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1D2B25';
      ctx.fillText(fmtDateTime(v.usedAt) + ' · ' + (v.usedBy || ''), W - 18, fy);
    }
    if (st === 'cancelled' && v.cancelledAt) {
      fy += 20;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#849089';
      ctx.fillText('취소', 18, fy);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#1D2B25';
      ctx.fillText(fmtDateTime(v.cancelledAt) + ' · ' + (v.cancelledBy || ''), W - 18, fy);
    }
    ctx.strokeStyle = '#EDF3EF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, fy + 18);
    ctx.lineTo(W - 18, fy + 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#849089';
    ctx.font = '600 11.5px ' + FONT;
    ctx.fillText('1회용 · 사용 후 자동 잠금', W / 2, fy + 38);

    // 사용완료/취소 반투명 처리 + 기울어진 스탬프
    if (st !== 'active') {
      ctx.fillStyle = st === 'used' ? 'rgba(96,106,101,0.26)' : 'rgba(120,60,60,0.14)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H * 0.46);
      ctx.rotate(-13 * Math.PI / 180);
      var stampText = st === 'used' ? '사용 완료' : '취소됨';
      ctx.font = '900 34px ' + FONT;
      var stw = ctx.measureText(stampText).width + 30;
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      rrPath(ctx, -stw / 2, -28, stw, 56, 12);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = st === 'used' ? 'rgba(52,64,59,0.72)' : 'rgba(198,40,40,0.86)';
      rrPath(ctx, -stw / 2, -28, stw, 56, 12);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      rrPath(ctx, -stw / 2 + 4, -24, stw - 8, 48, 9);
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stampText, 0, 2);
      ctx.restore();
    }
    ctx.restore();
    return canvas;
  }

  function downloadBlob(blob, code) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '보관증_' + code + '.png';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function isMobileDevice() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod|Android/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  /* ---------- v0.1.25: 쿠폰 PNG 미리 생성·캐시 (이미지 공유용) ----------
     iPhone Safari는 탭 순간의 user-activation(제스처) 안에서 navigator.share()를 바로 호출해야 한다.
     canvas.toBlob은 비동기라 버튼을 누른 뒤 기다리면 제스처가 만료될 수 있으므로,
     발급 완료 화면이 열릴 때 미리 PNG Blob/File을 만들어 캐시해 두고,
     공유 버튼을 누르는 순간 캐시된 File로 곧장 navigator.share({ files: [file] })를 호출한다.
     v0.1.26: title·text 없이 files만 넘긴다 — iOS 카톡/문자가 텍스트만 가져가고 이미지를 버리는 문제 방지. */
  // v0.1.28: 2~9장을 한 번에 미리 만들 수 있도록 코드별 Map으로 캐시한다.
  var pngCacheMap = {};

  function pngCacheKey(v) {
    return digitsOnly(v && v.code).slice(0, 6) + '|' + (v && v.issuedAt ? v.issuedAt : '');
  }

  function clearTicketPng() {
    pngCacheMap = {};
  }

  function makeTicketPng(v) {
    return new Promise(function (resolve) {
      var code = digitsOnly(v.code).slice(0, 6);
      function finish(blob) {
        if (!blob) { resolve(null); return; }
        var file = null;
        try { file = new File([blob], '보관증_' + code + '.png', { type: 'image/png' }); } catch (err) { file = null; }
        resolve({ blob: blob, file: file, code: code });
      }
      var canvas;
      try { canvas = drawTicketCanvas(v); } catch (err) { resolve(null); return; }
      try {
        if (typeof canvas.toBlob === 'function') { canvas.toBlob(finish, 'image/png'); return; }
      } catch (err) { /* 아래 dataURL 폴백 */ }
      try {
        var dataUrl = canvas.toDataURL('image/png');
        var bin = atob(dataUrl.split(',')[1] || '');
        var arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        finish(new Blob([arr], { type: 'image/png' }));
      } catch (err2) { resolve(null); }
    });
  }

  function prepareTicketPng(v) {
    if (!v) return Promise.resolve(null);
    var key = pngCacheKey(v);
    var hit = pngCacheMap[key];
    if (hit && hit.promise) return hit.promise;
    var entry = { blob: null, file: null, promise: null };
    pngCacheMap[key] = entry;
    entry.promise = makeTicketPng(v).then(function (out) {
      if (pngCacheMap[key] === entry) {
        entry.blob = out ? out.blob : null;
        entry.file = out ? out.file : null;
      }
      return out;
    });
    return entry.promise;
  }

  function cachedTicketPng(v) {
    if (!v) return null;
    var hit = pngCacheMap[pngCacheKey(v)];
    if (hit && hit.blob) {
      return { blob: hit.blob, file: hit.file, code: digitsOnly(v.code).slice(0, 6) };
    }
    return null;
  }

  function canShareFiles(file) {
    try {
      return !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
    } catch (err) { return false; }
  }

  function shareTicketText(text) {
    if (navigator.share) {
      navigator.share({ title: 'S-OIL 돌고래주유소 디지털 유류보관증', text: text })
        .then(function () { toast('보관증을 공유했어요'); })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          copyText(text).then(function (ok) { toast(ok ? '보관증 내용을 복사했어요' : '공유하지 못했어요'); });
        });
    } else {
      copyText(text).then(function (ok) { toast(ok ? '보관증 내용을 복사했어요. 카톡·문자에 붙여넣어 주세요' : '공유하지 못했어요'); });
    }
  }

  // v0.1.26: iOS 카톡/문자는 files와 text를 함께 넘기면 텍스트만 가져가고 이미지를 버리므로
  // files만 전달한다 (title·text 없이 쿠폰 PNG 파일만).
  function shareTicketFiles(out, text) {
    navigator.share({ files: [out.file] })
      .then(function () { toast('보관증 이미지를 공유했어요'); })
      .catch(function (err) {
        if (err && err.name === 'AbortError') return;
        shareTicketText(text);
      });
  }

  // 발급 완료 `쿠폰 이미지 공유` 버튼: 실제 쿠폰 PNG 파일 + 안내 문구를 함께 공유
  function shareTicketPngFor(v) {
    if (!v) return;
    var text = shareText(v);
    var ready = cachedTicketPng(v);
    // 1) 미리 만들어 둔 PNG 파일이 있으면 탭 순간 바로 공유 (iOS 제스처 유지)
    if (ready && canShareFiles(ready.file)) { shareTicketFiles(ready, text); return; }
    // 2) 아직 준비 중이면 완료를 기다렸다가 파일 공유 시도
    if (navigator.share && navigator.canShare) {
      prepareTicketPng(v).then(function (out) {
        if (out && canShareFiles(out.file)) shareTicketFiles(out, text);
        else shareTicketText(text);
      });
      return;
    }
    // 3) 파일 공유 미지원 → 텍스트 공유 → 실패 시 복사 폴백
    shareTicketText(text);
  }
  function shareTicketPng() { shareTicketPngFor(state.issued); }

  function saveTicketPngFor(v) {
    if (!v) return;
    var btn = $('savePngBtn');
    if (btn && digitsOnly(v.code) === digitsOnly(state.issued && state.issued.code)) btn.disabled = true;
    prepareTicketPng(v).then(function (out) {
      if (btn && digitsOnly(v.code) === digitsOnly(state.issued && state.issued.code)) btn.disabled = false;
      if (!out || !out.blob) { toast('이미지를 만들지 못했어요'); return; }
      // 휴대폰(아이폰·안드로이드)에서는 PNG 파일을 공유 시트로 보내 '이미지 저장'으로 저장하게 하고, PC/태블릿은 파일로 저장한다.
      if (isMobileDevice() && canShareFiles(out.file)) {
        navigator.share({ files: [out.file] })
          .then(function () { toast('보관증 이미지를 공유했어요'); })
          .catch(function (err) {
            if (err && err.name === 'AbortError') return;
            downloadBlob(out.blob, out.code);
            toast('보관증 이미지를 저장했어요');
          });
      } else {
        downloadBlob(out.blob, out.code);
        toast('보관증 이미지를 저장했어요');
      }
    });
  }
  function saveTicketPng() { saveTicketPngFor(state.issued); }

  /* ------------------------------------------------------------------ */
  /* 2) 사용완료 처리                                                    */
  /* ------------------------------------------------------------------ */
  function formatCodeInput() {
    var el = $('useCodeInput');
    var d = digitsOnly(el.value).slice(0, 6);
    el.value = d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d;
  }

  function setUseMessage(text) {
    var el = $('useMsg');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = text;
    el.hidden = false;
  }

  function hideUseResult() {
    state.useVoucher = null;
    $('useResultWrap').hidden = true;
    $('useTicket').innerHTML = '';
  }

  function lookupCode() {
    var code = digitsOnly($('useCodeInput').value);
    if (code.length !== 6) { setUseMessage('6자리 숫자를 모두 입력해 주세요.'); return; }
    setUseMessage('');
    if (state.busy) return;
    state.busy = true;
    $('lookupBtn').disabled = true;
    api('/api/voucher/lookup?code=' + encodeURIComponent(code))
      .then(function (data) {
        state.busy = false;
        $('lookupBtn').disabled = false;
        if (!data || !data.voucher) throw new Error('empty');
        renderUseResult(data.voucher);
      })
      .catch(function (err) {
        state.busy = false;
        $('lookupBtn').disabled = false;
        if (onAuthFailure(err)) return;
        hideUseResult();
        var d = (err && err.data) || {};
        if (err && err.status === 404) setUseMessage('그런 번호의 보관증이 없어요. 번호를 다시 확인해 주세요.');
        else if (err && err.status === 429) setUseMessage('번호를 너무 여러 번 조회했어요. ' + Math.ceil((Number(d.retryAfter) || 60) / 60) + '분 뒤에 다시 시도해 주세요.');
        else if (err && err.status === 400) setUseMessage('6자리 숫자를 입력해 주세요.');
        else setUseMessage('조회하지 못했어요. 잠시 후 다시 시도해 주세요.');
      });
  }

  function renderUseResult(v) {
    state.useVoucher = v;
    var st = ticketStatus(v);
    var req = st === 'active' && !!v.cancelRequested;
    $('useTicket').innerHTML = ticketHtml(v);
    var memo = $('useMemo');
    if (v.memo) { memo.textContent = '메모 · ' + v.memo; memo.hidden = false; } else { memo.hidden = true; memo.textContent = ''; }
    // v0.1.30: 결제 승인번호는 옛 보관증에 값이 있을 때만 표시하고 없으면 행을 숨긴다 · 영수증 유무
    var apprUse = approvalLabel(v);
    $('useApproval').textContent = apprUse || '';
    if ($('useApprovalRow')) $('useApprovalRow').hidden = !apprUse;
    if (v.hasReceipt) {
      $('useReceiptBtn').hidden = false;
      $('useNoReceipt').hidden = true;
    } else {
      $('useReceiptBtn').hidden = true;
      $('useNoReceipt').hidden = false;
    }
    // v0.1.20: 취소 요청 중 경고 배너
    var warn = $('useCancelWarn');
    if (req) {
      $('useCancelWarnText').textContent = (v.cancelRequestedBy || '직원') + ' 님이 ' + fmtDateTime(v.cancelRequestedAt) + '에 취소 요청했어요' +
        (v.cancelReason ? ' · 사유: ' + v.cancelReason : '') + ' · 대표님 승인 대기 중이에요. 실수로 사용완료 처리하지 않게 확인해 주세요.';
      warn.hidden = false;
    } else {
      warn.hidden = true;
      $('useCancelWarnText').textContent = '';
    }
    var btn = $('useBtn');
    var hint = $('useHint');
    var cancelBtn = $('useCancelReqBtn');
    var cancelState = $('useCancelReqState');
    if (st === 'active') {
      btn.hidden = false;
      btn.disabled = false;
      hint.textContent = req
        ? '취소 요청 중인 보관증이에요. 정말 사용한다면 사용완료 처리를 눌러 주세요.'
        : '누르면 이 보관증은 영구히 사용완료로 잠기고, 같은 번호로 다시 사용할 수 없어요.';
      if (req) {
        cancelBtn.hidden = true;
        cancelState.textContent = '취소 요청 중 · 대표님 승인 대기';
        cancelState.hidden = false;
      } else {
        cancelBtn.hidden = false;
        cancelState.hidden = true;
        cancelState.textContent = '';
      }
    } else if (st === 'used') {
      btn.hidden = true;
      hint.textContent = '이미 사용된 보관증이에요. ' + (v.usedBy || '') + ' 님이 ' + fmtDateTime(v.usedAt) + '에 처리했어요.';
      cancelBtn.hidden = true;
      cancelState.hidden = true;
    } else {
      btn.hidden = true;
      hint.textContent = '취소된 보관증이에요. 사용할 수 없어요.';
      cancelBtn.hidden = true;
      cancelState.hidden = true;
    }
    $('useResultWrap').hidden = false;
  }

  function submitUse() {
    var v = state.useVoucher;
    if (!v || ticketStatus(v) !== 'active') return;
    if (state.busy) return;
    var code = digitsOnly(v.code);
    var warnLine = v.cancelRequested ? '\n\n⚠ 이 보관증은 취소 요청 중이에요. 대표님 승인 전에 사용완료 처리하면 그대로 확정돼요.' : '';
    var ok = window.confirm(fmt(v.amount) + '원 보관증(' + fmtCodeSpaced(code) + ')을 사용완료 처리할까요?\n처리 후에는 되돌릴 수 없어요.' + warnLine);
    if (!ok) return;
    state.busy = true;
    $('useBtn').disabled = true;
    $('useBtn').textContent = '처리 중…';
    api('/api/voucher/use', { method: 'POST', body: { code: code } })
      .then(function (data) {
        state.busy = false;
        $('useBtn').textContent = '사용완료 처리';
        if (!data || !data.voucher) throw new Error('empty');
        renderUseResult(data.voucher);
        toast('사용완료 처리했어요');
        loadMyHistory();
      })
      .catch(function (err) {
        state.busy = false;
        $('useBtn').textContent = '사용완료 처리';
        $('useBtn').disabled = false;
        if (onAuthFailure(err)) return;
        var d = (err && err.data) || {};
        if (err && err.status === 409 && d.voucher) {
          renderUseResult(d.voucher);
          setUseMessage(d.error === 'already_used' ? '이미 사용된 보관증이에요. 중복 사용할 수 없어요.' : d.error === 'cancelled' ? '취소된 보관증이에요.' : '사용할 수 없는 상태예요.');
          toast('이미 처리된 보관증이에요');
          loadMyHistory();
        } else if (err && err.status === 404) {
          hideUseResult();
          setUseMessage('그런 번호의 보관증이 없어요.');
        } else if (err && err.status === 429) {
          setUseMessage('잠시 후 다시 시도해 주세요. (' + (Number(d.retryAfter) || 60) + '초)');
        } else {
          toast('처리하지 못했어요. 잠시 후 다시 시도해 주세요');
        }
      });
  }

  /* ---------- v0.1.20: 직원 취소 요청 (+대표님 즉시 푸시) ---------- */
  function setCancelReqMsg(text) {
    var el = $('cancelReqMsg');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.textContent = text;
    el.hidden = false;
  }

  function markReasonChip() {
    var val = ($('cancelReasonInput').value || '').trim();
    document.querySelectorAll('#cancelReasonChips button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.reason === val);
    });
  }

  function openCancelReq(voucher) {
    if (!voucher || ticketStatus(voucher) !== 'active') { toast('미사용 보관증만 취소 요청할 수 있어요'); return; }
    state.cancelTarget = voucher;
    $('cancelReqSummary').textContent = fmt(voucher.amount) + '원 · ' + fmtCodeSpaced(voucher.code);
    $('cancelReasonInput').value = '';
    setCancelReqMsg('');
    markReasonChip();
    $('cancelReqSendBtn').disabled = false;
    $('cancelReqSendBtn').textContent = '대표님께 요청 보내기';
    $('cancelReqModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCancelReq() {
    $('cancelReqModal').hidden = true;
    document.body.style.overflow = '';
    state.cancelTarget = null;
  }

  function submitCancelReq() {
    var v = state.cancelTarget;
    if (!v) return;
    if (state.busy) return;
    var code = digitsOnly(v.code);
    var reason = ($('cancelReasonInput').value || '').trim().slice(0, 80);
    state.busy = true;
    $('cancelReqSendBtn').disabled = true;
    $('cancelReqSendBtn').textContent = '보내는 중…';
    setCancelReqMsg('');
    api('/api/voucher/request-cancel', { method: 'POST', body: { code: code, reason: reason } })
      .then(function (data) {
        state.busy = false;
        $('cancelReqSendBtn').disabled = false;
        $('cancelReqSendBtn').textContent = '대표님께 요청 보내기';
        var updated = (data && data.voucher) || null;
        closeCancelReq();
        toast('대표님께 취소 요청을 보냈어요');
        if (updated && state.useVoucher && digitsOnly(state.useVoucher.code) === digitsOnly(updated.code)) renderUseResult(updated);
        loadMyHistory();
      })
      .catch(function (err) {
        state.busy = false;
        $('cancelReqSendBtn').disabled = false;
        $('cancelReqSendBtn').textContent = '대표님께 요청 보내기';
        if (onAuthFailure(err)) { closeCancelReq(); return; }
        var d = (err && err.data) || {};
        if (err && err.status === 409 && d.error === 'not_active') {
          setCancelReqMsg('이미 사용완료되었거나 취소된 보관증이에요. 새로고침 후 확인해 주세요.');
          if (d.voucher && state.useVoucher && digitsOnly(state.useVoucher.code) === digitsOnly(d.voucher.code)) renderUseResult(d.voucher);
          loadMyHistory();
        } else if (err && err.status === 404) {
          setCancelReqMsg('그런 번호의 보관증이 없어요.');
        } else if (err && err.status === 429) {
          setCancelReqMsg('잠시 후 다시 시도해 주세요.');
        } else {
          setCancelReqMsg('취소 요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
        }
      });
  }

  /* ---------- 영수증 크게 보기 ---------- */
  function openReceiptModal(code) {
    code = digitsOnly(code).slice(0, 6);
    if (code.length !== 6) return;
    var modal = $('receiptModal');
    var img = $('receiptModalImg');
    var st = $('receiptModalState');
    img.hidden = true;
    img.removeAttribute('src');
    st.hidden = false;
    st.textContent = '사진을 불러오는 중…';
    $('receiptModalTitle').textContent = '결제 영수증 · ' + fmtCodeSpaced(code);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    api('/api/voucher/receipt?code=' + encodeURIComponent(code))
      .then(function (data) {
        img.src = 'data:' + (data.contentType === 'image/png' ? 'image/png' : 'image/jpeg') + ';base64,' + data.dataBase64;
        img.hidden = false;
        st.hidden = true;
      })
      .catch(function (err) {
        if (onAuthFailure(err)) { closeReceiptModal(); return; }
        st.textContent = '영수증 사진을 불러오지 못했어요';
      });
  }
  function closeReceiptModal() {
    $('receiptModal').hidden = true;
    document.body.style.overflow = '';
  }

  /* ------------------------------------------------------------------ */
  /* 오늘 내 내역                                                        */
  /* ------------------------------------------------------------------ */
  function loadMyHistory() {
    if (!state.token) return;
    api('/api/voucher/my').then(function (data) {
      renderMyHistory(data && data.events ? data.events : [], data && data.summary ? data.summary : null);
    }).catch(function (err) {
      if (onAuthFailure(err)) return;
      $('historyList').innerHTML = '<p class="empty-line">내역을 불러오지 못했어요</p>';
    });
  }

  function renderMyHistory(events, summary) {
    if (summary) {
      $('historySummary').textContent = '오늘 발행 ' + (Number(summary.issuedCount) || 0) + '건 ' + fmt(summary.issuedAmount) + '원 · 사용 ' + (Number(summary.usedCount) || 0) + '건 ' + fmt(summary.usedAmount) + '원';
    }
    if (!events.length) {
      $('historyList').innerHTML = '<p class="empty-line">오늘 발행하거나 사용완료 처리한 보관증이 없어요.</p>';
      return;
    }
    $('historyList').innerHTML = events.map(function (e) {
      var isIssued = e.type === 'issued';
      var isUsed = e.type === 'used';
      var isReq = e.type === 'cancelreq';
      var reqPending = e.status === 'active' && !!e.cancelRequested;
      var badgeCls = isIssued ? 'hb-issued' : isUsed ? 'hb-used' : 'hb-cancelreq';
      var badgeText = isIssued ? '발행' : isUsed ? '사용' : '취소요청';
      var statusText = reqPending ? '취소 요청 중' : e.status === 'active' ? '미사용' : e.status === 'used' ? '사용완료' : e.status === 'cancelled' ? '취소' : '';
      var canReq = isIssued && e.status === 'active' && !e.cancelRequested;
      var reqBtn = canReq
        ? '<button class="history-req-btn" type="button" data-cancel-code="' + esc(digitsOnly(e.code)) + '" data-cancel-amount="' + esc(e.amount) + '">취소 요청</button>'
        : '';
      var metaLine = isReq
        ? (fmtTime(e.at) + (e.cancelReason ? ' · ' + e.cancelReason : '') + (reqPending ? ' · 대표님 승인 대기' : ''))
        : fmtTime(e.at);
      return '<div class="history-row">' +
        '<div class="history-main">' +
          '<div class="history-title"><span class="history-badge ' + badgeCls + '">' + badgeText + '</span>' + esc(fmtCodeSpaced(e.code)) + '</div>' +
          '<div class="history-desc">' + esc(metaLine) + '</div>' +
          reqBtn +
        '</div>' +
        '<div><div class="history-amount">' + esc(fmt(e.amount)) + '원</div><div class="history-status' + (reqPending ? ' is-req' : '') + '">' + esc(statusText) + '</div></div>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------------ */
  /* 3) 관리자 마감 (주민호·안소현 전용, v0.1.21)                        */
  /* ------------------------------------------------------------------ */
  function fmtSigned(n) {
    var v = Math.round(Number(n) || 0);
    if (!v) return '±0원';
    return (v > 0 ? '+' : '-') + fmt(Math.abs(v)) + '원';
  }

  function loadClosing() {
    if (!state.token || !state.isManager) return;
    if (state.closingLoading) return;
    state.closingLoading = true;
    state.closingError = null;
    renderClosing();
    api('/api/voucher/closing/preview').then(function (data) {
      state.closingPreview = data || null;
      state.closingLoading = false;
      renderClosing();
      return api('/api/voucher/closing/history').then(function (h) {
        state.closingHistory = Array.isArray(h.closings) ? h.closings : [];
        renderClosingHistory();
      }).catch(function () { renderClosingHistory(); });
    }).catch(function (err) {
      state.closingLoading = false;
      if (onAuthFailure(err)) return;
      state.closingError = (err && err.status) ? ('HTTP ' + err.status) : 'network';
      renderClosing();
      if (err && err.status === 403) {
        // 서버가 관리자 마감을 거부하면 화면에서도 즉시 숨김 (일반 직원에게는 버튼 자체가 없음)
        state.isManager = false;
        applyManagerUI();
        if (state.mode === 'closing') setMode('issue');
      }
    });
  }

  function renderClosing() {
    var lastEl = $('closingLast');
    if (!lastEl) return;
    var p = state.closingPreview;
    if (state.closingLoading && !p) lastEl.textContent = '불러오는 중…';
    else if (state.closingError && !p) lastEl.textContent = '마감 정보를 불러오지 못했어요 · ↻를 눌러 주세요';
    else if (p) {
      if (p.lastClosedAt) {
        lastEl.textContent = '직전 마감: ' + fmtDateTime(p.lastClosedAt) + (p.lastClosedBy ? ' (' + p.lastClosedBy + ')' : '');
      } else {
        lastEl.textContent = '아직 마감 기록 없음';
      }
    }
    if (p) {
      $('closingIssued').textContent = '+' + fmt(p.issuedAmount) + '원';
      $('closingIssuedCount').textContent = '카드 결제받고 끊어 준 돈 · ' + fmt(p.issuedCount) + '건';
      $('closingUsed').textContent = fmt(p.usedAmount) + '원';
      $('closingUsedCount').textContent = '기름 넣고 돌아온 돈 · ' + fmt(p.usedCount) + '건';
      var cancelEl = $('closingCancelled');
      if (cancelEl) {
        var hasCancel = Number(p.cancelledCount) > 0;
        cancelEl.hidden = !hasCancel;
        cancelEl.textContent = hasCancel ? ('취소 ' + fmt(p.cancelledCount) + '건 · ' + fmt(p.cancelledAmount) + '원') : '';
      }
      $('closingPeriod').textContent = '집계 구간 · ' + (p.periodStart ? fmtDateTime(p.periodStart) : '처음') + ' → ' + fmtDateTime(p.periodEnd);
      $('closingActive').textContent = '아직 안 쓴 총 잔액: ' + fmt(p.currentActiveAmount) + '원 (' + fmt(p.currentActiveCount) + '건)';
    } else {
      $('closingIssued').textContent = '—';
      $('closingIssuedCount').textContent = '카드 결제받고 끊어 준 돈';
      $('closingUsed').textContent = '—';
      $('closingUsedCount').textContent = '기름 넣고 돌아온 돈';
      var cancelEl2 = $('closingCancelled');
      if (cancelEl2) { cancelEl2.hidden = true; cancelEl2.textContent = ''; }
      $('closingPeriod').textContent = '—';
      $('closingActive').textContent = '—';
    }
    $('closingBtn').disabled = !p || state.closingSubmitting || state.closingLoading;
  }

  function renderClosingHistory() {
    var host = $('closingHistory');
    if (!host) return;
    var list = state.closingHistory || [];
    $('closingHistoryCount').textContent = list.length ? ('최근 ' + list.length + '건 · 최신순') : '마감 기록 없음';
    if (!list.length) {
      host.innerHTML = '<p class="empty-line">아직 마감한 기록이 없어요.</p>';
      return;
    }
    host.innerHTML = list.map(function (c) {
      var cancelNote = Number(c.cancelledCount) > 0 ? ' · 취소 ' + esc(fmt(c.cancelledCount)) + '건 ' + esc(fmt(c.cancelledAmount)) + '원' : '';
      return '<div class="closing-history-item" data-closing-id="' + esc(c.id) + '">' +
        '<div class="closing-history-top"><strong>' + esc(fmtDateTime(c.periodEnd)) + ' 마감</strong><span class="closing-history-by">' + esc(c.closedBy || '대표') + '</span></div>' +
        '<div class="closing-history-nums">새로 발행 +' + esc(fmt(c.issuedAmount)) + '원 (' + esc(fmt(c.issuedCount)) + '건) · 주유 사용 ' + esc(fmt(c.usedAmount)) + '원 (' + esc(fmt(c.usedCount)) + '건)' + cancelNote + '</div>' +
        '<div class="closing-history-meta">아직 안 쓴 잔액 ' + esc(fmt(c.activeBalanceAfter)) + '원 (' + esc(fmt(c.activeCountAfter)) + '건)' + (c.note ? ' · 메모 ' + esc(c.note) : '') + '</div>' +
      '</div>';
    }).join('');
  }

  function openClosingModal() {
    var p = state.closingPreview;
    if (!p || state.closingSubmitting) return;
    $('closingModalDesc').textContent = '집계 구간 ' + (p.periodStart ? fmtDateTime(p.periodStart) : '처음') + ' → ' + fmtDateTime(p.periodEnd) + '. 이 내용으로 마감할까요?';
    var summaryHtml =
      '<div class="closing-modal-row"><span>새로 발행</span><span>+' + esc(fmt(p.issuedAmount)) + '원 (' + esc(fmt(p.issuedCount)) + '건)</span></div>' +
      '<div class="closing-modal-row"><span>주유 사용</span><span>' + esc(fmt(p.usedAmount)) + '원 (' + esc(fmt(p.usedCount)) + '건)</span></div>';
    if (Number(p.cancelledCount) > 0) {
      summaryHtml += '<div class="closing-modal-row"><span>취소</span><span>' + esc(fmt(p.cancelledAmount)) + '원 (' + esc(fmt(p.cancelledCount)) + '건)</span></div>';
    }
    summaryHtml += '<div class="closing-modal-row"><span>아직 안 쓴 총 잔액</span><span>' + esc(fmt(p.currentActiveAmount)) + '원 (' + esc(fmt(p.currentActiveCount)) + '건)</span></div>';
    $('closingModalSummary').innerHTML = summaryHtml;
    var issued = (p.issued && p.issued.items) || [];
    $('closingModalIssuedCount').textContent = String(issued.length);
    if (!issued.length) {
      $('closingModalIssued').innerHTML = '<p class="closing-modal-empty">새로 발행한 보관증이 없어요.</p>';
    } else {
      $('closingModalIssued').innerHTML = issued.map(function (it) {
        var st = it.status === 'used' ? '사용완료' : it.status === 'cancelled' ? '취소' : '미사용';
        var appr = it.approvalLast4 ? '승인 ****' + esc(digitsOnly(it.approvalLast4)) : '';
        return '<div class="closing-issued-row">' +
          '<div class="closing-issued-main"><strong>' + esc(fmtCodeSpaced(it.code)) + '</strong><span class="closing-issued-amt">' + esc(fmt(it.amount)) + '원</span></div>' +
          '<div class="closing-issued-meta">' + (appr ? appr + ' · ' : '') + esc(it.issuedBy || '') + ' ' + esc(fmtDateTime(it.issuedAt)) + ' · ' + esc(st) + '</div>' +
        '</div>';
      }).join('');
    }
    $('closingNote').value = '';
    $('closingMsg').hidden = true;
    $('closingModalConfirmBtn').disabled = false;
    $('closingModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeClosingModal() {
    var m = $('closingModal');
    if (m) m.hidden = true;
    if (!document.querySelector('.modal-backdrop:not([hidden])')) document.body.style.overflow = '';
  }

  function confirmClosing() {
    if (state.closingSubmitting || !state.token || !state.isManager) return;
    var note = ($('closingNote').value || '').trim();
    var btn = $('closingModalConfirmBtn');
    state.closingSubmitting = true;
    btn.disabled = true;
    $('closingMsg').hidden = true;
    api('/api/voucher/closing/commit', { method: 'POST', body: { note: note } }).then(function (data) {
      state.closingSubmitting = false;
      btn.disabled = false;
      closeClosingModal();
      var c = data && data.closing;
      toast(c ? (fmtTime(c.periodEnd) + ' 마감 확정 · ' + (c.closedBy || '') + ' · 새로 발행 +' + fmt(c.issuedAmount) + '원 · 주유 사용 ' + fmt(c.usedAmount) + '원') : '마감을 확정했어요');
      loadClosing();
      loadMyHistory();
    }).catch(function (err) {
      state.closingSubmitting = false;
      btn.disabled = false;
      if (onAuthFailure(err)) { closeClosingModal(); return; }
      var m = $('closingMsg');
      m.textContent = (err && err.status === 403) ? '관리자만 마감할 수 있어요.' : '마감을 확정하지 못했어요. 잠시 후 다시 시도해 주세요.';
      m.hidden = false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* 이벤트 연결                                                         */
  /* ------------------------------------------------------------------ */
  function bindEvents() {
    $('nameGrid').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('.name-btn') : null;
      if (!btn) return;
      selectName(btn.dataset.name);
    });
    $('loginBtn').addEventListener('click', submitLogin);
    $('setupBtn').addEventListener('click', submitSetup);
    $('loginPin').addEventListener('input', function () {
      var el = $('loginPin');
      el.value = digitsOnly(el.value).slice(0, 4);
      if (el.value.length === 4 && !state.busy) submitLogin();
    });
    $('loginPin').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitLogin(); });
    $('setupPin2').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitSetup(); });
    ['setupPin', 'setupPin2'].forEach(function (id) {
      $(id).addEventListener('input', function () { $(id).value = digitsOnly($(id).value).slice(0, 4); });
    });
    $('logoutBtn').addEventListener('click', logout);

    $('modeSeg').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-mode]') : null;
      if (!btn) return;
      if (btn.dataset.mode === 'closing') { setMode('closing'); return; }
      // v0.1.31: 이미 발급 탭 + 발급 완료 화면이면 '발급' 탭을 다시 누를 때 폼을 초기화하고 새 발급으로 복귀
      if (btn.dataset.mode === 'issue' && state.mode === 'issue' && state.issued) {
        resetIssueForm();
        setMode('issue');
        loadMyHistory();
        return;
      }
      setMode(btn.dataset.mode);
      loadMyHistory();
    });

    // 발급 화면
    $('amountGrid').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-amount]') : null;
      if (!btn) return;
      if (btn.dataset.amount === 'custom') {
        state.amountCustom = true;
      } else {
        state.amountCustom = false;
        state.amountPreset = Number(btn.dataset.amount) || 0;
      }
      renderAmountState();
      if (state.amountCustom) { try { $('customAmount').focus(); } catch (err) { /* ignore */ } }
    });
    $('customAmount').addEventListener('input', function () {
      var el = $('customAmount');
      var d = digitsOnly(el.value).replace(/^0+(?=\d)/, '');
      el.value = d ? Number(d).toLocaleString('ko-KR') : '';
      renderAmountState();
    });
    // v0.1.28: 장수(매수) 스텝퍼 / 직접입력
    $('qtyGrid').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-qty]') : null;
      if (!btn) return;
      if (btn.dataset.qty === 'custom') {
        state.qtyCustom = true;
      } else {
        state.qtyCustom = false;
        state.qtyPreset = Number(btn.dataset.qty) || 1;
      }
      renderQtyState();
      if (state.qtyCustom) { try { $('customQty').focus(); } catch (err) { /* ignore */ } }
    });
    $('customQty').addEventListener('input', function () {
      var el = $('customQty');
      var d = digitsOnly(el.value).replace(/^0+(?=\d)/, '').slice(0, 2);
      el.value = d;
      renderQtyState();
    });
    $('customerPhone').addEventListener('input', renderPhoneState);
    $('customerPhone').addEventListener('blur', renderPhoneState);
    $('photoPickBtn').addEventListener('click', function () { $('photoInput').click(); });
    $('photoRetakeBtn').addEventListener('click', function () { $('photoInput').click(); });
    $('photoClearBtn').addEventListener('click', function () { clearPhoto(false); });
    $('photoInput').addEventListener('change', onPhotoPicked);
    $('issueBtn').addEventListener('click', submitIssue);

    // 발급 완료
    $('smsBtn').addEventListener('click', function () {
      if (!state.issued) return;
      var sep = /Android/i.test(navigator.userAgent || '') ? '?body=' : '&body=';
      location.href = 'sms:' + sep + encodeURIComponent(shareText(state.issued));
    });
    $('shareBtn').addEventListener('click', shareTicketPng);
    $('copyBtn').addEventListener('click', function () {
      if (!state.issued) return;
      copyText(shareText(state.issued)).then(function (ok) {
        toast(ok ? '보관증 내용을 복사했어요. 카톡·문자에 붙여넣어 주세요' : '복사하지 못했어요');
      });
    });
    $('savePngBtn').addEventListener('click', saveTicketPng);
    // v0.1.28: 2~9장 개별 쿠폰 — 장별 공유/저장 (v0.1.30: 2열 그리드 고정)
    $('issuedMultiList').addEventListener('click', function (e) {
      var shareBtn = e.target && e.target.closest ? e.target.closest('button[data-cq-share]') : null;
      if (shareBtn) {
        var v1 = findIssuedByCode(shareBtn.dataset.cqShare);
        if (v1) shareTicketPngFor(v1);
        return;
      }
      var saveBtn = e.target && e.target.closest ? e.target.closest('button[data-cq-save]') : null;
      if (saveBtn) {
        var v2 = findIssuedByCode(saveBtn.dataset.cqSave);
        if (v2) saveTicketPngFor(v2);
      }
    });
    // v0.1.28: 10장 이상 묶음 지갑 링크 공유/복사/문자
    $('walletShareBtn').addEventListener('click', function () {
      var text = walletShareText();
      if (navigator.share) {
        navigator.share({ title: 'S-OIL 돌고래주유소 디지털 유류보관증', text: text })
          .then(function () { toast('지갑 링크를 공유했어요'); })
          .catch(function (err) {
            if (err && err.name === 'AbortError') return;
            copyText(text).then(function (ok) { toast(ok ? '지갑 링크를 복사했어요' : '공유하지 못했어요'); });
          });
      } else {
        copyText(text).then(function (ok) { toast(ok ? '지갑 링크를 복사했어요. 카톡·문자에 붙여넣어 주세요' : '공유하지 못했어요'); });
      }
    });
    $('walletCopyBtn').addEventListener('click', function () {
      copyText(state.walletUrl || walletLink(state.issuedBatchId || '')).then(function (ok) {
        toast(ok ? '지갑 링크를 복사했어요' : '복사하지 못했어요');
      });
    });
    $('walletCopyMsgBtn').addEventListener('click', function () {
      var sep = /Android/i.test(navigator.userAgent || '') ? '?body=' : '&body=';
      location.href = 'sms:' + sep + encodeURIComponent(walletShareText());
    });
    $('issuedCloseBtn').addEventListener('click', function () {
      resetIssueForm();
      setMode('issue');
    });

    // 사용완료 처리
    $('useCodeInput').addEventListener('input', formatCodeInput);
    $('useCodeInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); lookupCode(); } });
    $('lookupBtn').addEventListener('click', lookupCode);
    $('useBtn').addEventListener('click', submitUse);
    $('useReceiptBtn').addEventListener('click', function () {
      if (state.useVoucher && state.useVoucher.hasReceipt) openReceiptModal(state.useVoucher.code);
    });
    $('useCancelReqBtn').addEventListener('click', function () { if (state.useVoucher) openCancelReq(state.useVoucher); });
    $('cancelReqCloseBtn').addEventListener('click', closeCancelReq);
    $('cancelReqCancelBtn').addEventListener('click', closeCancelReq);
    $('cancelReqSendBtn').addEventListener('click', submitCancelReq);
    $('cancelReasonChips').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-reason]') : null;
      if (!btn) return;
      var inp = $('cancelReasonInput');
      var reason = btn.dataset.reason || '';
      inp.value = (inp.value || '').trim() === reason ? '' : reason;
      markReasonChip();
    });
    $('cancelReasonInput').addEventListener('input', markReasonChip);
    $('cancelReqModal').addEventListener('click', function (e) { if (e.target === $('cancelReqModal')) closeCancelReq(); });
    $('historyList').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-cancel-code]') : null;
      if (!btn) return;
      openCancelReq({
        code: digitsOnly(btn.dataset.cancelCode),
        amount: Number(btn.dataset.cancelAmount) || 0,
        status: 'active',
        cancelRequested: false
      });
    });
    $('receiptCloseBtn').addEventListener('click', closeReceiptModal);
    $('receiptModal').addEventListener('click', function (e) { if (e.target === $('receiptModal')) closeReceiptModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('closingModal').hidden) { closeClosingModal(); return; }
      if (!$('cancelReqModal').hidden) { closeCancelReq(); return; }
      if (!$('receiptModal').hidden) closeReceiptModal();
    });

    $('historyRefreshBtn').addEventListener('click', function () { loadMyHistory(); });

    // v0.1.21: 관리자 마감 (주민호·안소현 전용)
    $('closingRefreshBtn').addEventListener('click', function () { loadClosing(); });
    $('closingBtn').addEventListener('click', openClosingModal);
    $('closingModalCloseBtn').addEventListener('click', closeClosingModal);
    $('closingModalCancelBtn').addEventListener('click', closeClosingModal);
    $('closingModalConfirmBtn').addEventListener('click', confirmClosing);
    $('closingModal').addEventListener('click', function (e) { if (e.target === $('closingModal')) closeClosingModal(); });

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.token) {
        loadMyHistory();
        if (state.mode === 'closing' && state.isManager) loadClosing();
      }
    });
    window.addEventListener('online', updateNet);
    window.addEventListener('offline', updateNet);
  }

  function updateNet() {
    var pill = $('netPill');
    var txt = $('netText');
    if (!pill || !txt) return;
    var on = navigator.onLine !== false;
    pill.classList.toggle('is-off', !on);
    txt.textContent = on ? '온라인' : '오프라인';
  }

  /* ------------------------------------------------------------------ */
  /* 시작                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    bindEvents();
    updateNet();
    try {
      var params = new URLSearchParams(location.search);
      var code = digitsOnly(params.get('code') || '');
      if (code.length === 6) state.pendingCode = code;
    } catch (err) { /* ignore */ }

    var sess = loadSession();
    if (sess) {
      state.token = sess.token;
      state.name = sess.name;
      state.exp = sess.exp;
      state.isManager = isManagerName(sess.name);
      enterApp();
      // 저장된 세션 검증 (PIN 초기화·만료 시 즉시 로그아웃)
      api('/api/voucher/me').then(function (data) {
        if (data && data.role === 'staff' && data.name && data.name !== state.name) {
          state.name = data.name;
          $('whoName').textContent = state.name;
        }
        if (data && typeof data.isManager === 'boolean' && data.isManager !== state.isManager) {
          state.isManager = data.isManager;
          applyManagerUI();
        }
      }).catch(function (err) {
        if (err && err.status === 401) {
          clearSession('PIN이 초기화됐어요. 새 PIN을 설정하거나 다시 로그인해 주세요.');
        }
      });
    } else {
      showLogin('');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
