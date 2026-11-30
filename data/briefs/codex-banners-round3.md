# Round 3: redesign the homepage banners (owner feedback: "the banners on our live site are much better")

The owner rejected the current hero banners (flat pastel colour + product photo on the right). Their current live site uses much richer banners. Study them first:

- `data/live-banners/` holds all the live site's banner files. Desktop banners are 1920x650 and mobile 500x450. Examples: `2026_01_Top-Banner-Desktop-1..4.webp`, `2026_01_Bottom-Banner-desktop-*.webp`, `2026_11_fuel-your-drive-l-arginine-desktop.webp`, `2026_04_Recieve-1920-x-650-px.webp`.
- Their style is **lifestyle photography**: a real Nature's Bounty bottle placed in a styled real-world scene (kitchen, food, bedroom, flowers, gym), with soft natural light. The left side holds the Imported Vitamins logo (small, top-left), a **large elegant script headline** (e.g. "Natural Nutrition", "Sleep Better", "Fuel Your Drive") and a small clean sans-serif subtitle. Calm, premium, magazine-like.

## What to build
A new hero carousel for `frontend/index.html` in that live-site style, but cleaner and more consistent, using **the owner's real photos**. These are already copied to `frontend/assets/img/live/`:

| file | product | note |
|---|---|---|
| life-hair-skin-nails.webp | Hair, Skin & Nails | hand holding box, flowers (portrait) |
| life-b12.webp | Vitamin B-12 1000 mcg | hand holding bottle, kitchen (portrait) |
| life-melatonin.webp | Melatonin 3 mg quick dissolve | bottle on bedding (portrait) |
| life-selenium.webp | Selenium 200 mcg | hand, nuts/food (portrait) |
| life-calcium-magnesium-zinc.webp | Calcium Magnesium Zinc with D3 | hand, kitchen (portrait) |
| life-zinc.webp | Zinc 50 mg | hand, citrus (portrait) |
| life-fish-oil.webp | Fish Oil 1200 mg (odourless) | bottle on wooden table (portrait) |
| banner-special-discounts-desktop/mobile.webp | finished "Special discounts up to 70% off, short-expiry stock" banner | can be used as-is as one slide |
| banner-new-arrivals-desktop/mobile.webp | finished "Proudly introducing the new arrival" banner | can be used as-is as one slide |
| sole-distributor-badge.webp | round badge "Sole Distributor of The Nature's Bounty USA in Pakistan — Sigma Pharma" | use in the trust or distributor area, not in every banner |

### Per-product lifestyle slides (one per product above, 7 slides + the 2 finished banners)
- Desktop about 1440x560 (16:6 to 16:5.5); mobile a portrait or 4:5 layout. The photos are portrait, so design the desktop composition around that: e.g. photo panel on the right 40-45% with a soft blended or extended edge, and the left side a softly coloured or textured backdrop sampled from the photo's palette. You MAY use your image generation tool to **extend or outpaint the backgrounds** of these photos to a wide format (keep the bottle, hand and label pixels untouched and unchanged), or to create matching soft backdrop textures. Never redraw a bottle or label.
- Text in HTML (not baked into the image): small logo top-left like the live banners, a **script headline** (choose a refined Google script font similar to the live banners, e.g. "Great Vibes", "Allura" or "Parisienne", used ONLY for the headline), then the product name in the main sans font, strength/count, price and old price from `IV_PRODUCTS`, and "Add to cart" plus "View details". Find each product's slug in `frontend/assets/js/products.js` (check the name matches the photo; if a product is out of stock, show "Ask on WhatsApp" instead of Add to cart).
- **Headlines must be neutral, no health claims.** The live banners say things like "Immune Support", "Strong Bones & Immunity", "Boost Your Health", "Promotes Women's Health", "Sleep Better". Do NOT use those. Use names or lifestyle phrases with no benefit claim, e.g. "Hair, Skin & Nails", "Vitamin B-12", "Melatonin", "Selenium", "Calcium · Magnesium · Zinc", "Zinc", "Fish Oil", or "Natural Nutrition", "Daily Essentials", "Everyday Routine", "From Nature's Bounty".
- Each slide should feel like a designed banner, not a template: per-slide palette taken from the photo, generous whitespace, refined typography, subtle depth. Keep it premium and consistent across all slides (same grid, logo position, button style).
- Keep everything that already works in the carousel: Prev/Next with labels, Pause, labelled dots, swipe, autoplay paused on hover and focus, reduced motion, inactive slides inert, no layout shift, lazy-load non-first slides, `fetchpriority="high"` only on the first. Optimise images (webp, sensible sizes, srcset for mobile and desktop).

### Also
- Add a **second, smaller promo banner carousel lower on the page** (the live site has "bottom banners"): reuse the two finished banners (special discounts, new arrivals) plus a COD "Receive first, then pay" banner that you rebuild in HTML with correct spelling (the live one says "Recieve … Than Pay"), with text like "Receive first, then pay. Cash on Delivery, free delivery all over Pakistan".
- Put the sole distributor badge in the official distributor block (next to or instead of the certificate placeholder) and small in the trust row.
- Check at 390px and 1440px: no overflow, no overlaps, all text readable on the photos (use a scrim or gradient where needed, contrast 4.5:1).
- All other rules in `data/briefs/codex-design-brief-v4.md` still apply (no medical claims, labelled icons, vanilla JS/CSS, accessibility, performance). Do not change other pages' behaviour.

Print a short summary when done: slides built, fonts, files changed, image sizes.
