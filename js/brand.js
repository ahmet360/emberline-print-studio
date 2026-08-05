/* ============================================================
   EMBERLINE PRINT CO. — brand.js
   SINGLE SOURCE OF TRUTH for the brand wordmark + tagline.

   "Emberline Print Co." is a FICTIONAL demo brand. Change the three
   fields in BRAND below once and every [data-brand*] node on every
   page (nav + footer wordmark) updates from this single edit.

   Loaded by index.html and every pages/*.html. The literal text left in
   the HTML is only a no-JS fallback; this file overwrites it on load.
   ============================================================ */
(function () {
  'use strict';

  var BRAND = {
    name:    'Emberline Print Co.',   // fictional demo brand
    short:   'EP',               // monogram / favicon mark
    tagline: 'Custom Apparel'    // small uppercase wordmark sub-label
  };

  window.EP_BRAND = BRAND;

  function setAll(sel, value) {
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = value;
  }

  function apply() {
    setAll('[data-brand]', BRAND.name);
    setAll('[data-brand-short]', BRAND.short);
    setAll('[data-brand-tagline]', BRAND.tagline);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
