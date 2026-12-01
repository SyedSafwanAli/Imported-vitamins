# Imported Vitamins redesign: handoff notes

This answers the review "Imported Vitamins redesign: fixes before handoff" (1 December 2026). The design is a static HTML/CSS/JS prototype in `frontend/`, and Vercel serves that folder.

- **Design tokens and breakpoints:** [design-tokens.md](design-tokens.md)
- **Screenshots** of every page at phone (390 px) and desktop (1440 px), including the sale, bundle, empty and out-of-stock states: [screens/](screens/)
- **Code:** this repository. Images and fonts are in `frontend/assets/`.

## Status of each point

| # | Point | Status | Where |
|---|---|---|---|
| 1 | One phone number | Done. `0333-2750875` is removed everywhere. Header "Call us", mobile menu, footer, contact page and every `tel:` link now use **0302-2012526** (`tel:+923022012526`). WhatsApp stays `wa.me/923022012526`. | `assets/js/app.js`, `contact.html` |
| 2 | Offer popup later and lighter | Done. It opens after **30 s** or when the visitor scrolls past **half the page**, once per 7 days. It never opens on product, checkout or thank-you pages, or while the cart drawer is open. It closes with ✕ (44 px), a tap outside, or Esc. On phones it is a bottom sheet (max 72% of the screen, no photo), not full screen. Exit intent was removed. | `app.js` (offer popup), `handoff.css` |
| 3 | One H1 per page | Done. The home page has one H1 (first hero slide). The other slides use `<h2 class="hero-t">` with the same look. Every other page has exactly one H1. | `index.html` |
| 4 | Alt text | Done. No image is missing `alt`. Product images use the product name: cards, cart lines, checkout lines, mega-menu products, promo boards and gallery thumbnails. `alt=""` is kept on purpose only for icons that sit next to their own text label (category icons, trust icons, badges). | `app.js`, `index.html`, `checkout.html`, `product.js` |
| 5 | Real product photos only | Checked, see "Image sources" below. No AI-generated product or label image is used on the site. AI-made images that were not in use (`img/gen`, `img/editorial`, `img/cutouts`) were moved out of the site to `data/unused-frontend-images/`. **Please confirm** the four "Real products, real routines" photos and the hero banners (see below). | — |
| 6 | Footer policy links | Done. They link to the current live pages: `/shipping-policy/`, `/refund-and-exchange-policy/`, `/privacy-policy-2/`, `/terms-of-services/`. Swap in new URLs if they change. No return or exchange period is written anywhere. | `app.js` (footer) |
| 7 | "Halal certified range" | Changed to **"Halal · As printed on the label"** on the home page and the product page, until a certificate can be shown. "Sole distributor" and "Official distributor" stay. | `index.html`, `product.js` |
| 8 | Offers higher | Done. The "Discounts & bundles" boards (Up to 70% off, Buy together, save more) now come right after the trust bar, above Best sellers. | `index.html` |
| 9 | Categories on phones | Done. 8 smaller tiles (4 per row), with a "View all categories" button that opens the rest. | `home.js`, `handoff.css` |
| 10 | Contrast | Done. Product cards are white with a thin border. Muted text is `#545D52` (6.9:1). Sale red is darkened to `#C8372C` (5.2:1). | `handoff.css`, all CSS |
| 11 | Fonts | Done. **Poppins** for all body and UI text, and **Antonio** as the only display font. Both are self-hosted `.woff2` with `font-display: swap` and the two key files preloaded. Dharma Gothic, Manrope, Inter, the serif and the script font are removed, and there are no Google Fonts requests. | `assets/fonts/`, `fonts.css` |
| 12 | Mobile hero | Done. On a 390 px phone the headline, the offer line and "Shop now" are on the first screen. Slides stop while a finger is on them and resume about 4 s after the finger lifts. Dots have 44 px tap areas. | `home.js`, `handoff.css` |
| 13 | Product card states | Done. One template (`window.ivCard`) shows: the sale badge with the real %; "From Rs X" when there are several expiry options; an offer chip "70% off · Exp Dec 2026"; the Bundle badge; and out of stock (greyed, labelled, sorted last). | `app.js`, `handoff.css`, screens 02, 03 |
| 14 | Mobile bottom bar | Done. The product sticky bar sits above the bottom navigation, and the cart drawer covers it. A ready `.wa-float` class keeps your WhatsApp float button above both. See screens 09 to 11. | `handoff.css` |
| 15 | Speed | Done. Product images use WebP with `srcset` (300/600 px), fixed width and height, and lazy loading below the first screen. Every `<img>` on every page now has `width` and `height`, and small thumbnails (reel product tiles, checkout summary) use the 300 px file. Instagram reels: a short, light preview clip (8 s, about 300 KB) plays muted only while it is on screen, at the owner's request; the full video loads only on tap, and nothing plays with sound until tapped. Visitors with Save-Data on see a poster only. Measured locally on a 390 px phone: first load is about 0.9 MB on the home page and 0.65 MB on the shop and product pages. | `make-thumbs.py`, `home.js`, `checkout.html` |
| 16 | Touch and keyboard | Done. Tap targets are at least 44 × 44 px: header menu, logo, search button and field, desktop menu and top links, hero "Shop now" and arrows, section "View all" links, tabs, Add to cart, cart close, quantity and Remove, breadcrumbs, footer links and social icons, popup ✕, reel buttons, chips. Checked by script on all 7 pages at 390 and 1440 px. The only exceptions are the 9 hero dots (30 × 44 so all fit on a 390 px phone) and links inside running text. There is a visible 2.5 px focus outline on every link, button and field. | `handoff.css` |
| 17 | Source, images, fonts | This repository. See "Image sources" for rights. | — |
| 18 | Tokens | [design-tokens.md](design-tokens.md) | — |
| 19 | Screens | [screens/](screens/): 15 views × phone and desktop. | — |

## Image sources (for point 5 and 17)

| Images | Source | Rights |
|---|---|---|
| Product photos (`assets/products/`) | The live importedvitamins.com store | The store's own images |
| Bundle images | Made from the store's own single product photos, placed side by side (`tools/compose-bundles.py`); labels untouched | The store's own images |
| Hero banners (`assets/img/banners/clean/`) | The live store's banners; only the baked-in text was removed and is now HTML text | The store's own images. **Please confirm** that the bottle labels in them are real product photos. |
| "Real products, real routines" and the popup photo (`assets/img/live/life-*.webp`) | The live store | The store's own images. We zoomed in: the labels read correctly (B-12 1000 mcg, Zinc 50 mg, Fish Oil 1200 mg, Hair Skin & Nails 3,000 mcg). We cannot tell from the file whether a photo was retouched or AI-made, so **please confirm** with whoever made them. |
| Category icons, Halal, Made in USA and sole-distributor badges | The live store | The store's own images |
| Instagram reels | The store's own Instagram videos (supplied by the owner) | The store's own content |
| Showcase image | The store's real product photos on an empty studio backdrop made with an AI tool (the backdrop has no products or labels) | Backdrop generated for this project |
| 3D icons (`assets/img/icons3d/`) | Generated with an AI tool for this project (cash, truck, shield, WhatsApp; no labels) | Generated for this project |
| Fonts | Poppins, Antonio (Google Fonts) | SIL Open Font License 1.1; free for web use (`assets/fonts/OFL-*.txt`) |

## Notes for the WordPress build

- **Product card data:** `ivCard(p)` needs `price`, `was`, `stock`, `bundle`, `img`, `title`, `strength`, `count`, `form`, plus, for products with expiry options, `vars: [{id, label, price, was, stock}]`, where `label` is "Expiry 31 March 2027" or "Long expiry". The card shows the cheapest option in stock as "From Rs X", and the chip shows that option's discount and expiry month.
- **Lists:** `ivStockFirst(list)` puts out-of-stock products last.
- **Popup:** in the prototype the number is saved in the browser only; send it to your WhatsApp list. `?popup=1` forces the popup for previews.
- **WhatsApp float:** give your button the class `wa-float` and it is placed above the bottom navigation and the sticky buy bar.
- **Reviews:** the reviews section shows the 14 real reviews from the live site. In the prototype, submitted reviews are saved in the browser only; in WooCommerce they should go in as pending reviews.
