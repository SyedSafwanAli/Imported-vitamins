# Homepage full redesign v6 (Codex): built on the approved brand system

Follow `data/briefs/design-system-v1.md` exactly: logo colours (Olive #627F3A, Deep Olive #3E5424, Leaf #82A040, Lime #9DBA47, Leaf Mist #F2F6EA), Manrope only, no script fonts, minimal and premium (seed.com and pk.iherb.com level). The site UI is green and white; only banners are colourful. It must NOT look like a local seller site.

Another Codex job is creating 3D icons right now at `frontend/assets/img/icons3d/<name>.webp` with names: cat-heart, cat-bones, cat-immune, cat-beauty, cat-hair, cat-women, cat-men, cat-prenatal, cat-energy, cat-sleep, cat-brain, cat-eye, trust-official, trust-cod, trust-delivery, trust-exchange, trust-whatsapp. Reference them by those paths: `<img>` with width and height, plus a graceful fallback (a soft Leaf Mist circle) if a file is missing. Do NOT create or edit `frontend/brand.html`, `brand.css` or anything in `icons3d/`.

## Owner's latest complaints (fix all)
- Product cards look bad (screenshot attached): cramped, repeated "NATURE'S BOUNTY" line, dark heavy buttons, messy names.
- Carousels are unprofessional: **a native horizontal scrollbar is visible**. Never show scrollbars. Use scroll-snap with the scrollbar hidden (`scrollbar-width:none` and `::-webkit-scrollbar{display:none}`), plus clean round arrow buttons (left and right of the rail on desktop, or top-right next to the section title) and optional thin progress dots. Swipe on mobile, peeking the next card.
- Hero carousel controls ("Previous / Pause / Next" pills) are confusing. Use minimal controls: thin dots or a progress bar at the bottom, round arrows that appear on hover on desktop, swipe on mobile. Autoplay pauses on hover, focus and touch and stops after any interaction. Arrows and dots get `aria-label`s.

## Rebuild
1. **Header (app.js):** white, clean. Logo left, wide rounded search, right side WhatsApp, Call and Cart (icon + visible label, cart count). A thin announcement bar above in Deep Olive with ONE static centred message that rotates by fade every 4 s (no marquee): "Official Nature's Bounty distributor in Pakistan", "Free delivery all over Pakistan · Cash on Delivery", "15-day exchange on sealed items". Category nav row below. Mobile: compact header plus the fixed bottom nav (Home, Shop, Search, Cart, WhatsApp; icon + label), restyled to match.
2. **Hero banners:** one per product, colourful per its palette, consistent template: soft gradient colour field; product on the right; left: small eyebrow "Nature's Bounty", headline = product title (Manrope 800), one factual line (strength · count · form), price + old price + "-10%", one primary button "Shop now" and a text link "Add to cart". Products: Biotin 10,000 mcg (Amber), Fish Oil 1,200 mg (Ocean), Vitamin D3 5,000 IU (Sun), Advanced Magnesium Glycinate 360 mg (Lavender), Hair, Skin & Nails 3,000 mcg (Rose), Vitamin B-12 1,000 mcg (Teal, the owner's lifestyle photo `frontend/assets/img/live/life-b12.webp` in a rounded panel), Zinc 50 mg (Citrus, lifestyle photo `life-zinc.webp`), Salmon Oil bundle (Coral).
   - Studio product photos are white-background webps in `frontend/assets/products/`. Show them **without cutting them out**: either inside a large white rounded "product stage" card with a soft shadow, or with `mix-blend-mode:multiply` on a light area (make sure no ancestor creates a stacking context that breaks the blend). Never redraw a bottle.
   - You MAY generate colourful abstract background art per palette with your image tool (no bottles, no text), WebP under 120 KB, in `frontend/assets/img/banners/`.
   - Desktop height about 520 px; mobile: text, then product, then dots; no overlaps.
3. **Trust strip:** 5 items with the 3D trust icons, label and one-line detail, on white with hairline dividers (not a dark green bar).
4. **Shop by category:** 12 categories with the 3D category icons on Leaf Mist rounded tiles, label under each. 6 per row on desktop, a 4-column grid or swipe row on mobile.
5. **Product rails** ("Best selling" / "New arrivals" tabs, then "Bundles & offers"): new card design.
   - Card: white, 20 px radius, hairline border, hover lift. Image tile on Leaf Mist with the product photo (`mix-blend-mode:multiply`), discount pill top-left ("-10%", Clay Red text on a light background), "Bundle" pill top-right when relevant.
   - Body: product **`title`** field (new clean short name in IV_PRODUCTS; use it instead of `name`), max 2 lines; one muted line "strength · count form"; expiry chip only if known; price row (bold price, struck old price).
   - Button: full-width **outline** "Add to cart" in Olive that fills on hover (not a heavy dark block); out of stock = disabled "Sold out".
   - Do not repeat the brand line on every card. Update `ivCard` in app.js so shop and product pages get the same card.
6. **Official distributor section:** clean two-column block on Leaf Mist: headline, short paragraph, 4 check points, the sole-distributor badge image `frontend/assets/img/live/sole-distributor-badge.webp`, and a placeholder card for the certificate.
7. **Promo banners:** a 2-up row (not a carousel on desktop; swipe on mobile) using `frontend/assets/img/live/banner-special-discounts-desktop.webp` and `banner-new-arrivals-desktop.webp` (mobile variants exist) with rounded corners, plus an HTML COD banner "Receive first, then pay". The finished banners are wide, so pick a layout that does not crop their baked-in text badly (e.g. stack full-width on desktop or use object-fit:contain on a matching background colour).
8. **How ordering works** (4 steps, simple numbered line icons) → **Wellness blog** (3 cards, real posts in IV_BLOG) → **Footer** in Deep Olive with logo on white, 4 columns, disclaimer.

## Rules
- Replace `frontend/index.html` and `frontend/assets/css/home.css`. Restyle the shared parts in `frontend/assets/css/style.css` and `app.js` (header, footer, bottom nav, card, cart drawer) to the new system. Keep all `iv*` functions working, the cart validation and the accessible drawer. Other pages must keep working.
- No medical claims, no reviews or stars, no "No.1". Vanilla JS and CSS, fast: lazy images, width and height on images, no layout shift, `fetchpriority="high"` only on the first hero image.
- Verify at 1440 px and 390 px: no horizontal overflow, **no visible scrollbars in carousels**, no overlaps, no console errors.

Print a summary at the end.
