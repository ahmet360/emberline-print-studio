/* ============================================================
   EMBERLINE PRINT CO. — account.js
   Demo customer account + order history on localStorage, shaped to
   swap to Shopify Customer Accounts later. Two roles:
     1. A tiny API (EPAccount) used site-wide, e.g. design.js records an
        order (with its saved design preview) on submit.
     2. The pages/account.html controller: login, then render past
        orders with the linked product, chosen options and design preview.
   ============================================================ */
(function () {
  'use strict';

  var CUST_KEY = 'ep_customer';
  var ORD_KEY = 'ep_orders';

  function readCustomer() { try { return JSON.parse(localStorage.getItem(CUST_KEY) || 'null'); } catch (e) { return null; } }
  function readOrders() { try { return JSON.parse(localStorage.getItem(ORD_KEY) || '[]'); } catch (e) { return []; } }
  function writeOrders(list) { try { localStorage.setItem(ORD_KEY, JSON.stringify(list)); } catch (e) {} }

  var Account = {
    current: readCustomer,
    isLoggedIn: function () { return !!readCustomer(); },
    login: function (email, name) {
      var c = { email: String(email || '').trim().toLowerCase(), name: (name || '').trim() || String(email || '').split('@')[0], since: Date.now() };
      try { localStorage.setItem(CUST_KEY, JSON.stringify(c)); } catch (e) {}
      return c;
    },
    logout: function () { try { localStorage.removeItem(CUST_KEY); } catch (e) {} },
    /* order: { title, productId, kind, options, unitPrice, quantity,
                preview (data URL/thumb), fileName, status } */
    addOrder: function (order) {
      var cust = readCustomer();
      var list = readOrders();
      var rec = {
        id: 'EP-' + Date.now().toString(36).toUpperCase(),
        email: cust ? cust.email : (order.email || 'guest'),
        placedAt: new Date().toISOString(),
        status: order.status || 'Received',
        title: order.title || 'Custom Order',
        productId: order.productId || '',
        kind: order.kind || 'custom',
        options: order.options || {},
        unitPrice: Number(order.unitPrice) || 0,
        quantity: order.quantity || 1,
        preview: order.preview || '',
        fileName: order.fileName || ''
      };
      list.unshift(rec);
      writeOrders(list);
      return rec;
    },
    ordersFor: function (email) {
      var list = readOrders();
      if (!email) return list;
      email = String(email).toLowerCase();
      return list.filter(function (o) { return o.email === email; });
    }
  };
  window.EPAccount = Account;

  /* ============================================================
     pages/account.html controller (only runs if its DOM is present)
     ============================================================ */
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(Number.isInteger(n) ? 0 : 2); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function statusClass(s) {
    s = (s || '').toLowerCase();
    if (s.indexOf('review') !== -1) return 'review';
    if (s.indexOf('production') !== -1 || s.indexOf('print') !== -1) return 'production';
    return '';
  }

  function orderHTML(o) {
    var opts = [];
    if (o.options) { if (o.options.color) opts.push('Color: ' + o.options.color); if (o.options.size && o.options.size !== 'OS') opts.push('Size: ' + o.options.size); if (o.options.service) opts.push(o.options.service); }
    var when = new Date(o.placedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    var preview = o.preview
      ? '<div class="order-card__preview" style="background-image:url(\'' + o.preview + '\')"></div>'
      : '<div class="order-card__preview"><span class="ph">No preview</span></div>';
    return '<article class="order-card">' +
      preview +
      '<div class="order-card__body">' +
        '<h3>' + esc(o.title) + '</h3>' +
        '<div class="order-card__meta">' + esc(o.id) + ' · ' + when + '</div>' +
        (opts.length ? '<div class="order-card__opts">' + esc(opts.join('  ·  ')) + ' · Qty ' + o.quantity + '</div>' : '<div class="order-card__opts">Qty ' + o.quantity + '</div>') +
        (o.fileName ? '<div class="order-card__file">&#128206; ' + esc(o.fileName) + '</div>' : '') +
      '</div>' +
      '<div class="order-card__side">' +
        '<span class="order-status ' + statusClass(o.status) + '">' + esc(o.status) + '</span>' +
        '<span class="order-card__price">' + money(o.unitPrice * o.quantity) + '</span>' +
      '</div>' +
    '</article>';
  }

  function initPage() {
    var root = document.getElementById('accountRoot');
    if (!root) return;
    var loginWrap = document.getElementById('acctLogin');
    var dashWrap = document.getElementById('acctDash');
    var form = document.getElementById('acctLoginForm');
    var ordersEl = document.getElementById('acctOrders');
    var whoName = document.getElementById('acctWhoName');
    var whoEmail = document.getElementById('acctWhoEmail');
    var logoutBtn = document.getElementById('acctLogout');

    function paint() {
      var cust = readCustomer();
      if (!cust) { loginWrap.style.display = ''; dashWrap.style.display = 'none'; return; }
      loginWrap.style.display = 'none';
      dashWrap.style.display = '';
      whoName.textContent = cust.name || 'Your Account';
      whoEmail.textContent = cust.email;
      var orders = Account.ordersFor(cust.email);
      if (!orders.length) {
        ordersEl.innerHTML = '<div class="cart-empty"><h3>No Orders Yet</h3><p>Your custom orders and their saved designs will show up here.</p><a class="btn btn--primary" href="products.html">Start an Order <span class="arr">&rarr;</span></a></div>';
      } else {
        ordersEl.innerHTML = orders.map(orderHTML).join('');
      }
    }

    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('acctEmail').value;
      var name = document.getElementById('acctName') ? document.getElementById('acctName').value : '';
      if (!email) return;
      Account.login(email, name);
      paint();
    });
    if (logoutBtn) logoutBtn.addEventListener('click', function () { Account.logout(); paint(); });

    paint();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPage);
  else initPage();
})();
