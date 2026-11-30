# Design brief v4 — Imported Vitamins homepage (for Codex)

You are the lead frontend designer and developer. The client has rejected the previous design as "cheap and unprofessional". Build a new, clean, premium, professional homepage. You have full design freedom within the rules below.

## The business
- importedvitamins.com: **official distributor of Nature's Bounty in Pakistan** (confirmed by the owner). Also sells Osteo Bi-Flex.
- Customers in Pakistan, mostly on mobile. Cash on Delivery. Trust is the most important thing in this market.
- Logo: `frontend/assets/img/logo.png` (green leaf "V" + "Imported Vitamins"). Brand colours: Nature's Bounty deep green and gold, plus a lot of white space.

## References (attached screenshots, also in `data/references/`)
- **seed.com**: calm premium feel, generous spacing, refined typography, soft neutral backgrounds, few colours.
- **pk.iherb.com**: clean, practical e-commerce. Tidy product cards, category circles, trust row, clear prices.
- **herbiotics.com.pk** and **nutrifactor.com.pk**: Pakistani supplement brands. Full-width hero banner carousel where **each banner is dedicated to one product**, colourful category icons, "Best selling / New arrivals" product carousel.
- Target: the polish and whitespace of Seed, the commerce clarity of iHerb, and the per-product banner carousel of Herbiotics, but cleaner and more professional than Herbiotics or Nutrifactor.

## Hard requirements
1. **Per-product hero banners (carousel).** One slide per product, each with its own colour theme:
   - Biotin 10,000 mcg (`nb-biotin-10000mcg-120-softgels`): warm amber/gold
   - Fish Oil 1200 mg (`natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels`): ocean blue
   - Vitamin D3 5000 IU (`nb-d3-5000iu-150-rapid-release-softgels`): sunny yellow
   - Advanced Magnesium Glycinate (`natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul...`): calm lavender
   - Hair, Skin & Nails (`natures-bounty-hair-skin-and-nails-60-coated-caplets`): soft pink
   - Salmon Oil "Buy 2 Get 1 Cod Liver Oil free" bundle (`nb-salmon-oil-buy-2-get-cod-liver-oil-free`): coral
   - **Use the REAL product photos** in `frontend/assets/products/*.webp`. They have white backgrounds, so make clean transparent cutouts with Python + Pillow (installed). Save them to `frontend/assets/img/cutouts/*.png` or `.webp` with alpha, with a soft shadow in CSS.
   - Do NOT AI-generate the bottles: AI redraws the labels wrongly. You MAY use your image generation tool for themed **background** art only (no bottles, no text, no logos, no people), saved to `frontend/assets/img/banners/`, compressed `.webp` under about 150 KB each.
   - Banner text is real HTML: brand, product name, strength and count, current price and old price (read from `window.IV_PRODUCTS` via the slug), and "Add to cart" plus "View details" buttons. Accessible carousel: visible Prev/Next labels, Pause button, dots with labels, swipe on mobile, autoplay paused on hover or focus, respects `prefers-reduced-motion`, inactive slides `inert`.
2. **Icons: design a proper, consistent custom SVG icon set** for categories and trust items, in one style (e.g. duotone or gradient tiles like Herbiotics, or refined line icons like iHerb), crisp at 24-64 px. Every icon must have a visible text label next to or under it. No icon-only buttons anywhere.
3. **Header:** logo, prominent search, labelled WhatsApp, Call and Cart (with count). Category navigation. On mobile: compact header plus an app-style **fixed bottom navigation** (Home, Shop, Search, Cart, WhatsApp), with icon and label for each.
4. **Sections (you may reorder or refine):** hero product banners → trust row (Official Nature's Bounty distributor · Cash on Delivery · Free delivery all over Pakistan · 2-4 working days · 15-day exchange on sealed items) → shop by category (icons) → Best selling / New arrivals product carousel → official distributor block (with a clearly marked placeholder for the distributor certificate image) → bundles and offers carousel → "How ordering works" (add to cart → 4 details → we confirm by call or WhatsApp → pay the rider) → wellness blog (real posts in `window.IV_BLOG`) → footer.
5. **Product cards:** clean, iHerb-like. Image on a light tile, name, strength and count chips, price with old price struck through, discount tag, "Add to cart" button with a label. No star ratings.
6. **Typography:** one high-quality Google font family (optionally one accent font). Strong hierarchy, generous whitespace, 8px spacing grid, consistent radii, subtle shadows. It must look premium and clean, not busy or cheap.
7. **Performance:** no frameworks or libraries (vanilla JS and CSS only), `font-display: swap`, lazy-load everything below the fold, `fetchpriority="high"` on the first banner only, width and height set on images, no layout shift. Keep total CSS reasonable.
8. **Accessibility:** semantic HTML, keyboard support, visible focus, colour contrast of at least 4.5:1 for text.

## Content rules (very important: health products, Meta and Google ad policies)
- NO medical or benefit claims: no "boosts immunity", "supports heart health", "promotes hair growth", "cures", "improves" and so on. Describe products only by facts: name, strength, count, form, price.
- NO fake reviews, star ratings, customer counts, "No.1", "best", certificates or badges that are not proven.
- Allowed facts: Official Nature's Bounty distributor in Pakistan; Cash on Delivery; free delivery all over Pakistan; usually 2-4 working days; 15-day exchange on unused items with the seal intact; contact WhatsApp 0302-2012526, 0333-2750875, info@importedvitamins.com, 46-E/3 Block 6 PECHS Karachi.
- Footer disclaimer: "These products are dietary supplements, not medicines. They are not intended to diagnose, treat, cure or prevent any disease..."

## Technical context
- Static prototype in `frontend/`, served from `frontend/` as web root; deployed to Vercel later; becomes a WordPress/WooCommerce theme after approval, so keep markup componentised and easy to port to PHP templates.
- Data: `frontend/assets/js/products.js` sets `window.IV_PRODUCTS` (fields: id, slug, name, brand, price, was, stock, cats[], bundle, count, form, strength, expiry, img[]) and `window.IV_CATS` (slug → name). `frontend/assets/js/blog.js` sets `window.IV_BLOG`.
- `frontend/assets/js/app.js` renders header, footer, bottom nav and cart drawer, and exposes `ivCard`, `ivCart`, `ivIco`, `ivEsc`, `ivRs`, `ivBySlug`, `ivById`, `ivOpenCart`, `ivToast`, `ivWA`, `ivCatIcon`. Other pages (`shop.html`, `product.html`, `checkout.html`, `thank-you.html`, `contact.html`) use these. You may redesign and rewrite `app.js` and the CSS, but **keep those function names working**, keep the cart validation (localStorage is untrusted) and the accessible drawer (inert, focus trap, restore focus). The other pages must not break; they will be redesigned in the same system next.
- You may replace `frontend/index.html` and create new CSS files. Remove `home.css` if you replace it. Keep `frontend/assets/css/style.css` usable by the other pages, or restyle it consistently.
- Previous version backup: `data/design-backup-v3/`. Do not edit `data/old-site/`.

## Deliverable
Write the files. Then print a short summary: design decisions (font, colours, icon style), files changed, and anything the owner must supply (e.g. certificate image, better product photos).
