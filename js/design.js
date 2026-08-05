/* ============================================================
   EMBERLINE PRINT CO. — design.js  (showcase build)
   Design Canvas: silhouette render + recolor, DEMO artwork
   placement (drag/scale/align within the print area), live order
   summary, submit -> demo cart + success state.

   Showcase note: this build ships with a fixed set of sample
   artworks and no upload path of any kind. Nothing a visitor
   supplies is read or processed.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Inline SVG silhouettes.
     Embedded so the canvas works over file:// and http:// without a fetch. ---------- */
  var SILHOUETTES = {
    tshirt:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M74,40 C80,52 120,52 126,40 L150,48 L180,84 L158,104 L146,90 L146,164 L54,164 L54,90 L42,104 L20,84 L50,48 Z"/>' +
      '<path fill="none" stroke="#3D0000" stroke-width="1.5" d="M74,42 C82,58 118,58 126,42"/></svg>',
    hoodie:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M62,46 C62,22 138,22 138,46 L150,52 L180,88 L158,108 L146,94 L146,168 L54,168 L54,94 L42,108 L20,88 L50,52 Z"/>' +
      '<path fill="none" stroke="#3D0000" stroke-width="1.5" d="M72,44 C84,70 116,70 128,44"/>' +
      '<line x1="92" y1="60" x2="92" y2="92" stroke="#3D0000" stroke-width="1.5"/><line x1="108" y1="60" x2="108" y2="92" stroke="#3D0000" stroke-width="1.5"/>' +
      '<path fill="none" stroke="#3D0000" stroke-width="1.5" d="M78,122 L122,122 L118,150 L82,150 Z"/></svg>',
    hat:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M44,116 C44,62 156,62 156,116 Z"/>' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M48,116 C72,144 132,144 156,116 C150,110 54,110 48,116 Z"/>' +
      '<circle cx="100" cy="66" r="4" fill="#3D0000"/><path fill="none" stroke="#3D0000" stroke-width="1.5" d="M100,70 L100,116"/></svg>',
    tumbler:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M68,32 L132,32 L130,46 L70,46 Z"/>' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M72,48 L128,48 L136,156 C136,168 64,168 64,156 Z"/>' +
      '<line x1="72" y1="64" x2="128" y2="64" stroke="#3D0000" stroke-width="1.5"/></svg>',
    tote:
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="silhouette" fill="#2A0A0A" stroke="#3D0000" stroke-width="2" stroke-linejoin="round" d="M52,68 L148,68 L158,172 L42,172 Z"/>' +
      '<path fill="none" stroke="#3D0000" stroke-width="2.5" d="M72,68 C72,40 96,40 96,68"/>' +
      '<path fill="none" stroke="#3D0000" stroke-width="2.5" d="M104,68 C104,40 128,40 128,68"/></svg>'
  };

  // category -> silhouette key + print-area geometry (% of the square stage) + display label
  var TYPES = {
    tshirts:    { svg: 'tshirt',  label: 'T-Shirt',  area: { left: 35, top: 40, width: 30, height: 30 } },
    hoodies:    { svg: 'hoodie',  label: 'Hoodie',   area: { left: 36, top: 38, width: 28, height: 24 } },
    hats:       { svg: 'hat',     label: 'Hat',      area: { left: 38, top: 36, width: 24, height: 16 } },
    tumblers:   { svg: 'tumbler', label: 'Tumbler',  area: { left: 38, top: 36, width: 24, height: 34 } },
    totes:      { svg: 'tote',    label: 'Tote Bag', area: { left: 35, top: 45, width: 30, height: 28 } },
    polos:      { svg: 'tshirt',  label: 'Polo',     area: { left: 35, top: 40, width: 26, height: 26 } },
    jackets:    { svg: 'hoodie',  label: 'Jacket',   area: { left: 36, top: 38, width: 28, height: 24 } },
    patches:    { svg: 'tshirt',  label: 'Patch',    area: { left: 36, top: 40, width: 28, height: 28 } },
    transfers:  { svg: 'tshirt',  label: 'Transfer', area: { left: 35, top: 40, width: 30, height: 30 } },
    embroidery: { svg: 'hat',     label: 'Embroidery', area: { left: 38, top: 36, width: 24, height: 16 } }
  };

  var COLOR_NAMES = {
    '#FFFFFF': 'White', '#0D0D0D': 'Black', '#800000': 'Maroon',
    '#1B2A4A': 'Navy', '#888888': 'Grey', '#C2A882': 'Sand', '#3D0000': 'Maroon'
  };

  /* ---------- Elements ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var layout    = $('designLayout');
  var noProduct = $('noProduct');
  var stage     = $('stage');
  var mockup    = $('mockup');
  var printArea = $('printArea');
  var paLabel   = $('paLabel');

  /* ---------- No product? Show the prompt and stop. ---------- */
  var product = null;
  try { product = JSON.parse(sessionStorage.getItem('selectedProduct') || 'null'); } catch (e) { product = null; }

  if (!product || !product.id) {
    if (layout) layout.style.display = 'none';
    if (noProduct) noProduct.style.display = 'grid';
    var st = $('submitBtnTop'); if (st) st.style.display = 'none';
    var bt = $('barTitle'); if (bt) bt.textContent = 'Custom Order';
    return;
  }
  if (noProduct) noProduct.style.display = 'none';

  var type = TYPES[product.category] || TYPES.tshirts;

  /* ---------- State ---------- */
  var current = {
    color: (product.available_colors && product.available_colors[0]) || '#FFFFFF',
    size:  (product.available_sizes && product.available_sizes[0]) || 'OS',
    qty:   1,
    notes: '',
    hasArt: false
  };
  var ART = { dx: 0, dy: 0, scale: 1, align: 'center', el: null };

  /* ---------- Render silhouette ---------- */
  mockup.innerHTML = SILHOUETTES[type.svg] || SILHOUETTES.tshirt;
  function paintSilhouette() {
    mockup.querySelectorAll('.silhouette').forEach(function (n) { n.setAttribute('fill', current.color); });
  }
  paintSilhouette();

  // position print area
  printArea.style.left   = type.area.left + '%';
  printArea.style.top    = type.area.top + '%';
  printArea.style.width  = type.area.width + '%';
  printArea.style.height = type.area.height + '%';

  // labels
  var d = product.dimensions || { width: 12, height: 14, unit: 'in' };
  paLabel.textContent = 'PRINT AREA · ' + d.width + ' × ' + d.height + ' ' + (d.unit || 'in');
  $('barTitle').textContent = 'Custom ' + type.label;
  $('prodName').textContent = product.title;

  /* ---------- Color swatches ---------- */
  var swatchWrap = $('colorSwatches');
  (product.available_colors || []).forEach(function (hex, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch' + (i === 0 ? ' active' : '');
    b.style.background = hex;
    b.setAttribute('data-color', hex);
    b.setAttribute('aria-label', COLOR_NAMES[hex.toUpperCase()] || hex);
    swatchWrap.appendChild(b);
  });
  swatchWrap.addEventListener('click', function (e) {
    var b = e.target.closest('.swatch'); if (!b) return;
    swatchWrap.querySelectorAll('.swatch').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    current.color = b.getAttribute('data-color');
    paintSilhouette();
    updateSummary();
  });

  /* ---------- Size pills ---------- */
  var sizeWrap = $('sizePills');
  (product.available_sizes || ['OS']).forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt-pill' + (i === 0 ? ' active' : '');
    b.textContent = s;
    b.setAttribute('data-size', s);
    sizeWrap.appendChild(b);
  });
  sizeWrap.addEventListener('click', function (e) {
    var b = e.target.closest('.opt-pill'); if (!b) return;
    sizeWrap.querySelectorAll('.opt-pill').forEach(function (s) { s.classList.remove('active'); });
    b.classList.add('active');
    current.size = b.getAttribute('data-size');
    updateSummary();
  });

  /* ---------- Quantity ---------- */
  var qtyInput = $('qty');
  qtyInput.addEventListener('input', function () {
    var v = parseInt(qtyInput.value, 10);
    if (isNaN(v) || v < 1) v = 1;
    current.qty = v;
    updateSummary();
  });
  qtyInput.addEventListener('blur', function () {
    if (parseInt(qtyInput.value, 10) >= 1) return;
    qtyInput.value = current.qty;
  });

  /* ---------- Order summary ---------- */
  function colorName() { return COLOR_NAMES[String(current.color).toUpperCase()] || current.color; }
  function updateSummary() {
    $('sumProduct').textContent = product.title;
    $('sumColor').textContent   = colorName();
    $('sumSize').textContent    = current.size;
    $('sumQty').textContent     = current.qty;
    $('sumPrice').textContent   = 'From $' + (product.base_price * current.qty);
  }
  updateSummary();

  /* ---------- Art transform helpers ---------- */
  function applyTransform() {
    if (!ART.el) return;
    ART.el.style.transform =
      'translate(-50%,-50%) translate(' + ART.dx + 'px,' + ART.dy + 'px) scale(' + ART.scale + ')';
  }
  function clampOffsets() {
    var pa = printArea.getBoundingClientRect();
    ART.dx = Math.max(-pa.width / 2, Math.min(pa.width / 2, ART.dx));
    ART.dy = Math.max(-pa.height / 2, Math.min(pa.height / 2, ART.dy));
  }
  function setAlign(where) {
    ART.align = where;
    document.querySelectorAll('.align-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-align') === where);
    });
    if (!ART.el) return;
    var pa = printArea.getBoundingClientRect();
    var aw = ART.el.getBoundingClientRect().width;
    if (where === 'left')       ART.dx = -(pa.width - aw) / 2;
    else if (where === 'right') ART.dx =  (pa.width - aw) / 2;
    else                        ART.dx = 0;
    clampOffsets();
    applyTransform();
  }

  /* ---------- Drag within print area ---------- */
  var drag = { on: false, sx: 0, sy: 0, odx: 0, ody: 0 };
  function bindDrag(el) {
    el.addEventListener('pointerdown', function (e) {
      drag.on = true; drag.sx = e.clientX; drag.sy = e.clientY; drag.odx = ART.dx; drag.ody = ART.dy;
      el.classList.add('dragging');
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag.on) return;
      ART.dx = drag.odx + (e.clientX - drag.sx);
      ART.dy = drag.ody + (e.clientY - drag.sy);
      clampOffsets();
      applyTransform();
    });
    function up() { drag.on = false; el.classList.remove('dragging'); }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  /* ---------- Demo artwork picker (no upload path in this build) ---------- */
  var artPick = $('artPick');
  var thumb = $('thumbPreview');

  function placeArt(src, name) {
    if (ART.el && ART.el.parentNode) ART.el.parentNode.removeChild(ART.el);
    var el = document.createElement('img');
    el.className = 'art';
    el.alt = 'Selected demo artwork';
    el.src = src;
    el.style.width = '70%';
    printArea.appendChild(el);
    ART.el = el;
    ART.dx = 0; ART.dy = 0; ART.scale = 1; ART.align = 'center';
    printArea.classList.add('has-art');
    bindDrag(el);

    var doLayout = function () { setAlign('center'); applyTransform(); };
    if (!el.complete) el.addEventListener('load', doLayout, { once: true });
    else doLayout();

    // controls reflect the selection
    $('scale').value = 100;
    $('scaleVal').textContent = '100%';
    current.hasArt = true;
    current.artName = name;
    current.artSrc = src;
    enableSubmit(true);

    // thumbnail preview
    var tp = $('tpImg');
    tp.style.backgroundImage = 'url("' + src + '")';
    tp.textContent = '';
    $('tpName').textContent = name;
    thumb.classList.add('show');
  }

  if (artPick) {
    artPick.addEventListener('click', function (e) {
      var b = e.target.closest('.art-pick'); if (!b) return;
      artPick.querySelectorAll('.art-pick').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      placeArt(b.getAttribute('data-art'), b.getAttribute('data-name'));
    });
  }

  /* ---------- Remove art ---------- */
  $('removeArt').addEventListener('click', function (e) {
    e.preventDefault();
    resetArt();
  });
  function resetArt() {
    if (ART.el && ART.el.parentNode) ART.el.parentNode.removeChild(ART.el);
    ART.el = null; ART.dx = 0; ART.dy = 0; ART.scale = 1; ART.align = 'center';
    printArea.classList.remove('has-art');
    current.hasArt = false;
    current.artName = ''; current.artSrc = '';
    enableSubmit(false);
    thumb.classList.remove('show');
    $('tpImg').style.backgroundImage = 'none';
    $('tpName').textContent = '';
    if (artPick) artPick.querySelectorAll('.art-pick').forEach(function (x) { x.classList.remove('active'); });
    $('scale').value = 100; $('scaleVal').textContent = '100%';
    document.querySelectorAll('.align-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-align') === 'center');
    });
  }

  /* ---------- Scale slider ---------- */
  var scale = $('scale');
  scale.addEventListener('input', function () {
    ART.scale = parseInt(scale.value, 10) / 100;
    $('scaleVal').textContent = scale.value + '%';
    clampOffsets();
    applyTransform();
  });

  /* ---------- Align buttons ---------- */
  document.querySelectorAll('.align-btn').forEach(function (b) {
    b.addEventListener('click', function () { if (current.hasArt) setAlign(b.getAttribute('data-align')); });
  });

  /* ---------- Notes + counter ---------- */
  var notes = $('notes');
  notes.addEventListener('input', function () {
    if (notes.value.length > 300) notes.value = notes.value.slice(0, 300);
    current.notes = notes.value;
    $('charCount').textContent = notes.value.length + ' / 300';
  });

  /* ---------- Submit ---------- */
  var submitBtn = $('submitBtn');
  var submitTop = $('submitBtnTop');
  function enableSubmit(on) {
    [submitBtn, submitTop].forEach(function (b) { if (b) b.classList.toggle('is-disabled', !on); });
  }
  enableSubmit(false);

  function submit() {
    if (!current.hasArt) return;
    if (window.EPLoader) window.EPLoader();
    var line = {
      productId: product.id,
      title: 'Custom ' + type.label,
      unitPrice: product.base_price,
      quantity: current.qty,
      image: current.artSrc || product.thumbnail_url || '',
      options: { color: colorName(), size: current.size, service: 'Custom print' },
      attributes: { designName: current.artName || '', designPreview: current.artSrc || '' },
      kind: 'design-custom'
    };
    if (window.EPCart) EPCart.add(line, false);   // adds to cart + badge, keeps drawer closed
    console.log('Emberline Print Co. — demo order submitted:', line);
    showSuccess();
  }
  if (submitBtn) submitBtn.addEventListener('click', submit);
  if (submitTop) submitTop.addEventListener('click', submit);

  /* ---------- Success / reset ---------- */
  function showSuccess() {
    document.querySelectorAll('#controls .ctrl-section, #controls .submit-wrap').forEach(function (n) { n.style.display = 'none'; });
    $('successState').classList.add('show');
    if (submitTop) submitTop.classList.add('is-disabled');
    $('controls').scrollTop = 0;
  }
  $('newOrder').addEventListener('click', function (e) {
    e.preventDefault();
    $('successState').classList.remove('show');
    document.querySelectorAll('#controls .ctrl-section, #controls .submit-wrap').forEach(function (n) { n.style.display = ''; });
    // reset everything to defaults
    resetArt();
    notes.value = ''; current.notes = ''; $('charCount').textContent = '0 / 300';
    qtyInput.value = 1; current.qty = 1;
    swatchWrap.querySelectorAll('.swatch').forEach(function (s, i) { s.classList.toggle('active', i === 0); });
    current.color = (product.available_colors && product.available_colors[0]) || '#FFFFFF';
    paintSilhouette();
    sizeWrap.querySelectorAll('.opt-pill').forEach(function (s, i) { s.classList.toggle('active', i === 0); });
    current.size = (product.available_sizes && product.available_sizes[0]) || 'OS';
    updateSummary();
    if (submitTop) submitTop.classList.remove('is-disabled');
    enableSubmit(false);
    $('controls').scrollTop = 0;
  });

  /* keep art clamped on resize */
  window.addEventListener('resize', function () { if (ART.el) { clampOffsets(); applyTransform(); } });
})();
