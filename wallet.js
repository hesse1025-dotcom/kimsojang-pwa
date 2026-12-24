/* ==========================================================================
   S-OIL 돌고래주유소 디지털 유류보관증 — 묶음 지갑 (wallet.html)
   - v0.1.28: 10장 이상 묶음 발급용. PIN·로그인 없이 wallet.html?batch=BATCH_ID 로 바로 열린다.
   - 공개 API(GET /api/voucher/batch/:batchId)에서 공개 필드(code·amount·status·issuedAt·usedAt·cancelledAt)만 받는다.
   - 요약: "보관증 20장 · 남음 20 / 사용 0" + 총액. 목록에서 1장을 누르면 초록색 쿠폰 + QR 모달이 열린다.
   - 미사용 보관증이 남아 있는 동안 10초마다 상태를 자동 갱신한다.
   ========================================================================== */
(function () {
  'use strict';

  var API_BASE = 'https://kimsojang-api.hesse1025.workers.dev';
  var POLL_MS = 10000;
  var NOT_FOUND_TEXT = '보관증 묶음을 찾을 수 없어요. 링크를 다시 확인해 주세요.';

  var state = {
    batchId: null,
    data: null,       // { batchId, issuedAt, amount, count, vouchers, summary }
    loading: false,
    timer: null,
    openCode: null
  };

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
  function ticketStatus(v) {
    return v && v.status === 'used' ? 'used' : v && v.status === 'cancelled' ? 'cancelled' : 'active';
  }
  function statusLabel(st) {
    return st === 'active' ? '사용 가능' : st === 'used' ? '사용 완료' : st === 'cancelled' ? '취소됨' : '';
  }
  function statusShort(st) {
    return st === 'active' ? '남음' : st === 'used' ? '사용' : st === 'cancelled' ? '취소' : '';
  }

  /* QR — 내부 값은 직원용 staff.html?code=XXXXXX 유지 (coupon.js와 동일) */
  function pageBase() {
    try { return new URL('./', location.href).href; } catch (err) { return ''; }
  }
  function qrContent(code) {
    return pageBase() + 'staff.html?code=' + digitsOnly(code).slice(0, 6);
  }
  function couponLink(code) {
    return pageBase() + 'coupon.html?code=' + digitsOnly(code).slice(0, 6);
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

  /* 1장 쿠폰 티켓 (손님 공개 필드만) */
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
    return '<div class="ticket" data-status="' + st + '" data-code="' + esc(code) + '">' +
      '<div class="ticket-top">' +
        '<div class="ticket-brand"><span class="ticket-soil">S-OIL</span><span class="ticket-station">돌고래주유소</span></div>' +
        '<span class="ticket-kind">디지털 유류보관증</span>' +
      '</div>' +
      '<div class="ticket-body">' +
        '<div class="ticket-amount"><span class="ticket-amount-num">' + esc(fmt(v.amount)) + '</span><span class="ticket-amount-unit">원</span></div>' +
        '<div class="ticket-qr" role="img" aria-label="1회용 보관증 QR 코드">' + qr + '</div>' +
        '<div class="ticket-code" aria-label="1회용 번호 ' + esc(code) + '">' + esc(fmtCodeSpaced(code)) + '</div>' +
        '<div class="ticket-status-row"><span class="ticket-status status-' + st + '">' + esc(statusLabel(st)) + '</span></div>' +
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
    var notice = $('notice');
    if (notice) { notice.textContent = text || ''; notice.hidden = !text; }
    var sb = $('summaryBox'), list = $('walletList');
    if (text) {
      if (sb) sb.hidden = true;
      if (list) { list.hidden = true; list.innerHTML = ''; }
    }
  }

  function computeSummary(vouchers) {
    var s = { count: vouchers.length, activeCount: 0, usedCount: 0, cancelledCount: 0, activeAmount: 0, usedAmount: 0, cancelledAmount: 0, totalAmount: 0 };
    vouchers.forEach(function (v) {
      var amt = Number(v.amount) || 0;
      s.totalAmount += amt;
      var st = ticketStatus(v);
      if (st === 'active') { s.activeCount++; s.activeAmount += amt; }
      else if (st === 'used') { s.usedCount++; s.usedAmount += amt; }
      else if (st === 'cancelled') { s.cancelledCount++; s.cancelledAmount += amt; }
    });
    return s;
  }

  function render() {
    var d = state.data;
    if (!d) return;
    var vouchers = Array.isArray(d.vouchers) ? d.vouchers : [];
    var sum = computeSummary(vouchers);

    $('notice').hidden = true;
    $('summaryBox').hidden = false;
    $('walletList').hidden = false;

    // "보관증 20장 · 남음 20 / 사용 0"
    $('wSummaryTop').textContent = '보관증 ' + sum.count + '장 · 남음 ' + sum.activeCount + ' / 사용 ' + sum.usedCount +
      (sum.cancelledCount ? ' / 취소 ' + sum.cancelledCount : '');
    $('wSummarySub').textContent = '총 ' + fmt(sum.totalAmount) + '원 · 남은 금액 ' + fmt(sum.activeAmount) + '원';

    var list = $('walletList');
    list.innerHTML = vouchers.map(function (v, i) {
      var st = ticketStatus(v);
      var code = digitsOnly(v.code).slice(0, 6);
      return '<button type="button" class="w-item' + (st === 'used' ? ' is-used' : st === 'cancelled' ? ' is-cancelled' : '') + '" data-code="' + esc(code) + '" aria-label="' + esc(fmtCodeSpaced(code) + ' ' + fmt(v.amount) + '원 ' + statusLabel(st)) + '">' +
        '<span class="w-item-idx">' + (i + 1) + '</span>' +
        '<span class="w-item-main">' +
          '<span class="w-item-amount">' + esc(fmt(v.amount)) + '원</span>' +
          '<span class="w-item-code">' + esc(fmtCodeSpaced(code)) + '</span>' +
        '</span>' +
        '<span class="w-item-status' + (st === 'used' ? ' s-used' : st === 'cancelled' ? ' s-cancelled' : '') + '">' + esc(statusLabel(st)) + '</span>' +
        '<span class="w-item-arrow" aria-hidden="true">›</span>' +
      '</button>';
    }).join('');

    // 모달이 열려 있으면 열린 보관증도 최신 상태로 다시 그린다.
    if (state.openCode) {
      var cur = vouchers.filter(function (v) { return digitsOnly(v.code).slice(0, 6) === state.openCode; })[0];
      if (cur) $('ticketModalHost').innerHTML = ticketHtml(cur);
    }
  }

  function openTicket(code) {
    var d = state.data;
    if (!d) return;
    var v = (d.vouchers || []).filter(function (x) { return digitsOnly(x.code).slice(0, 6) === code; })[0];
    if (!v) return;
    state.openCode = code;
    $('ticketModalHost').innerHTML = ticketHtml(v);
    var link = $('ticketOpenLink');
    if (link) link.href = couponLink(code);
    $('ticketModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeTicket() {
    state.openCode = null;
    $('ticketModal').hidden = true;
    document.body.style.overflow = '';
  }

  function setBusy(busy) {
    var btn = $('refreshBtn');
    if (btn) btn.disabled = !!busy;
  }

  function stopPoll() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
  }
  function schedulePoll() {
    stopPoll();
    var d = state.data;
    if (!d) return;
    var anyActive = (d.vouchers || []).some(function (v) { return ticketStatus(v) === 'active'; });
    if (!anyActive) return;
    state.timer = setTimeout(function () {
      state.timer = null;
      if (document.visibilityState === 'visible') fetchBatch();
      else schedulePoll();
    }, POLL_MS);
  }

  function fetchBatch() {
    if (!state.batchId) { stopPoll(); showNotice(NOT_FOUND_TEXT); return; }
    if (state.loading) return;
    state.loading = true;
    setBusy(true);
    fetch(API_BASE + '/api/voucher/batch/' + encodeURIComponent(state.batchId), { cache: 'no-store' })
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
        if (!data || !Array.isArray(data.vouchers)) throw new Error('empty');
        state.data = data;
        render();
        schedulePoll();
      })
      .catch(function (err) {
        state.loading = false;
        setBusy(false);
        var st = err && err.status;
        if (st === 404 || st === 400) {
          stopPoll();
          state.data = null;
          showNotice(NOT_FOUND_TEXT);
        } else if (st === 429) {
          stopPoll();
          if (!state.data) showNotice('조회 요청이 잠시 많아요. 잠시 후 새로고침해 주세요.');
        } else if (!state.data) {
          showNotice('보관증 묶음을 불러오지 못했어요. 잠시 후 새로고침해 주세요.');
        } else {
          schedulePoll();
        }
      });
  }

  function init() {
    var raw = '';
    try { raw = String(new URLSearchParams(location.search).get('batch') || '').trim().toLowerCase(); } catch (err) { raw = ''; }
    state.batchId = /^[a-z0-9]{8,40}$/.test(raw) ? raw : null;

    $('refreshBtn').addEventListener('click', fetchBatch);
    $('ticketModalClose').addEventListener('click', closeTicket);
    $('ticketModal').addEventListener('click', function (e) { if (e.target === $('ticketModal')) closeTicket(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('ticketModal').hidden) closeTicket(); });
    $('walletList').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-code]') : null;
      if (btn) openTicket(btn.getAttribute('data-code'));
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') fetchBatch();
    });
    window.addEventListener('online', fetchBatch);

    if (!state.batchId) { setBusy(false); showNotice(NOT_FOUND_TEXT); return; }
    fetchBatch();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
