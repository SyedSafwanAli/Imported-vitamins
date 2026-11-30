# Task for Codex: produce the brand style guide and design samples (no homepage changes yet)

Read `data/briefs/design-system-v1.md`: it is the agreed direction. The owner wants to APPROVE the design system before any page is rebuilt. Do NOT modify `frontend/index.html` or other existing pages.

## 1. 3D icon set (use your image generation tool)
Generate one consistent set of 3D icons exactly per section 5 of the design system: soft matte clay 3D, top-left light, same 3/4 camera angle, logo palette Olive #627F3A / Leaf #82A040 / Lime #9DBA47 / Leaf Mist #F2F6EA (match the logo gradient) with at most one warm accent, **transparent background**, centered with padding, no text.

Icons (file name → subject):
- cat-heart → a soft rounded heart
- cat-bones → a friendly rounded bone
- cat-immune → a shield with a leaf
- cat-beauty → a sparkle / gem
- cat-hair → a flowing hair strand or comb
- cat-women → female symbol in a soft circle
- cat-men → male symbol in a soft circle
- cat-prenatal → a baby bottle or small heart cradle (friendly, simple)
- cat-energy → a sun or lightning bolt in a soft circle
- cat-sleep → a crescent moon with a small star
- cat-brain → a lightbulb with a leaf (abstract, not an organ)
- cat-eye → a soft stylised eye
- trust-official → a seal or shield with a check mark
- trust-cod → banknotes and a coin
- trust-delivery → a delivery van
- trust-exchange → two curved arrows forming a circle
- trust-whatsapp → a speech bubble with a phone (do not use the WhatsApp logo)

Save the original PNGs to `data/icons-3d-src/` and optimised transparent WebP at 256x256 to `frontend/assets/img/icons3d/<name>.webp` (each ideally under 25 KB). Generate them in batches so the style stays consistent (same prompt template). Reject and regenerate any icon that breaks the style.

## 2. Two banner samples (direction tiles)
Build them in HTML/CSS inside the style guide (not as flat images):
- Sample A, studio style: Amber palette, Biotin 10,000 mcg. Use the real product photo `frontend/assets/products/nb-biotin-10000mcg-120-softgels-0.webp` (white background: place it in a white rounded tile or use `mix-blend-mode: multiply` on a light area; NEVER cut it out or redraw it).
- Sample B, lifestyle style: Teal palette, Vitamin B-12, using the owner's real photo `frontend/assets/img/live/life-b12.webp` inside a large rounded image panel.
- Each: product name headline (Manrope 800), one neutral factual line ("1000 mcg · 100 tablets · Nature's Bounty"), price from `IV_PRODUCTS`, one "Shop now" button, and the minimal controls (thin dots, hover arrows), shown at desktop and mobile widths.
- You MAY generate colourful abstract background art for banners with the image tool (no bottles, no text, no people), saved to `frontend/assets/img/banners/` as WebP under 120 KB.

## 3. Style guide page: `frontend/brand.html` (+ `frontend/assets/css/brand.css`)
One clean page that presents: the logo on white and on green; colour swatches with hex values; the type scale (Manrope); buttons; chips; the 3D icon grid with labels; a product card sample (using real data from `IV_PRODUCTS`); a trust strip; banner samples A and B; and the header and mobile bottom-nav samples (icons with labels). It must itself look premium and minimal. No frameworks.

Check it at 1440 px and 390 px widths: no overflow, no overlap. Print a short summary listing the generated icon files with their sizes, and anything that failed.
