/* ==========================================================================
   S-OIL 돌고래주유소 디지털 유류보관증 — 손님 전용 (coupon.html)
   - PIN·로그인 없이 coupon.html?code=XXXXXX 로 바로 열린다.
   - 공개 API(GET /api/voucher/public/:code)에서 공개 필드만 받아 티켓 표시.
   - 상태(미사용/사용 완료/취소됨)는 열려 있는 동안 자동 갱신 + `새로고침` 버튼.
   - QR 내부 값은 직원용 staff.html?code=XXXXXX (직원이 찍어 사용 조회).
   - 공개 저장소에는 시크릿이 없다. 모든 동적 값은 이스케이프해 렌더링.
   ========================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://kimsojang-api.hesse1025.workers.dev';
  var POLL_MS = 10000;
  var FUEL_LABEL = { diesel: '경유', gasoline: '휘발유', gift: '금액권' };
  var NOT_FOUND_TEXT = '보관증을 찾을 수 없어요. 6자리 번호를 다시 확인해 주세요.';

  var state = {
    code: null,
    voucher: null,
    loading: false,
    timer: null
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
  function fuelLabel(fuel) { return FUEL_LABEL[fuel] || '금액권'; }
  function fuelClass(fuel) {
    return fuel === 'diesel' ? 'fuel-diesel' : fuel === 'gasoline' ? 'fuel-gasoline' : 'fuel-gift';
  }
  function ticketStatus(v) {
    return v && v.status === 'used' ? 'used' : v && v.status === 'cancelled' ? 'cancelled' : 'active';
  }
  function ticketStatusLabel(v) {
    var s = ticketStatus(v);
    return s === 'active' ? '미사용' : s === 'used' ? '사용 완료' : '취소됨';
  }

  /* ------------------------------------------------------------------ */
  /* QR — 내부 값은 직원용 staff.html?code=XXXXXX 유지                     */
  /* ------------------------------------------------------------------ */
  function pageBase() {
    try { return new URL('./', location.href).href; } catch (err) { return ''; }
  }
  function qrContent(code) {
    return pageBase() + 'staff.html?code=' + digitsOnly(code).slice(0, 6);
  }
  function qrSvg(text) {
    try {
      if (typeof window.qrcode !== 'function') return '';
      var qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true, alt: '1회용 보관증 QR 코드' });
    } catch (err) { return ''; }
  }

  /* ------------------------------------------------------------------ */
  /* 티켓 렌더링 — 손님에게 보여 주는 정보만                              */
  /* ------------------------------------------------------------------ */
  function ticketHtml(v) {
    var st = ticketStatus(v);
    var code = digitsOnly(v.code).slice(0, 6);
    var rows = '';
    rows += '<div class="ticket-meta-row"><span class="tm-k">발행</span><span class="tm-v">' + esc(fmtDateTime(v.issuedAt)) + '</span></div>';
    if (st === 'used' && v.usedAt) {
      rows += '<div class="ticket-meta-row"><span class="tm-k">사용</span><span class="tm-v">' + esc(fmtDateTime(v.usedAt)) + '</span></div>';
    }
    if (st === 'cancelled' && v.cancelledAt) {
      rows += '<div class="ticket-meta-row"><span class="tm-k">취소</span><span class="tm-v">' + esc(fmtDateTime(v.cancelledAt)) + '</span></div>';
    }
    var stamp = st === 'used' ? '사용 완료' : st === 'cancelled' ? '취소됨' : '';
    var qr = qrSvg(qrContent(code));
    var qrHtml = qr
      ? '<div class="ticket-qr" role="img" aria-label="1회용 보관증 QR 코드">' + qr + '</div>'
      : '<div class="ticket-qr" role="img" aria-label="1회용 보관증 QR 코드"></div>';
    return '<div class="ticket" data-status="' + st + '" data-code="' + esc(code) + '">' +
      '<div class="ticket-top">' +
        '<div class="ticket-brand"><span class="ticket-soil">S-OIL</span><span class="ticket-station">돌고래주유소</span></div>' +
        '<span class="ticket-kind">디지털 유류보관증</span>' +
      '</div>' +
      '<div class="ticket-body">' +
        '<div class="ticket-amount"><span class="ticket-amount-num">' + esc(fmt(v.amount)) + '</span><span class="ticket-amount-unit">원</span></div>' +
        '<span class="ticket-fuel ' + fuelClass(v.fuel) + '">' + esc(fuelLabel(v.fuel)) + '</span>' +
        qrHtml +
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

  function showNotice(text) {
    var host = $('ticketHost');
    var notice = $('notice');
    if (host) { host.hidden = true; host.innerHTML = ''; }
    if (notice) { notice.textContent = text || ''; notice.hidden = false; }
  }

  function showVoucher() {
    var v = state.voucher;
    if (!v) return;
    var host = $('ticketHost');
    var notice = $('notice');
    if (notice) { notice.hidden = true; notice.textContent = ''; }
    if (host) { host.hidden = false; host.innerHTML = ticketHtml(v); }
  }

  function setBusy(busy) {
    var btn = $('refreshBtn');
    if (btn) btn.disabled = !!busy;
  }

  /* ------------------------------------------------------------------ */
  /* 상태 자동 갱신 (미사용인 동안 10초마다 + 화면이 다시 보일 때)          */
  /* ------------------------------------------------------------------ */
  function stopPoll() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
  }
  function schedulePoll() {
    stopPoll();
    if (!state.voucher || state.voucher.status !== 'active') return;
    state.timer = setTimeout(function () {
      state.timer = null;
      if (document.visibilityState === 'visible') fetchVoucher();
      else schedulePoll();
    }, POLL_MS);
  }

  /* ------------------------------------------------------------------ */
  /* 공개 API 조회                                                       */
  /* ------------------------------------------------------------------ */
  function fetchVoucher() {
    if (!state.code) { stopPoll(); showNotice(NOT_FOUND_TEXT); return; }
    if (state.loading) return;
    state.loading = true;
    setBusy(true);
    fetch(API_BASE + '/api/voucher/public/' + encodeURIComponent(state.code), { cache: 'no-store' })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            var e = new Error('HTTP ' + res.status);
            e.status = res.status;
            e.data = data || {};
            throw e;
          }
          return data;
        });
      })
      .then(function (data) {
        state.loading = false;
        setBusy(false);
        if (!data || !data.voucher) throw new Error('empty');
        state.voucher = data.voucher;
        showVoucher();
        schedulePoll();
      })
      .catch(function (err) {
        state.loading = false;
        setBusy(false);
        var st = err && err.status;
        if (st === 404 || st === 400) {
          stopPoll();
          state.voucher = null;
          showNotice(NOT_FOUND_TEXT);
        } else if (st === 429) {
          stopPoll();
          if (!state.voucher) showNotice('조회 요청이 잠시 많아요. 잠시 후 새로고침해 주세요.');
        } else if (!state.voucher) {
          showNotice('보관증을 불러오지 못했어요. 잠시 후 새로고침해 주세요.');
        } else {
          // 일시적 네트워크 오류 — 표시 중인 보관증은 그대로 두고 다음 주기에 다시 시도
          schedulePoll();
        }
      });
  }

  /* ------------------------------------------------------------------ */
  /* 시작                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    var raw = '';
    try { raw = String(new URLSearchParams(location.search).get('code') || '').trim(); } catch (err) { raw = ''; }
    state.code = /^\d{6}$/.test(raw) ? raw : null;

    var btn = $('refreshBtn');
    if (btn) btn.addEventListener('click', fetchVoucher);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') fetchVoucher();
    });
    window.addEventListener('online', fetchVoucher);

    if (!state.code) { setBusy(false); showNotice(NOT_FOUND_TEXT); return; }
    fetchVoucher();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
