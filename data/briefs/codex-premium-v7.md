# v7: premium photographic website (owner approved this direction)

The owner LIKES the photographic banners of their current live site (see `data/live-banners/`, e.g. `2026_04_Recieve-1920-x-650-px.webp` and `2026_01_Top-Banner-Desktop-1.webp`). They want **these premium banners on the homepage, and the whole website designed in the same premium style**. Look at all of them before starting.

What makes them premium: real product photography with soft daylight, white and soft-grey backgrounds, leaves and natural props, an elegant serif or script headline in logo olive green, lots of empty space, and calm composition. The website must feel like a premium brand store (think Aesop / L'Occitane / seed.com calm) built around those banners, in the logo colours (Olive #627F3A, Deep Olive #3E5424, Leaf #82A040, Lime #9DBA47, Leaf Mist #F2F6EA) on white.

## 1. Hero carousel = the owner's banners
Each live banner has a desktop file (1920x650) and a mobile file (500x450 or similar). Map every desktop banner to its mobile twin (open them; filenames are not always consistent) and use `<picture>` with both. Banner list and what to do (verify each by looking at it):

| Banner (headline baked in) | Product | Action |
|---|---|---|
| "Natural Nutrition — Nourish Your Body, Naturally" | Calcium 600 + D3 | use as-is |
| "Immune Support — Essential Nutrients…" | Zinc | health claim: re-text |
| "Power Up — Strong Bones & Immunity" | Vitamin D3 | health claim: re-text |
| "Healthy Transformation — Achieve Your Goals" | CLA (3 duplicate files; use one) | weight-loss implication: re-text |
| "Enhance Your Beauty with Biotin" | Biotin | claim: re-text |
| "Sleep Better with Nature's Bounty" | Melatonin | claim: re-text |
| "Boost Your Health with Essential Fish Oil + Vitamin D3" | Fish Oil + D3 | claim: re-text |
| "Promotes Women's Health — Evening Primrose Oil" | Evening Primrose Oil | claim: re-text |
| "First RECIEVE Than Pay — COD available, Free home delivery" | Magnesium Glycinate | spelling: re-text |
| "Fuel Your Drive with L-Arginine" (male/female symbols) | L-Arginine | do NOT use (sexual-performance implication) |
| "Special Discounts up to 70% off — short-expiry stock" | various | use as-is |
| "Proudly Introducing the New Arrival" | various | use as-is |

**Re-text process (keep the photo identical):**
1. Remove ONLY the baked-in headline text from the left text area, using your image editing tool (or Pillow if the area is plain). Then **composite**: take the cleaned left text region and paste the ORIGINAL pixels back for everything else (product, hand, props, logo), so the bottle and label are byte-identical to the original. Do the same for the mobile version.
2. Save the clean versions as WebP (desktop ≤ 200 KB, mobile ≤ 80 KB) in `frontend/assets/img/banners/clean/`.
3. Put new text on top in HTML/CSS, styled to match the original banner (same placement, logo olive colour, an elegant script or serif for the headline, e.g. Google "Great Vibes" or "Allura" for script and "Cormorant Garamond" for serif; pick what matches each original, plus a small Manrope subtitle), and add a small "Shop now" button linking to the product page (`product.html?p=<slug>`, slug from `frontend/assets/js/products.js`).
4. New neutral copy (no benefit claims):
   - Biotin: "Your Daily Biotin" / "Biotin by Nature's Bounty"
   - Melatonin: "Night Routine" / "Melatonin by Nature's Bounty"
   - Fish Oil + D3: "Daily Essentials" / "Fish Oil + Vitamin D3"
   - Evening Primrose: "Made for Her" / "Evening Primrose Oil"
   - Zinc: "Everyday Zinc" / "Zinc 50 mg by Nature's Bounty"
   - D3: "The Sunshine Vitamin" / "Vitamin D3 by Nature's Bounty"
   - CLA: "Active Lifestyle" / "CLA 1000 mg by Nature's Bounty"
   - COD: "First Receive, Then Pay" / "Cash on Delivery · Free home delivery all over Pakistan" (the "COD Available" and "Free Home Delivery" arc texts on the image are correct and may stay)
   - Keep "Natural Nutrition", "Special Discounts" and "New Arrival" as they are.
- Carousel: full-width (edge to edge), 1920x650 ratio on desktop and the mobile image ratio on mobile, minimal controls (thin line indicators at the bottom, round arrows on hover on desktop, swipe on mobile), autoplay 5-6 s with pause on hover, focus and touch. `fetchpriority="high"` on the first banner only; lazy-load the rest. Order: COD → Biotin → Fish Oil + D3 → Natural Nutrition → Melatonin → Evening Primrose → Zinc → D3 → Special Discounts → New Arrival (CLA optional at the end).

## 2. Whole homepage in the same premium style
Rework `frontend/index.html`, `assets/css/home.css`, and the shared `style.css` and `app.js` parts (header, footer, card, bottom nav) so everything matches the banners:
- White and very light warm-grey backgrounds, soft shadows, generous whitespace, refined thin dividers.
- Section headings: elegant serif (Cormorant Garamond 600, large) in Deep Olive, with a small Manrope eyebrow; body text Manrope. Script font ONLY inside banners.
- Header: clean white, logo, refined search field, WhatsApp, Call and Cart with labels; a slim Deep Olive top line with a rotating message. Category nav in Manrope with a thin underline on hover.
- Trust strip with the existing 3D icons (`assets/img/icons3d/`), light and airy (no heavy bars).
- "Shop by need": premium tiles. Use the owner's lifestyle photos (`assets/img/live/life-*.webp`) for 4-6 large photo tiles (Hair, Skin & Nails · Energy & B-12 · Sleep · Bones & Joints · Immune · Heart), each with a label, plus a compact row of 3D icon chips for the remaining categories. Labels are category names only (no claims).
- Product rails (Best selling / New arrivals, Bundles & offers): keep the current clean card but refine it: white card, photo on Leaf Mist, serif-free clean title, "strength · count" line, price row, outline "Add to cart". Hidden scrollbars, round arrows, peeking on mobile.
- A premium editorial block for the official distributor (Leaf Mist background, the sole-distributor badge `assets/img/live/sole-distributor-badge.webp`, the certificate placeholder marked "owner to supply"; do NOT write "certificate available on request").
- Promo section: the Special Discounts and New Arrival banners (if not used in the hero) as two premium rounded cards.
- How ordering works (4 steps), Wellness blog (3 cards from IV_BLOG), and the footer in Deep Olive with a refined layout.

## Rules
- Never redraw or alter bottles or labels. No new health claims anywhere; no reviews or stars; no "No.1".
- Keep all `iv*` functions, cart validation and the accessible drawer working; other pages must not break.
- Vanilla JS and CSS, performant (WebP, srcset/picture, lazy-loading, width and height, no layout shift).
- Verify at 1440 px and 390 px: no overflow, no visible scrollbars, no overlaps, no console errors.
- Print a summary at the end, including each banner's action (as-is / re-texted) and file sizes.
