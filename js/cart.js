/* ============================================================
   EMBERLINE PRINT CO. — cart.js
   A demo cart backed by localStorage only. Renders the nav count
   badge and a slide-in mini-drawer on every page, and powers
   pages/cart.html. Load after data.js on all pages.
   Nothing here talks to a server; no payment path exists.

   Line item shape:
     { lineId, productId, variantId, title, unitPrice, quantity,
       image, options:{color,size,service}, attributes:{designName,designPreview},
       kind:'product'|'design'|'custom' }
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'ep_cart';
  var listeners = [];

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function write(lines) {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); }
    catch (e) { /* quota (large design previews) — keep in-memory only */ }
    emit();
  }
  function emit() {
    var lines = read();
    listeners.forEach(function (cb) { try { cb(lines); } catch (e) {} });
    paintBadges();
    renderDrawer();
  }

  function uid() { return 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(n) ? 0 : 2); }

  var Cart = {
    get: read,
    count: function () { return read().reduce(function (s, l) { return s + l.quantity; }, 0); },
    subtotal: function () { return read().reduce(function (s, l) { return s + l.unitPrice * l.quantity; }, 0); },
    add: function (item, openAfter) {
      var lines = read();
      // merge identical product+options lines (custom design lines stay separate)
      var merge = item.kind !== 'design-custom' && item.kind !== 'custom';
      var hit = merge && lines.filter(function (l) {
        return l.productId === item.productId && l.kind === item.kind &&
          JSON.stringify(l.options || {}) === JSON.stringify(item.options || {});
      })[0];
      if (hit) { hit.quantity += (item.quantity || 1); }
      else {
        lines.push({
          lineId: uid(),
          productId: item.productId || '',
          variantId: item.variantId || '',
          title: item.title || 'Item',
          unitPrice: Number(item.unitPrice) || 0,
          quantity: item.quantity || 1,
          image: item.image || '',
          options: item.options || {},
          attributes: item.attributes || {},
          kind: item.kind || 'product'
        });
      }
      write(lines);
      if (openAfter !== false) openDrawer();
    },
    update: function (lineId, qty) {
      var lines = read();
      lines.forEach(function (l) { if (l.lineId === lineId) l.quantity = Math.max(1, qty); });
      write(lines);
    },
    remove: function (lineId) { write(read().filter(function (l) { return l.lineId !== lineId; })); },
    clear: function () { write([]); },
    onChange: function (cb) { listeners.push(cb); return function () { listeners = listeners.filter(function (x) { return x !== cb; }); }; },
    checkout: function () {
      go(pagePath('cart.html'));   // demo build: checkout is the cart page, nothing is charged
    },
    money: money
  };
  window.EPCart = Cart;

  /* ---------- path helper (works from root and /pages) ---------- */
  function inPages() { return /\/pages\//.test(location.pathname) || /(^|\/)pages\//.test(location.pathname); }
  function pagePath(file) { return inPages() ? file : 'pages/' + file; }
  function go(href) { if (window.EPNavigate) window.EPNavigate(href); else location.href = href; }

  /* ---------- nav count badges ---------- */
  function paintBadges() {
    var n = Cart.count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.classList.toggle('has', n > 0);
    });
  }

  /* ---------- slide-in mini drawer ---------- */
  var scrim, drawer, linesEl, subEl;
  function buildDrawer() {
    if (document.getElementById('epCartDrawer')) return;
    scrim = document.createElement('div');
    scrim.className = 'cart-scrim';
    scrim.id = 'epCartScrim';

    drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.id = 'epCartDrawer';
    drawer.setAttribute('aria-label', 'Cart');
    drawer.innerHTML =
      '<div class="cart-drawer__head"><h2>Your Cart</h2><button class="cart-drawer__close" type="button" aria-label="Close cart">&times;</button></div>' +
      '<div class="cart-lines" id="epCartLines"></div>' +
      '<div class="cart-drawer__foot">' +
        '<div class="cart-subtotal"><span class="k">Subtotal</span><span class="v" id="epCartSub">$0</span></div>' +
        '<div class="cart-foot-note">Taxes &amp; shipping calculated at checkout</div>' +
        '<button class="btn btn--primary" id="epCartCheckout" type="button">Checkout <span class="arr">&rarr;</span></button>' +
        '<a class="ghost" id="epCartView" href="#">View full cart <span class="arr">&rarr;</span></a>' +
      '</div>';

    document.body.appendChild(scrim);
    document.body.appendChild(drawer);
    linesEl = drawer.querySelector('#epCartLines');
    subEl = drawer.querySelector('#epCartSub');

    scrim.addEventListener('click', closeDrawer);
    drawer.querySelector('.cart-drawer__close').addEventListener('click', closeDrawer);
    drawer.querySelector('#epCartCheckout').addEventListener('click', function () { closeDrawer(); Cart.checkout(); });
    drawer.querySelector('#epCartView').addEventListener('click', function (e) { e.preventDefault(); go(pagePath('cart.html')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

    linesEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]'); if (!btn) return;
      var lineId = btn.getAttribute('data-line');
      var act = btn.getAttribute('data-act');
      var line = read().filter(function (l) { return l.lineId === lineId; })[0];
      if (act === 'inc') Cart.update(lineId, (line ? line.quantity : 1) + 1);
      else if (act === 'dec') Cart.update(lineId, (line ? line.quantity : 1) - 1);
      else if (act === 'rm') Cart.remove(lineId);
    });
  }

  function lineHTML(l) {
    var opts = [];
    if (l.options) { if (l.options.color) opts.push(l.options.color); if (l.options.size && l.options.size !== 'OS') opts.push(l.options.size); if (l.options.service) opts.push(l.options.service); }
    if (l.attributes && l.attributes.designName) opts.push('Art: ' + l.attributes.designName);
    var img = l.image
      ? '<div class="cart-line__img" style="background-image:url(\'' + l.image + '\')"></div>'
      : '<div class="cart-line__img"><span class="ph">' + esc(l.title) + '</span></div>';
    return '<div class="cart-line">' +
      img +
      '<div><div class="cart-line__name">' + esc(l.title) + '</div>' +
        (opts.length ? '<div class="cart-line__opts">' + esc(opts.join(' · ')) + '</div>' : '') +
        '<div class="cart-line__qty"><button type="button" data-act="dec" data-line="' + l.lineId + '" aria-label="Decrease">&minus;</button>' +
          '<span>' + l.quantity + '</span>' +
          '<button type="button" data-act="inc" data-line="' + l.lineId + '" aria-label="Increase">+</button></div>' +
      '</div>' +
      '<div><div class="cart-line__price">' + money(l.unitPrice * l.quantity) + '</div>' +
        '<button class="cart-line__remove" type="button" data-act="rm" data-line="' + l.lineId + '">Remove</button></div>' +
    '</div>';
  }

  function renderDrawer() {
    if (!linesEl) return;
    var lines = read();
    if (!lines.length) {
      linesEl.innerHTML = '<div class="cart-empty"><h3>Cart is Empty</h3><p>Add a product or a ready-made design to get started.</p><a class="btn btn--primary" href="' + pagePath('products.html') + '">Start an Order <span class="arr">&rarr;</span></a></div>';
    } else {
      linesEl.innerHTML = lines.map(lineHTML).join('');
    }
    if (subEl) subEl.textContent = money(Cart.subtotal());
  }

  function openDrawer() { buildDrawer(); renderDrawer(); scrim.classList.add('open'); drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDrawer() { if (!drawer) return; scrim.classList.remove('open'); drawer.classList.remove('open'); document.body.style.overflow = ''; }
  Cart.open = openDrawer;
  Cart.close = closeDrawer;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- full cart page (pages/cart.html) ---------- */
  function renderCartPage() {
    var linesEl2 = document.getElementById('cartPageLines');
    if (!linesEl2) return;
    var subEl2 = document.getElementById('cartPageSub');
    var totalEl2 = document.getElementById('cartPageTotal');
    var lines = read();
    if (!lines.length) {
      linesEl2.innerHTML = '<div class="cart-empty"><h3>Cart is Empty</h3><p>Add a product or a ready-made design to get started.</p><a class="btn btn--primary" href="products.html">Start an Order <span class="arr">&rarr;</span></a></div>';
    } else {
      linesEl2.innerHTML = lines.map(lineHTML).join('');
    }
    var sub = money(Cart.subtotal());
    if (subEl2) subEl2.textContent = sub;
    if (totalEl2) totalEl2.textContent = sub;
  }

  function placeDemoOrder() {
    var lines = read();
    if (!lines.length) return;
    // demo: turn each line into an order in the account history, then clear
    if (window.EPAccount) {
      lines.forEach(function (l) {
        EPAccount.addOrder({
          title: l.title, productId: l.productId, kind: l.kind,
          options: l.options, unitPrice: l.unitPrice, quantity: l.quantity,
          preview: (l.attributes && l.attributes.designPreview) || l.image || '',
          fileName: (l.attributes && l.attributes.designName) || '',
          status: 'Received'
        });
      });
    }
    Cart.clear();
    var grid = document.querySelector('.cart-page__grid');
    if (grid) {
      grid.innerHTML = '<div class="cart-empty" style="grid-column:1/-1"><h3>Order Placed &mdash; Thank You</h3><p>This is a demo, so no payment was taken and nothing was sent anywhere. Your order now shows in your account on this device.</p><a class="btn btn--primary" href="account.html">View My Orders <span class="arr">&rarr;</span></a></div>';
    }
  }

  function initCartPage() {
    var linesEl2 = document.getElementById('cartPageLines');
    if (!linesEl2) return;
    renderCartPage();
    linesEl2.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]'); if (!btn) return;
      var lineId = btn.getAttribute('data-line');
      var act = btn.getAttribute('data-act');
      var line = read().filter(function (l) { return l.lineId === lineId; })[0];
      if (act === 'inc') Cart.update(lineId, (line ? line.quantity : 1) + 1);
      else if (act === 'dec') Cart.update(lineId, (line ? line.quantity : 1) - 1);
      else if (act === 'rm') Cart.remove(lineId);
    });
    var co = document.getElementById('cartPageCheckout');
    if (co) co.addEventListener('click', placeDemoOrder);
    Cart.onChange(renderCartPage);
  }

  /* ---------- wire the nav cart button(s) ---------- */
  function init() {
    buildDrawer();
    paintBadges();
    renderDrawer();
    initCartPage();
    document.querySelectorAll('[data-cart-open]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); openDrawer(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
