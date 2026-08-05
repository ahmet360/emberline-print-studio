/* ============================================================
   EMBERLINE PRINT CO. — data.js  (showcase build, demo data only)
   The EPStore facade: the ONE place the UI asks for products/designs.
   Everything below is fictional demo data served from memory; there
   is no backend and nothing is fetched.

   Catalog is organized by decoration SERVICE (printing / embroidery /
   dtf). A product can belong to more than one service (a tee can be
   screen printed OR run as a DTF transfer), so each carries a
   `services` array. `category` nests under the active service.
   ============================================================ */
(function () {
  'use strict';

  var IMG = '../assets/products/';   // pages/* resolve assets one level up

  /* Shopify-shaped products. `handle`, `variants`, `priceRange`, `tags`,
     and `metafields` all map 1:1 onto Storefront API fields. `services`
     and `dimensions` live under metafields the way they would in Shopify.
     The trailing `builder` flag routes gang-sheet products to the builder
     page instead of the single-item design canvas. */
  var W = '#FFFFFF', K = '#0D0D0D', M = '#800000', NV = '#1B2A4A', GY = '#888888', SD = '#C2A882', OL = '#5A5A3C', RY = '#26428B';
  var TEE = ['S','M','L','XL','XXL'], TEEX = ['XS','S','M','L','XL','XXL'], OS = ['OS'];

  var PRODUCTS = [
    /* ---------- PRINTING — printed apparel & products ---------- */
    p('tee-oversized',  'Oversized Statement Tee',  'tshirts', 28, ['printing','dtf'],       { w: 13, h: 16 }, [K,W,SD,M],     TEE,  'tee-black.svg',       ['best-seller']),
    p('tee-heavy',      'Heavyweight Graphic Tee',  'tshirts', 30, ['printing','dtf'],       { w: 12, h: 16 }, [K,W,M,NV],     TEE,  'tee-maroon.svg',      []),
    p('tee-ringspun',   'Soft Ringspun Tee',        'tshirts', 24, ['printing','dtf'],       { w: 11, h: 13 }, [OL,W,K,SD],    TEE,  'tee-cream.svg',       ['best-seller']),
    p('tee-pocket',     'Garment-Dyed Pocket Tee',  'tshirts', 26, ['printing'],             { w: 4,  h: 4 },  [OL,SD,K,W],    TEE,  'tee-olive.svg',       []),
    p('tee-long',       'Long Sleeve Tee',          'tshirts', 30, ['printing','dtf'],       { w: 12, h: 14 }, [W,K,M],        ['S','M','L','XXL'], 'tee-sand.svg', []),
    p('hoodie-zip',     'Premium Zip Hoodie',       'hoodies', 58, ['printing','dtf'],       { w: 12, h: 15 }, [K,W,GY],       TEE,  'hoodie-black.svg',    ['best-seller']),
    p('hoodie-dyed',    'Garment-Dyed Pullover',    'hoodies', 50, ['printing','dtf'],       { w: 12, h: 14 }, [OL,K,SD],      TEE,  'hoodie-cream.svg',    ['new']),
    p('hoodie-fleece',  'Fleece Pullover Hoodie',   'hoodies', 48, ['printing','dtf','embroidery'], { w: 11, h: 13 }, [K,GY,M,NV], TEE, 'hoodie-maroon.svg', []),
    p('tumbler-steel',  '20oz Steel Tumbler',       'tumblers',26, ['printing'],             { w: 9,  h: 3.5 },[W,K,M,GY],     OS,   'tumbler-steel.svg',   []),
    p('tumbler-cooler', '12oz Can Cooler',          'tumblers',18, ['printing'],             { w: 4,  h: 4 },  [K,M],          OS,   'tumbler-maroon.svg',  []),
    p('tote-canvas',    'Canvas Tote Bag',          'totes',   19, ['printing','dtf'],       { w: 12, h: 14 }, [W,SD,K],       OS,   'tote-cream.svg',      []),
    p('tote-market',    'Zip Market Tote',          'totes',   24, ['printing','dtf'],       { w: 13, h: 15 }, [SD,K,NV],      OS,   'tote-sand.svg',       []),

    /* ---------- EMBROIDERY — stitched apparel, caps & patches ---------- */
    p('hoodie-emb-zip', 'Embroidered Zip Hoodie',   'hoodies', 62, ['embroidery'],           { w: 4,  h: 4 },  [K,NV,GY],      TEE,  'hoodie-black.svg',    ['best-seller']),
    p('hoodie-emb',     'Embroidered Hoodie',       'hoodies', 60, ['embroidery'],           { w: 4,  h: 4 },  [K,NV],         TEE,  'hoodie-maroon.svg',   []),
    p('jacket-wind',    'Embroidered Windbreaker',  'jackets', 64, ['embroidery'],           { w: 9,  h: 10 }, [K,NV],         TEE,  'jacket-navy.svg',     ['new']),
    p('jacket-fleece',  'Embroidered Fleece Jacket','jackets', 68, ['embroidery'],           { w: 4,  h: 4 },  [RY,K,GY],      TEEX, 'jacket-navy.svg',     []),
    p('polo-emb',       'Embroidered Polo',         'polos',   34, ['embroidery'],           { w: 4,  h: 4 },  [RY,W,K,NV],    TEE,  'polo-navy.svg',       ['best-seller']),
    p('cap-structured', 'Structured Cap',           'hats',    22, ['embroidery'],           { w: 4,  h: 2.5 },[K,M,GY,NV],    OS,   'cap-maroon.svg',      []),
    p('cap-dad',        'Dad Hat',                  'hats',    20, ['embroidery'],           { w: 4,  h: 2 },  [W,K,SD],       OS,   'cap-black.svg',       []),
    p('beanie-emb',     'Embroidered Beanie',       'hats',    26, ['embroidery'],           { w: 4,  h: 2 },  [K,M,GY],       OS,   'beanie-black.svg',    []),
    p('patch-crest',    'Custom Embroidered Patch', 'patches', 9,  ['embroidery'],           { w: 3.5,h: 3.5 },[],            ['2 in','3 in','4 in','5 in'], 'patch-crest.svg', ['best-seller']),
    p('patch-flag',     'Iron-On Patch, 5-Pack',    'patches', 24, ['embroidery'],           { w: 3,  h: 2 },  [],            ['3 in','4 in'], 'patch-crest.svg', []),

    /* ---------- DTF TRANSFERS — ready-to-press, by size + gang sheets ---------- */
    p('dtf-small',      'DTF Transfer, Small',      'transfers', 5,  ['dtf'],                { w: 4,  h: 4 },  [],            ['Up to 4 in'],  'transfer-sheet.svg', []),
    p('dtf-medium',     'DTF Transfer, Medium',     'transfers', 9,  ['dtf'],                { w: 8,  h: 8 },  [],            ['Up to 8 in'],  'transfer-sheet.svg', ['best-seller']),
    p('dtf-large',      'DTF Transfer, Large',      'transfers', 14, ['dtf'],                { w: 11, h: 14 }, [],            ['Up to 11 in'], 'transfer-sheet.svg', []),
    p('dtf-ready',      'Ready-to-Press Transfer',  'transfers', 12, ['dtf'],                { w: 10, h: 12 }, [],            ['Custom size'], 'transfer-sheet.svg', ['new']),
    pb('gang-22x24',    'DTF Gang Sheet, 22 x 24 in','gangsheets',28, ['dtf'],               { w: 22, h: 24 }, [],            ['22 x 24 in'],  'transfer-sheet.svg', ['best-seller']),
    pb('gang-22x60',    'DTF Gang Sheet, 22 x 60 in','gangsheets',55, ['dtf'],               { w: 22, h: 60 }, [],            ['22 x 60 in'],  'transfer-sheet.svg', []),
    pb('gang-22x120',   'DTF Gang Sheet, 22 x 120 in','gangsheets',99,['dtf'],               { w: 22, h: 120 },[],            ['22 x 120 in'], 'transfer-sheet.svg', [])
  ];

  /* Shop Designs (fictional demo designs, ready to "buy") */
  var DESIGNS = [
    d('design-ember',   'Ember Crest',        'T-Shirt',  'tshirts',  36, 'tee-maroon.svg',    'Bestseller'),
    d('design-meridian','Midnight Meridian',  'T-Shirt',  'tshirts',  34, 'tee-black.svg',     'New'),
    d('design-harbor',  'Harbor Lights',      'T-Shirt',  'tshirts',  34, 'tee-cream.svg',     null),
    d('design-static',  'Static Bloom',       'T-Shirt',  'tshirts',  32, 'tee-sand.svg',      'New'),
    d('design-wolf',    'Wolf Hour',          'T-Shirt',  'tshirts',  30, 'tee-olive.svg',     null),
    d('design-canyon',  'Copper Canyon',      'T-Shirt',  'tshirts',  38, 'tee-maroon.svg',    'Limited'),
    d('design-night',   'Night Shift',        'Hoodie',   'hoodies',  64, 'hoodie-black.svg',  'Bestseller'),
    d('design-fox',     'Foxglove Run',       'Hoodie',   'hoodies',  62, 'hoodie-maroon.svg', 'Limited'),
    d('design-summit',  'Sunrise Summit',     'Hoodie',   'hoodies',  50, 'hoodie-cream.svg',  null),
    d('design-relay',   'Valley Relay Team',  'Jacket',   'jackets',  64, 'jacket-navy.svg',   'New'),
    d('design-hilltop', 'Hilltop Hardware',   'Polo',     'polos',    34, 'polo-navy.svg',     null),
    d('design-trail',   'Trailhead Pocket',   'T-Shirt',  'tshirts',  26, 'tee-olive.svg',     'Limited')
  ];

  function p(id, title, category, price, services, dims, colors, sizes, img, tags) {
    return build(id, title, category, price, services, dims, colors, sizes, img, tags, false);
  }
  function pb(id, title, category, price, services, dims, colors, sizes, img, tags) {
    return build(id, title, category, price, services, dims, colors, sizes, img, tags, true);
  }
  function build(id, title, category, price, services, dims, colors, sizes, img, tags, builder) {
    return {
      id: id,
      handle: id,
      title: title,
      category: category,
      tags: tags,
      services: services,
      builder: !!builder,               // gang sheets route to the builder page
      dimensions: { width: dims.w, height: dims.h, unit: 'in' },
      available_colors: colors,
      available_sizes: sizes,
      base_price: price,
      priceRange: { minVariantPrice: { amount: String(price), currencyCode: 'USD' } },
      thumbnail_url: img ? IMG + img : null,
      // Shopify-style variants (size x color); handy once wired to real checkout
      variants: buildVariants(id, price, colors, sizes)
    };
  }
  function buildVariants(id, price, colors, sizes) {
    var out = [];
    var cs = (colors && colors.length) ? colors : [null];
    sizes.forEach(function (s) {
      cs.forEach(function (c) {
        var opts = [{ name: 'Size', value: s }];
        if (c) opts.push({ name: 'Color', value: c });
        out.push({ id: id + ':' + s + (c ? ':' + c : ''), price: { amount: String(price), currencyCode: 'USD' }, selectedOptions: opts, availableForSale: true });
      });
    });
    return out;
  }
  function d(id, title, type, category, price, img, tag) {
    return {
      id: id, handle: id, title: title, product_type: type, category: category,
      price: price, priceRange: { minVariantPrice: { amount: String(price), currencyCode: 'USD' } },
      thumbnail_url: img ? IMG + img : null, tag: tag
    };
  }

  /* Public facade. Async so the Storefront swap is invisible to callers. */
  window.EPStore = {
    getProducts: function () {
      return Promise.resolve(PRODUCTS.slice());
    },
    getProductsSync: function () { return PRODUCTS.slice(); },
    getDesigns: function () {
      return Promise.resolve(DESIGNS.slice());
    },
    getDesignsSync: function () { return DESIGNS.slice(); },
    findProduct: function (id) { return PRODUCTS.filter(function (x) { return x.id === id; })[0] || null; }
  };
})();
