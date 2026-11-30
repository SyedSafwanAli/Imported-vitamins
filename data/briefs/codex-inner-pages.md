# Redesign the inner pages to match the approved homepage (Codex)

The homepage (`frontend/index.html`, `assets/css/home.css`) and the shared header, footer, product card (`.pcard`) and cart drawer (`assets/js/app.js`, `assets/css/style.css`) are APPROVED. Do not change them. Bring these pages into the same design system: `shop.html`, `product.html`, `checkout.html`, `thank-you.html`, `contact.html`. Current screenshots are in `data/review/pages-before/`.

## Design system (copy it from the homepage)
- Fonts: `assets/css/fonts.css` (display headings = `var(--font-display)`, uppercase; UI = `var(--font-ui)`). No Fraunces, Cormorant or Plus Jakarta anywhere (remove leftovers like the "Related products" serif heading and the "You may also like" eyebrow).
- Colours: brand green #627F3A / #3E5424, footer #232323, light green #F2F6EA, card image tile #F4F5F1, text #1C1C1C, muted #6B7466, sale red #E2483D. No muddy dark greens (#25331A, #1E2716 and so on).
- Section headers like the homepage `.section-head` (bold display title left, small pill link right, thin divider).
- Buttons: primary = #627F3A pill, white text; secondary = white pill with a #D7DDD2 border and green text. Same radius and height everywhere.
- Product cards: always `window.ivCard` (do not restyle the card).

## Page by page
1. **shop.html**: big display title + count; category filter chips as clean pills (active = green); toolbar (In stock only, Sort) as tidy pills or selects; 4-column grid of `ivCard` (2 on mobile); empty state with a WhatsApp button. Optional left sidebar is not needed.
2. **product.html** (most important):
   - Gallery: large image on the #F4F5F1 tile (no border box), thumbnails if more than one image.
   - Right column: brand eyebrow, title using the product `title` field (not the ALL-CAPS old name), "strength · count form" line, price row (price, struck old price, red "Save Rs X (Y%)" pill), stock dot.
   - Qty pill stepper + primary "Add to cart" in one row; secondary "Buy now (Cash on Delivery)"; WhatsApp button in WhatsApp green.
   - Trust row of 3 small items with the 3D icons (`assets/img/icons3d/trust-cod.webp`, `trust-delivery.webp`, `trust-official.webp`): Cash on Delivery, Free delivery 2-4 working days, Official Nature's Bounty distributor. **Do NOT mention any "15-day exchange"; it has been removed site-wide.**
   - "Product details" as a clean spec table; "About this product", "How to use" and "Check your parcel" as an accordion (details/summary), not separate boxed cards.
   - Remove the visible yellow "CONFIRM"/Urdu developer notes from the customer view. Keep them only as HTML comments.
   - Keep the supplement disclaimer line.
   - Related products: homepage-style section head "You may also like" + a 4-up `ivCard` grid.
   - Mobile: the sticky bottom buy bar must sit above the bottom nav and look like the site (price + green Add to cart).
3. **checkout.html**: two columns (form left, order summary right, sticky). Inputs 52px, rounded 12px, #F7F8F4 fill, green focus ring; labels above. A Cash on Delivery payment card with the 3D cash icon. Summary lines use the same style as the cart drawer (`.cline`). Big primary "Place order · Rs X" button. Mobile: summary collapsible at the top.
4. **thank-you.html**: a centred card: green check, display title, order number pill, the 3 next steps as a vertical timeline, WhatsApp primary + "Continue shopping" secondary.
5. **contact.html**: display title; 4 contact cards (WhatsApp, Call, Email, Address) with the green icon circles, each a link; a simple map placeholder card; remove the yellow "Working hours confirm" note (HTML comment instead).

## Rules
- Keep every existing behaviour working: `ivCart`, `ivCard`, product lookup by `?p=`, shop filters and sorting, checkout validation and `?demo=1`, the thank-you data from sessionStorage.
- Put new CSS in a new file `assets/css/pages.css`, linked from these 5 pages after `style.css` and `fonts.css`. Avoid `!important` unless overriding the old style.css rules requires it.
- No medical claims; no fake reviews or stars.
- Check every page at 1440px and 390px: no overflow, no overlaps, no console errors. Print a short summary.
