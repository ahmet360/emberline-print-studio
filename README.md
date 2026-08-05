# Emberline Print Co. — storefront + 3D design studio (showcase)

A design showcase of a custom-apparel storefront concept: a dark-maroon retail
site with a working demo cart, a 2D design canvas, a DTF gang-sheet builder
mock, and an in-house **3D design studio** where artwork is placed directly on
a spinning product.

Everything here is a **demo**. There is no backend: forms, carts, accounts and
orders live in your browser's localStorage and go nowhere. Nothing a visitor
enters is uploaded, sent, or processed anywhere.

## The brand is fictional — on purpose

**"Emberline Print Co." does not exist.** This site was designed and built for
a real print shop, and the fictional brand exists to protect that client's
information. The name, monogram, address, phone number, town, mall, domain,
review counts, reviewer names, customer designs and product photography in this
repository are all invented or replaced with original placeholder artwork.
Any resemblance to a real business is coincidental.

## Why parts of this repo are minified

The 3D design studio ([`js/studio.min.js`](js/studio.min.js)) ships **minified
only, by design**. The production version of the studio is a commercial product
of the agency that built this site. This showcase exists to show the experience
working — orbiting a live product, per-placement artwork, camera-to-zone
flights, method-aware flows — **not** to hand out a rebuildable kit.

On top of the minification, the demo deliberately substitutes the parts that
make the production studio work:

- **Simplified procedural geometry** instead of the production garment models.
- **Approximate placement zones** instead of the measured calibration tables.
- **No physical print-size system** (the inches-accurate sizing engine is absent).
- **No pricing engine, no checkout, no uploads** — artwork is limited to the
  bundled sample marks.

To be clear about scope: client-side code can always be read, and minification
does not make copying impossible. It raises the effort well above copy-paste,
and the license below covers the rest.

## Running it

It is a static site. Either open `index.html` directly, or serve the folder:

```
python -m http.server 8000
```

then visit `http://localhost:8000`. The 3D studio loads three.js from a CDN,
so it needs a network connection; without WebGL or a connection it falls back
to a notice pointing at the 2D design canvas.

## What's inside

```
index.html        landing page (self-contained styles + scripts)
pages/            products, 3D studio, design canvas, gallery, gang sheets,
                  about, contact, account, cart
css/              shared theme (styles.css), canvas, shop, friendly layers
js/               shared shell, demo data, demo cart/account, design canvas,
                  studio.min.js (minified by design, see above)
assets/           placeholder product art (SVG), demo artwork marks,
                  AI-generated poster and flat-lay imagery
```

Design system: dark maroon surfaces driven entirely by CSS custom properties,
`Bebas Neue` display type, `Bricolage Grotesque` body, `Space Grotesk` for
small uppercase labels.

## License

**All rights reserved.** This repository is published so the work can be seen,
not reused. No permission is granted to copy, modify, redistribute, or build
on any part of it — code, design, or artwork. See [LICENSE](LICENSE).
