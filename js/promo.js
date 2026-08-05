/* ============================================================
   EMBERLINE PRINT CO. — promo.js (public announcement banner)
   Reads the owner-set site config (localStorage key
   ep_site_config_v1; the owner admin page that writes it is not
   part of this showcase build) and mounts the announcement strip
   above the fixed nav on every page that loads it. Standalone by
   design: no shared imports, tolerant read that never throws.
   Auto-mounts on load EXCEPT when the page opts out with
   <body data-promo-preview-only>.
   Dismiss ("×") hides the strip for the session only
   (sessionStorage key ep_promo_dismissed).
   ============================================================ */
(function () {
  'use strict';

  var CONFIG_KEY  = 'ep_site_config_v1';
  var DISMISS_KEY = 'ep_promo_dismissed';
  var STYLE_ID    = 'epPromoStyles';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Tolerant config read (never throws) ---------- */
  function readConfig() {
    var cfg = {
      banner:   { enabled: false, text: '' },
      discount: { enabled: false, code: '', percent: 0 },
      updated_at: null
    };
    try {
      var raw = window.localStorage.getItem(CONFIG_KEY);
      if (!raw) return cfg;
      var data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        if (data.banner && typeof data.banner === 'object') {
          cfg.banner.enabled = !!data.banner.enabled;
          if (typeof data.banner.text === 'string') cfg.banner.text = data.banner.text;
        }
        if (data.discount && typeof data.discount === 'object') {
          cfg.discount.enabled = !!data.discount.enabled;
          if (typeof data.discount.code === 'string') cfg.discount.code = data.discount.code;
          var pct = Math.floor(Number(data.discount.percent));
          if (isFinite(pct)) cfg.discount.percent = pct;
        }
        if (typeof data.updated_at === 'string') cfg.updated_at = data.updated_at;
      }
    } catch (e) { /* corrupt JSON or blocked storage: defaults win */ }
    return cfg;
  }

  function hasContent(cfg) {
    return !!((cfg.banner.enabled && cfg.banner.text.trim()) ||
              (cfg.discount.enabled && cfg.discount.code.trim()));
  }

  /* ---------- Injected styles (theme tokens only; no stylesheet edits).
     The fixed strip sits ABOVE the fixed nav (nav z-index 100, top 0,
     height 74px): body.has-promo pushes the nav down 40px and pads the
     page so nothing hides underneath. The nav's hide-on-scroll transform
     tucks it behind the strip, which is fine at z-index 101. ---------- */
  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = '' +
      '.ep-promo{position:fixed;top:0;left:0;right:0;z-index:101;height:40px;' +
        'background:var(--mid);border-bottom:1px solid var(--line);' +
        'display:flex;align-items:center;justify-content:center;padding:0 52px}' +
      '.ep-promo-body{min-width:0;display:flex;justify-content:center}' +
      '.ep-promo-line{display:inline-flex;align-items:center;gap:10px;min-width:0;max-width:100%;' +
        "font-family:'Space Grotesk',monospace;font-weight:500;font-size:11px;" +
        'letter-spacing:2px;text-transform:uppercase;color:var(--white);white-space:nowrap}' +
      '.ep-promo-text{overflow:hidden;text-overflow:ellipsis}' +
      '.ep-promo-sep{color:var(--rose);flex:none}' +
      '.ep-promo-deal{display:inline-flex;align-items:center;gap:8px;flex:none}' +
      '.ep-promo-chip{background:var(--sandstone);color:var(--ink-sand);' +
        "font-family:'Space Grotesk',monospace;font-weight:500;font-size:10px;" +
        'letter-spacing:2px;text-transform:uppercase;padding:3px 8px;border-radius:0}' +
      '.ep-promo-close{position:absolute;right:10px;top:50%;margin-top:-16px;width:32px;height:32px;' +
        "font-family:'Space Grotesk',monospace;font-size:16px;line-height:1;color:var(--off);" +
        'transition:color .25s var(--ease)}' +
      '.ep-promo-close:hover{color:var(--white)}' +
      'body.has-promo .nav{top:40px}' +
      'body.has-promo{padding-top:40px}';
    var el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  /* ---------- Shared renderer (production strip + admin preview).
     Fills containerEl with the strip's inner line only — no fixed
     positioning — and returns true when there is something to show.
     All owner-entered text goes through esc(); never raw HTML. ---------- */
  function renderInto(containerEl, cfg) {
    if (!containerEl) return false;
    ensureStyles();
    cfg = cfg || readConfig();
    if (!hasContent(cfg)) { containerEl.innerHTML = ''; return false; }

    var bits = [];
    if (cfg.banner.enabled && cfg.banner.text.trim()) {
      bits.push('<span class="ep-promo-text">' + esc(cfg.banner.text.trim()) + '</span>');
    }
    if (cfg.discount.enabled && cfg.discount.code.trim()) {
      var deal = '<span class="ep-promo-chip">' + esc(cfg.discount.code.trim().toUpperCase()) + '</span>';
      if (cfg.discount.percent >= 1 && cfg.discount.percent <= 90) {
        deal += '<span class="ep-promo-off">&middot; ' + cfg.discount.percent + '% off</span>';
      }
      if (bits.length) bits.push('<span class="ep-promo-sep" aria-hidden="true">&middot;</span>');
      bits.push('<span class="ep-promo-deal">' + deal + '</span>');
    }
    containerEl.innerHTML = '<span class="ep-promo-line">' + bits.join('') + '</span>';
    return true;
  }

  /* ---------- Session dismiss ---------- */
  function isDismissed() {
    try { return window.sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }
  function rememberDismissed() {
    try { window.sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
  }

  function unmount() {
    var strip = document.getElementById('epPromo');
    if (strip && strip.parentNode) strip.parentNode.removeChild(strip);
    document.body.classList.remove('has-promo');
  }

  /* ---------- Auto-mount ---------- */
  function mount() {
    if (document.body.hasAttribute('data-promo-preview-only')) return;
    if (isDismissed()) return;
    var cfg = readConfig();
    if (!hasContent(cfg)) return;

    ensureStyles();
    var strip = document.createElement('div');
    strip.className = 'ep-promo';
    strip.id = 'epPromo';
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Announcement');

    var body = document.createElement('div');
    body.className = 'ep-promo-body';
    strip.appendChild(body);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'ep-promo-close';
    close.setAttribute('aria-label', 'Dismiss announcement');
    close.innerHTML = '&times;';
    close.addEventListener('click', function () { rememberDismissed(); unmount(); });
    strip.appendChild(close);

    renderInto(body, cfg);
    document.body.insertBefore(strip, document.body.firstChild);
    document.body.classList.add('has-promo');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  // Expose for the admin live preview (and future pages).
  window.EPPromo = { read: readConfig, render: renderInto };
})();
