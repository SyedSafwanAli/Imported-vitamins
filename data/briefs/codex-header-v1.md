# Header redesign (owner: "make a new design with better options")

The current header (screenshot `data/review/owner-header.png`) is plain. Redesign it as a premium e-commerce header for importedvitamins.com, matching the current premium photographic homepage (logo greens Olive #627F3A, Deep Olive #3E5424, Leaf #82A040, Leaf Mist #F2F6EA; Manrope; Cormorant only for big headings). Every icon keeps a visible text label.

**Scope:** ONLY the header and mobile menu: the header markup in `frontend/assets/js/app.js` (rendered into `#site-header` on every page) and CSS appended to `frontend/assets/css/style.css` (loaded on every page). Another Codex job is editing `index.html`, `home.css` and `home.js` right now: do NOT touch those files. Keep all existing `iv*` functions and cart behaviour.

## Structure
1. **Top utility bar** (Deep Olive, slim): left = the rotating message (fade every 4 s: "Official Nature's Bounty distributor in Pakistan" / "Free delivery all over Pakistan · Cash on Delivery" / "15-day exchange on sealed items"); right = small links with icons: "WhatsApp 0302-2012526" (wa.me link), "Track order" (opens WhatsApp with the prefilled text "I want to track my order"), "Help" (contact.html). On mobile, show only the rotating message.
2. **Main bar** (white, sticky; compacts to a slimmer height with a soft shadow after scrolling 80 px):
   - Logo left.
   - **Smart search** in the centre: rounded field with placeholder "Search 110+ Nature's Bounty products". While typing (from 2 characters), show an **instant suggestion dropdown** built from `window.IV_PRODUCTS`: up to 6 products with thumbnail, `title`, "strength · count" and price, plus matching categories, and a "See all results for '…'" row. Keyboard support (↑ ↓ Enter Esc), `role="combobox"` and listbox semantics, debounced. When the field is empty and focused, show "Popular searches" chips: Biotin, Fish Oil, Vitamin D3, Magnesium, Melatonin, Zinc. Escape all text (use `ivEsc`). This must work on every page; if `IV_PRODUCTS` is missing on a page, fall back to a plain search submit to shop.html?q=.
   - Right actions (icon + label): **WhatsApp** ("Order on WhatsApp"), **Call** ("0333-2750875"), **Cart** showing the item count badge AND the subtotal ("Rs 9,640"), opening the existing drawer.
3. **Navigation bar:**
   - **"Shop by Need" mega menu** (hover and click on desktop, keyboard accessible): a panel with the 12 categories using the 3D icons from `assets/img/icons3d/cat-*.webp` + labels, a column "Popular products" (4 best sellers with thumbnails and prices), and a promo tile using `assets/img/live/banner-special-discounts-desktop.webp` linking to the offers.
   - Links: Home · All Products · Shop by Need ▾ · **Offers** (with a small pill "Up to 70%") · Bundles · Brands ▾ (Nature's Bounty, Osteo Bi-Flex → shop.html?q=) · Wellness Blog · Contact.
   - Right side of the nav bar: a small trust note with the official badge icon `assets/img/icons3d/trust-official.webp`: "Official Nature's Bounty distributor".
4. **Mobile (≤ 860 px):** compact top row: a "Menu" button (icon + label), centred logo, Cart (icon + label + count). Full-width smart search under it (same suggestions). The **Menu** opens a slide-in drawer (accessible: inert background, focus trap, Esc closes): category list with 3D icons, the main links, WhatsApp, Call and Track order buttons, and the official-distributor note. Keep the existing fixed bottom nav.

## Quality
- Premium and minimal: generous spacing, hairline dividers, refined hover underline in Olive, subtle transitions, no clutter. Search button: an Olive icon button, not a heavy pill.
- No layout shift when becoming sticky (reserve the height). Vanilla JS and CSS only. Fast.
- Test at 1440 px and 390 px on `index.html`, `shop.html` and `product.html`: no overflow, the mega menu and drawer work, suggestions work, no console errors.
- Print a summary at the end.
