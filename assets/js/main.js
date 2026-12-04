/* 먹어보시게 — interactions */
(function () {
  'use strict';

  var PHONE = '01041763638';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header ---------- */
  var head = $('#siteHead');
  var onScroll = function () {
    if (window.scrollY > 40) head.classList.add('is-scrolled');
    else head.classList.remove('is-scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('#menuBtn');
  var mobileMenu = $('#mobileMenu');
  var closeMenu = function () {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
    mobileMenu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    head.classList.remove('menu-active');
    onScroll();
  };
  menuBtn.addEventListener('click', function () {
    var open = menuBtn.getAttribute('aria-expanded') === 'true';
    if (open) closeMenu();
    else {
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', '메뉴 닫기');
      mobileMenu.classList.add('is-open');
      document.body.classList.add('menu-open');
      head.classList.add('menu-active');
      head.classList.add('is-scrolled');
    }
  });
  $$('a', mobileMenu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) closeMenu(); });

  /* ---------- reveal ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- lineup tabs ---------- */
  var tabs = $$('.tab');
  var panels = $$('.item');
  var activate = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      var on = p.id === 'item-' + tab.dataset.tab;
      p.classList.toggle('is-active', on);
      if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
    if (focus) tab.focus();
  };
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activate(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); activate(next, true); }
    });
  });

  /* ---------- order form ---------- */
  var state = {
    product: '러시아 대게',
    state: '자숙(찜)',
    weight: '2kg',
    receipt: '전국 택배'
  };
  var groups = $$('.chips');
  groups.forEach(function (group) {
    var key = group.dataset.group;
    $$('.chip', group).forEach(function (chip) {
      chip.setAttribute('aria-pressed', chip.classList.contains('is-on') ? 'true' : 'false');
      chip.addEventListener('click', function () {
        $$('.chip', group).forEach(function (c) {
          c.classList.remove('is-on');
          c.setAttribute('aria-pressed', 'false');
        });
        chip.classList.add('is-on');
        chip.setAttribute('aria-pressed', 'true');
        state[key] = chip.dataset.value;
        render();
      });
    });
  });

  var nameEl = $('#fName'), phoneEl = $('#fPhone'), memoEl = $('#fMemo');
  var summaryEl = $('#summary'), smsBtn = $('#smsBtn');

  function buildMessage() {
    var lines = ['[먹어보시게 주문 문의]'];
    lines.push('· 품목: ' + state.product);
    lines.push('· 상태: ' + state.state);
    lines.push('· 중량: ' + state.weight);
    lines.push('· 수령: ' + state.receipt);
    var name = nameEl.value.trim();
    var phone = phoneEl.value.trim();
    var memo = memoEl.value.trim();
    if (name) lines.push('· 이름: ' + name);
    if (phone) lines.push('· 연락처: ' + phone);
    if (memo) lines.push('· 요청: ' + memo);
    lines.push('');
    lines.push('홈페이지에서 보냈습니다.');
    return lines.join('\n');
  }

  function render() {
    var msg = buildMessage();
    summaryEl.value = msg;
    smsBtn.setAttribute('href', 'sms:' + PHONE + '?body=' + encodeURIComponent(msg));
  }
  [nameEl, phoneEl, memoEl].forEach(function (el) { el.addEventListener('input', render); });
  render();

  $('#orderForm').addEventListener('submit', function (e) { e.preventDefault(); });

  /* copy */
  var copyBtn = $('#copyBtn'), toast = null;
  function showToast(text) {
    if (!toast) {
      toast = document.createElement('div');
      toast.style.cssText = 'position:fixed;left:50%;bottom:86px;transform:translate(-50%,8px);background:#1F1D1A;color:#F6F2EA;padding:11px 18px;font-size:13px;letter-spacing:.02em;z-index:300;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;border-radius:1px;max-width:86vw;text-align:center';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translate(-50%,0)';
    });
    clearTimeout(showToast.t);
    showToast.t = setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%,8px)';
    }, 1900);
  }
  copyBtn.addEventListener('click', function () {
    var text = summaryEl.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast('주문 내용을 복사했습니다'); },
        function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  });
  function fallbackCopy(text) {
    summaryEl.removeAttribute('readonly');
    summaryEl.select();
    summaryEl.setSelectionRange(0, 9999);
    try { document.execCommand('copy'); showToast('주문 내용을 복사했습니다'); }
    catch (err) { showToast('복사가 어려우면 내용을 길게 눌러 복사해 주세요'); }
    summaryEl.setAttribute('readonly', '');
    window.getSelection().removeAllRanges();
  }

  /* lineup CTA → order form */
  $$('[data-order-item]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.dataset.orderItem;
      var group = $('.chips[data-group="product"]');
      var target = null;
      $$('.chip', group).forEach(function (c) {
        var on = c.dataset.value === value;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) target = c;
      });
      state.product = value;
      render();
      document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (target) setTimeout(function () { target.focus(); }, 600);
    });
  });

  /* ---------- sticky cta ---------- */
  var sticky = $('#stickyCta');
  var hero = $('.hero');
  if ('IntersectionObserver' in window) {
    var heroIO = new IntersectionObserver(function (entries) {
      sticky.classList.toggle('is-visible', !entries[0].isIntersecting);
    }, { threshold: 0.06 });
    heroIO.observe(hero);
  }

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbClose = $('#lbClose');
  var lastFocus = null;
  $$('.zoomable').forEach(function (img) {
    img.addEventListener('click', function () {
      lastFocus = img;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    });
  });
  function closeLb() {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb();
  });

  /* ---------- misc ---------- */
  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
})();
