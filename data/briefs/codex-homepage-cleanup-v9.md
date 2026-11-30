# v9: homepage cleanup. The owner says the page feels scattered ("idhar udhar"), confusing and weird

Full-page screenshots: `screenshots/home-desktop.png` and `screenshots/home-mobile.png`. Keep the header, the hero banner carousel (do not touch `frontend/assets/img/banners/`, the banner overlay CSS or `tools/inpaint-banner-text.py`) and the footer. **Rebuild everything between hero and footer** to a calm, predictable, consistent e-commerce layout.

## What is wrong (Claude's review)
1. Too many different section styles: a scattered mixed-shape mosaic (half circles, pills), left serif headlines in some places and centred ones in others, a huge serif statement in the assurance band, a story carousel, photo tiles, and icon chips. The eye has no rhythm.
2. Repetition: the same lifestyle photos appear in the mosaic AND in Shop by need.
3. Five horizontal scrollers (hero, mosaic, best sellers, bundles, story) feel like the page is sliding everywhere.
4. Inconsistent spacing and alignment between sections; headline sizes vary a lot.
5. Product cards have a large empty gap between the name and the meta line.

## New structure (in this order, nothing else)
1. Hero banners (keep as is).
2. **Trust row** (keep the existing 5 items with 3D icons).
3. **Shop by category**: ONE grid of the 12 categories using the 3D icons (`assets/img/icons3d/cat-*.webp`) in identical tiles (Leaf Mist tile, icon, label). Desktop 6 × 2, mobile 3 × 4. No photo tiles, no chips.
4. **Best sellers**: a static GRID (not a carousel) of 8 products, 4 × 2 on desktop and 2 × 4 on mobile, with the "Best selling / New arrivals" toggle above it and "View all products" at the right.
5. **Promo banners**: the two finished banners (Special Discounts, New Arrival) side by side, equal size, rounded, full image visible (mobile: stacked).
6. **Bundles & offers**: ONE row of 4 products (grid, mobile 2 × 2) + "View all bundles".
7. **Lifestyle row** "Real products, real routines": 4 equal rounded photo cards in one row (mobile: 2 × 2), each the owner's real lifestyle photo (`assets/img/live/life-*.webp`: Hair Skin & Nails, B-12, Fish Oil, Zinc) with a small label and a link to the product. Same height, same radius, no odd shapes.
8. **Official distributor + how ordering works**: ONE Leaf Mist band with two columns. Left: eyebrow, serif title "Official Nature's Bounty distributor in Pakistan", one short paragraph, the sole-distributor badge (max 180 px, square, NOT a tall card), and the certificate placeholder as a small line ("Distributor certificate: owner to supply"). Right: the 4 ordering steps as a clean vertical list with numbers and thin icons (Order in 4 details → We confirm by call/WhatsApp → Delivered in 2–4 working days → 15-day exchange on sealed items).
9. **Wellness blog**: 3 equal cards.
10. Footer.

Remove: the mixed-shape mosaic, the story/video carousel ("From our warehouse…"), the separate assurance band, the photo "Shop by need" tiles, the duplicate distributor/certificate cards. (Keep the generated editorial images on disk for later pages; just don't use them here.)

## Consistency rules (very important)
- One container width (1280 px, 24 px padding). Every section uses the SAME header pattern: small Olive eyebrow + serif H2 (Cormorant, 40 px desktop / 28 px mobile) aligned LEFT, optional "View all →" link aligned right on the same line. No centred section headings.
- Same vertical spacing between every section: 88 px desktop / 56 px mobile. Alternate backgrounds only white / Leaf Mist; never two Leaf Mist sections in a row.
- One card style for products (fix the empty gap: name, then immediately "strength · count", then price, then button; all cards equal height with the button pinned to the bottom).
- One radius (16 px cards, 20 px banners), one shadow style (hairline border + very soft shadow on hover only).
- Only the hero is a carousel. Everything else is a static grid. No horizontal scrolling anywhere on the page except the hero.
- Keep everything accessible and fast; remove the JS for deleted sections from `home.js`.
- Check at 1440 px and 390 px: aligned left edges, equal gaps, no overflow, no console errors. Print a summary.
