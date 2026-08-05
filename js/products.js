/* ============================================================
   EMBERLINE PRINT CO. — products.js
   Renders the product grid, runs the SERVICE → category → size
   filters, and hands the chosen product to the Design Canvas (or, for
   gang sheets, to the Gang Sheet Builder page) via sessionStorage.

   Products are organized first by decoration SERVICE (Printing /
   Embroidery / DTF), then by product category. A product can belong to
   more than one service (a tee can be screen printed OR run as DTF), so
   each product carries a `services` array. The service is the top-level
   filter; categories nest under the active service. Each service and
   category gets a short identity blurb so browsing is obvious and rich.
   ============================================================ */
(function () {
  'use strict';

  var PRODUCTS = (window.EPStore && EPStore.getProductsSync) ? EPStore.getProductsSync() : [];

  /* Categories that carry apparel sizes (the XS–XXL size row appears only here). */
  var APPAREL = { tshirts: true, hoodies: true, polos: true, jackets: true };

  /* Canonical category order + labels, for the nested category strip. */
  var CAT_ORDER  = ['tshirts', 'hoodies', 'polos', 'jackets', 'hats', 'tumblers', 'totes', 'patches', 'transfers', 'gangsheets'];
  var CAT_LABELS = {
    tshirts: 'T-Shirts', hoodies: 'Hoodies & Crews', polos: 'Polos', jackets: 'Jackets',
    hats: 'Hats & Caps', tumblers: 'Drinkware', totes: 'Totes & Bags',
    patches: 'Patches', transfers: 'DTF Transfers', gangsheets: 'Gang Sheets'
  };
  var CAT_BLURB = {
    tshirts:  'Soft ringspun to heavyweight oversized. Front, back and sleeve placements.',
    hoodies:  'Pullovers, zips and crews in cozy weights. Clean prints or stitched.',
    polos:    'Corporate-ready polos finished with a stitched left-chest logo.',
    jackets:  'Windbreakers and fleece, embroidered for staff and teams.',
    hats:     'Structured caps, dad hats and beanies, stitched in house.',
    tumblers: 'Steel tumblers and can coolers wrapped with your mark.',
    totes:    'Canvas and market totes built to carry your brand around town.',
    patches:  'Custom embroidered patches you iron or heat-press onto anything.',
    transfers:'Ready-to-press transfers priced by size. Peel, press, wear.',
    gangsheets:'Pack many designs onto one sheet and save. Build it your way.'
  };

  var SERVICE_META = {
    printing:   { name: 'Printing',      blurb: 'Screen and DTF prints in bold, durable color across tees, hoodies, drinkware and totes for teams, schools and businesses.' },
    embroidery: { name: 'Embroidery',    blurb: 'Threaded logos on caps, polos, jackets and apparel, plus press-on custom patches. The premium, corporate-ready finish.' },
    dtf:        { name: 'DTF Transfers', blurb: 'Direct-to-film transfers with full-color detail and fine gradients. Ready-to-press by size, or pack a whole gang sheet.' }
  };

  var COLOR_NAMES = { '#FFFFFF': 'White', '#0D0D0D': 'Black', '#800000': 'Maroon', '#1B2A4A': 'Navy', '#888888': 'Grey', '#C2A882': 'Sand', '#5A5A3C': 'Olive', '#26428B': 'Royal' };

  /* ---------- State ---------- */
  var state = { service: 'printing', cat: 'all', sizes: [] };

  var grid    = document.getElementById('productGrid');
  var sizeRow = document.getElementById('sizeRow');
  var catRow  = document.getElementById('catFilter');
  var svcBar  = document.getElementById('serviceBar');
  var svcName = document.getElementById('svcIntroName');
  var svcBlurb= document.getElementById('svcIntroBlurb');
  var catBlurb= document.getElementById('catBlurb');
  if (!grid) return;

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function inService(p) { return p.services && p.services.indexOf(state.service) !== -1; }

  function matches(p) {
    if (!inService(p)) return false;
    if (state.cat !== 'all' && p.category !== state.cat) return false;
    if (state.sizes.length) {
      var hit = state.sizes.some(function (s) { return p.available_sizes.indexOf(s) !== -1; });
      if (!hit) return false;
    }
    return true;
  }

  function catsForService() {
    var present = {};
    PRODUCTS.forEach(function (p) { if (inService(p)) present[p.category] = true; });
    return CAT_ORDER.filter(function (c) { return present[c]; });
  }

  /* ---------- Card markup ----------
     Hover/focus reveals the design-canvas print-area motif (dashed frame +
     tag) AND the product's available color swatches, so shoppers preview
     variants before opening the canvas. Everything is CSS-driven on hover
     and keyboard focus (see shop.css .pcard-swatches / .pcard-prompt). */
  function cardHTML(p) {
    var isBuilder = !!p.builder;
    var media = p.thumbnail_url
      ? '<img src="' + esc(p.thumbnail_url) + '" alt="' + esc(p.title) + '" loading="lazy">'
      : '<div class="pcard-ph">' + esc(p.title) + '</div>';

    var promptTag, promptCue;
    if (isBuilder)                      { promptTag = 'Gang Sheet Builder'; promptCue = 'Build Yours &rarr;'; }
    else if (p.category === 'transfers'){ promptTag = 'Ready to Press';      promptCue = 'Order This &rarr;'; }
    else if (state.service === 'embroidery') { promptTag = 'Your Logo, Stitched'; promptCue = 'Customize This &rarr;'; }
    else                                { promptTag = 'Your Design Here';     promptCue = 'Customize This &rarr;'; }

    var colors = p.available_colors || [];
    var swatches = colors.length
      ? '<div class="pcard-swatches" aria-hidden="true">' +
          colors.slice(0, 6).map(function (hex) {
            return '<span class="pcard-swatch" style="background:' + esc(hex) + '" title="' + esc(COLOR_NAMES[hex] || hex) + '"></span>';
          }).join('') +
          (colors.length > 6 ? '<span class="pcard-swatch-more">+' + (colors.length - 6) + '</span>' : '') +
        '</div>'
      : '';

    var meta = colors.length
      ? colors.length + (colors.length === 1 ? ' color' : ' colors')
      : (p.available_sizes && p.available_sizes[0] ? esc(p.available_sizes[0]) : 'Full color');

    return '' +
      '<button class="pcard" type="button" data-id="' + esc(p.id) + '">' +
        '<div class="pcard-img">' +
          media +
          '<div class="pcard-prompt" aria-hidden="true">' +
            '<span class="pcard-prompt-tag">' + promptTag + '</span>' +
            '<span class="pcard-prompt-cue">' + promptCue + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="pcard-strip">' +
          '<div class="pcard-name">' + esc(p.title) + '</div>' +
          '<div class="pcard-meta">' + meta + '</div>' +
          swatches +
          '<div class="pcard-price">From $' + p.base_price + '</div>' +
        '</div>' +
      '</button>';
  }

  function render() {
    var list = PRODUCTS.filter(matches);
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><h3>Nothing Here Yet.</h3><p>Check back soon or try a different filter.</p></div>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
  }

  function renderCats() {
    if (!catRow) return;
    var cats = catsForService();
    var html = '<button class="filter-tab' + (state.cat === 'all' ? ' active' : '') + '" type="button" data-cat="all">All</button>';
    cats.forEach(function (c) {
      html += '<button class="filter-tab' + (state.cat === c ? ' active' : '') + '" type="button" data-cat="' + c + '">' + CAT_LABELS[c] + '</button>';
    });
    catRow.innerHTML = html;
  }

  function syncBlurb() {
    if (!catBlurb) return;
    if (state.cat === 'all') {
      catBlurb.textContent = (SERVICE_META[state.service] || {}).blurb || '';
    } else {
      catBlurb.textContent = CAT_BLURB[state.cat] || '';
    }
  }

  function syncSizeRow() {
    if (!sizeRow) return;
    var show = !!APPAREL[state.cat];
    sizeRow.classList.toggle('show', show);
    if (!show && state.sizes.length) {
      state.sizes = [];
      sizeRow.querySelectorAll('.size-pill').forEach(function (b) { b.classList.remove('active'); });
    }
  }

  /* ---------- Service selector (top-level) ---------- */
  function setService(svc) {
    state.service = svc;
    state.cat = 'all';
    state.sizes = [];
    if (sizeRow) sizeRow.querySelectorAll('.size-pill').forEach(function (b) { b.classList.remove('active'); });

    if (svcBar) {
      svcBar.querySelectorAll('.service-card').forEach(function (c) {
        var on = c.getAttribute('data-service') === svc;
        c.classList.toggle('active', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }
    document.body.classList.toggle('svc-emb', svc === 'embroidery');
    document.body.classList.toggle('svc-dtf', svc === 'dtf');

    var meta = SERVICE_META[svc];
    if (svcName && meta)  svcName.textContent = meta.name;
    if (svcBlurb && meta) svcBlurb.textContent = meta.blurb;

    renderCats();
    syncBlurb();
    syncSizeRow();
    render();
  }

  if (svcBar) {
    svcBar.addEventListener('click', function (e) {
      var card = e.target.closest('.service-card');
      if (!card) return;
      var svc = card.getAttribute('data-service');
      if (svc && svc !== state.service) setService(svc);
    });
  }

  /* ---------- Category tabs (nested under the active service) ---------- */
  if (catRow) {
    catRow.addEventListener('click', function (e) {
      var tab = e.target.closest('.filter-tab');
      if (!tab) return;
      catRow.querySelectorAll('.filter-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');
      state.cat = tab.getAttribute('data-cat');
      if (state.cat === 'all') {
        state.sizes = [];
        if (sizeRow) sizeRow.querySelectorAll('.size-pill').forEach(function (b) { b.classList.remove('active'); });
      }
      syncBlurb();
      syncSizeRow();
      render();
    });
  }

  /* ---------- Size pills (multi-select) ---------- */
  if (sizeRow) {
    sizeRow.addEventListener('click', function (e) {
      var pill = e.target.closest('.size-pill');
      if (!pill) return;
      var size = pill.getAttribute('data-size');
      var idx = state.sizes.indexOf(size);
      if (idx === -1) { state.sizes.push(size); pill.classList.add('active'); }
      else { state.sizes.splice(idx, 1); pill.classList.remove('active'); }
      render();
    });
  }

  /* ---------- Card click -> stash product -> go to canvas / builder ---------- */
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.pcard');
    if (!card) return;
    var product = PRODUCTS.filter(function (p) { return p.id === card.getAttribute('data-id'); })[0];
    if (!product) return;
    try { sessionStorage.setItem('selectedProduct', JSON.stringify(product)); } catch (err) {}
    var dest = product.builder ? 'gangsheet.html' : 'design.html';
    if (window.EPNavigate) window.EPNavigate(dest);
    else window.location.href = dest;
  });

  /* ---------- Init (honors ?service= and ?cat= from marquee / deep links) ---------- */
  (function initFromQuery() {
    var svc = null, cat = null;
    try {
      var q = new URLSearchParams(window.location.search);
      svc = q.get('service');
      cat = q.get('cat');
    } catch (e) {}
    if (svc && SERVICE_META[svc]) state.service = svc;
    setService(state.service);
    if (cat && catsForService().indexOf(cat) !== -1) {
      state.cat = cat;
      renderCats();
      syncBlurb();
      syncSizeRow();
      render();
    }
  })();
})();
