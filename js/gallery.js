/* ============================================================
   EMBERLINE PRINT CO. — gallery.js
   Owner Gallery: render design cards, filter tabs, side drawer,
   add-to-cart -> console.log cart item object.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Owner designs now come from the shared EPStore data layer ----------
     (js/data.js) — same shape this gallery already used. */
  var DESIGNS = (window.EPStore && EPStore.getDesignsSync) ? EPStore.getDesignsSync() : [];

  // drawer placeholder options (not in the V1 data shape; come from Shopify later)
  var DEFAULT_COLORS = ['#FFFFFF', '#0D0D0D', '#800000', '#1B2A4A', '#888888'];
  var DEFAULT_SIZES  = ['S', 'M', 'L', 'XL', 'XXL'];
  var COLOR_NAMES = { '#FFFFFF': 'White', '#0D0D0D': 'Black', '#800000': 'Maroon', '#1B2A4A': 'Navy', '#888888': 'Grey', '#C2A882': 'Sand' };

  var state = { filter: 'all' };
  var drawerState = { design: null, color: DEFAULT_COLORS[0], size: DEFAULT_SIZES[0], qty: 1 };

  var grid    = document.getElementById('designGrid');
  var filters = document.getElementById('galleryFilter');
  if (!grid) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function matches(d) {
    var f = state.filter;
    if (f === 'all') return true;
    if (f === 'new') return d.tag === 'New';
    if (f === 'bestsellers') return d.tag === 'Bestseller';
    return d.category === f;
  }

  function cardHTML(d) {
    var badge = d.tag ? '<span class="tag-badge">' + esc(d.tag) + '</span>' : '';
    var media = d.thumbnail_url
      ? '<img src="' + esc(d.thumbnail_url) + '" alt="' + esc(d.title) + '" loading="lazy">'
      : '<div class="pcard-ph">' + esc(d.title) + '</div>';
    return '' +
      '<button class="pcard" type="button" data-id="' + esc(d.id) + '">' +
        '<div class="pcard-img">' +
          media +
          badge +
          '<div class="pcard-hoverlabel">Buy This &rarr;</div>' +
        '</div>' +
        '<div class="pcard-strip">' +
          '<div class="pcard-name">' + esc(d.title) + '</div>' +
          '<div class="pcard-meta">' + esc(d.product_type) + ' · Available in ' + DEFAULT_COLORS.length + ' colors</div>' +
          '<div class="pcard-price">$' + d.price + '</div>' +
        '</div>' +
      '</button>';
  }

  function render() {
    var list = DESIGNS.filter(matches);
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state"><h3>Nothing Here Yet.</h3><p>Check back soon or try a different filter.</p></div>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
  }

  /* ---------- Filter tabs ---------- */
  filters.addEventListener('click', function (e) {
    var tab = e.target.closest('.filter-tab'); if (!tab) return;
    filters.querySelectorAll('.filter-tab').forEach(function (t) { t.classList.remove('active'); });
    tab.classList.add('active');
    state.filter = tab.getAttribute('data-filter');
    render();
  });

  /* ---------- Side drawer ---------- */
  var scrim      = document.getElementById('drawerScrim');
  var drawer     = document.getElementById('drawer');
  var dClose     = document.getElementById('drawerClose');
  var dTitle     = document.getElementById('drawerTitle');
  var dType      = document.getElementById('drawerType');
  var dPrice     = document.getElementById('drawerPrice');
  var dTag       = document.getElementById('drawerTag');
  var dImgPh     = document.getElementById('drawerImgPh');
  var dImgWrap   = drawer.querySelector('.drawer-img');
  var dColors    = document.getElementById('drawerColors');
  var dSizes     = document.getElementById('drawerSizes');
  var dQty       = document.getElementById('drawerQty');

  function buildSwatches() {
    dColors.innerHTML = DEFAULT_COLORS.map(function (hex, i) {
      return '<button type="button" class="swatch' + (i === 0 ? ' active' : '') + '" style="background:' + hex + '" data-color="' + hex + '" aria-label="' + (COLOR_NAMES[hex] || hex) + '"></button>';
    }).join('');
    dSizes.innerHTML = DEFAULT_SIZES.map(function (s, i) {
      return '<button type="button" class="opt-pill' + (i === 0 ? ' active' : '') + '" data-size="' + s + '">' + s + '</button>';
    }).join('');
  }

  function openDrawer(design) {
    drawerState = { design: design, color: DEFAULT_COLORS[0], size: DEFAULT_SIZES[0], qty: 1 };
    dTitle.textContent = design.title;
    dType.textContent  = design.product_type + ' · Available in ' + DEFAULT_COLORS.length + ' colors';
    dPrice.textContent = '$' + design.price;
    dTag.innerHTML     = design.tag ? '<span class="pill">' + esc(design.tag) + '</span>' : '';
    dImgPh.textContent = design.title;
    if (dImgWrap) {
      var oldPhoto = dImgWrap.querySelector('img.drawer-photo');
      if (oldPhoto) oldPhoto.parentNode.removeChild(oldPhoto);
      if (design.thumbnail_url) {
        var photo = document.createElement('img');
        photo.className = 'drawer-photo';
        photo.src = design.thumbnail_url;
        photo.alt = design.title;
        dImgWrap.appendChild(photo);
      }
    }
    dQty.value = 1;
    buildSwatches();
    scrim.classList.add('open');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (window.EPLoader) window.EPLoader();
    dClose.focus();
  }
  function closeDrawer() {
    scrim.classList.remove('open');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.pcard'); if (!card) return;
    var design = DESIGNS.filter(function (d) { return d.id === card.getAttribute('data-id'); })[0];
    if (design) openDrawer(design);
  });

  scrim.addEventListener('click', closeDrawer);
  dClose.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(); });

  dColors.addEventListener('click', function (e) {
    var b = e.target.closest('.swatch'); if (!b) return;
    dColors.querySelectorAll('.swatch').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    drawerState.color = b.getAttribute('data-color');
  });
  dSizes.addEventListener('click', function (e) {
    var b = e.target.closest('.opt-pill'); if (!b) return;
    dSizes.querySelectorAll('.opt-pill').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    drawerState.size = b.getAttribute('data-size');
  });
  dQty.addEventListener('input', function () {
    var v = parseInt(dQty.value, 10);
    if (isNaN(v) || v < 1) v = 1;
    drawerState.qty = v;
  });

  /* ---------- Add to cart (into the real EPCart) ---------- */
  document.getElementById('addToCart').addEventListener('click', function () {
    if (!drawerState.design) return;
    var d = drawerState.design;
    if (window.EPCart) {
      EPCart.add({
        productId: d.id,
        title: d.title,
        unitPrice: d.price,
        quantity: drawerState.qty,
        image: d.thumbnail_url,
        options: { color: COLOR_NAMES[drawerState.color] || drawerState.color, size: drawerState.size },
        kind: 'design'
      });
      closeDrawer();
    } else {
      console.log('Emberline Print Co. — added to cart:', d.title);
    }
  });

  /* ---------- Init ---------- */
  render();
})();
