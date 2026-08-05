/* ============================================================
   EMBERLINE PRINT CO. — app.js (shared)
   Nav active state · page-fade transitions · top loader · mobile menu.
   Loaded by products.html, design.html, gallery.html.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav active state ----------
     Match the current document filename to a nav link's data-route. */
  function currentPageKey() {
    var file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index.html') return 'home';
    if (file.indexOf('products') === 0) return 'products';
    if (file.indexOf('design') === 0) return 'design';
    if (file.indexOf('gallery') === 0) return 'gallery';
    if (file.indexOf('gangsheet') === 0) return 'gangsheet';
    if (file.indexOf('about') === 0) return 'about';
    if (file.indexOf('contact') === 0) return 'contact';
    if (file.indexOf('account') === 0) return 'account';
    if (file.indexOf('cart') === 0) return 'cart';
    return 'home';
  }
  function markActiveNav() {
    var key = currentPageKey();
    document.querySelectorAll('[data-route]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === key);
      if (a.getAttribute('data-route') === key) a.setAttribute('aria-current', 'page');
    });
  }

  /* ---------- Top loader bar ---------- */
  function getLoader() {
    var el = document.querySelector('.top-loader');
    if (!el) {
      el = document.createElement('div');
      el.className = 'top-loader';
      document.body.appendChild(el);
    }
    return el;
  }
  function runLoader() {
    var el = getLoader();
    el.classList.remove('run');
    // force reflow so the animation restarts each time
    void el.offsetWidth;
    el.classList.add('run');
  }

  /* ---------- Page-fade transitions ---------- */
  function ensureFadeVeil() {
    if (!document.querySelector('.page-fade')) {
      var v = document.createElement('div');
      v.className = 'page-fade';
      document.body.insertBefore(v, document.body.firstChild);
    }
  }

  function isInternalPageLink(a) {
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return false;            // same-page anchor
    if (/^(mailto:|tel:|javascript:)/i.test(href)) return false;
    var url;
    try { url = new URL(a.href, window.location.href); } catch (e) { return false; }
    if (url.origin !== window.location.origin) return false;       // external
    // Different document = a real page navigation (ignore pure hash changes).
    return url.pathname !== window.location.pathname;
  }

  function navigateWithFade(href) {
    runLoader();                                  // PRD §7: loader on every navigation
    if (reduceMotion) { window.location.href = href; return; }
    document.body.classList.add('page-leaving');  // veil fades to #1A0A0A over 200ms
    window.setTimeout(function () { window.location.href = href; }, 300);
  }

  function wireLinkTransitions() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a) return;
      if (!isInternalPageLink(a)) return;
      e.preventDefault();
      navigateWithFade(a.href);
    });
  }

  /* ---------- Mobile menu (hamburger overlay) ---------- */
  function wireMobileMenu() {
    var burger = document.getElementById('burger');
    var overlay = document.getElementById('overlay');
    if (!burger || !overlay) return;
    function toggle(open) {
      overlay.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    burger.addEventListener('click', function () { toggle(!overlay.classList.contains('open')); });
    overlay.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { toggle(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* ---------- Scroll reveals (shared motion pass) ----------
     Any element with .reveal fades/rises in once. Gated by reduced-motion
     via CSS (styles.css forces .reveal visible under prefers-reduced-motion). */
  function wireReveals() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Init ---------- */
  function init() {
    ensureFadeVeil();
    markActiveNav();
    wireMobileMenu();
    wireLinkTransitions();
    wireReveals();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Restore on back/forward cache so the veil never stays opaque.
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('page-leaving');
  });

  // Expose helpers for page scripts (card clicks set sessionStorage, then navigate).
  window.EPLoader = runLoader;
  window.EPNavigate = navigateWithFade;
})();
