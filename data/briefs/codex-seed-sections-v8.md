# v8: add Seed-style editorial sections (owner request)

The owner sent 4 screenshots from seed.com that they love (`data/references/seed-owner-pick-5..8.png`). Add sections inspired by them to `frontend/index.html` and `home.css`, in our system (logo greens, Cormorant headings + Manrope, premium photographic). Do not rebuild what already works; insert or replace sections.

## 0. New generated editorial images
`frontend/assets/img/editorial/*.webp` (morning-routine, packing, doorstep-delivery, unboxing, shelf-calm, family-table, active-walk, leaf-texture) were generated for these sections. Mix them with the owner's real product photos: real photos wherever a product label is visible; editorial images for mood, people, packing and delivery. Use `packing`, `unboxing` and `doorstep-delivery` as the story cards in section 2, and `leaf-texture` behind text cards.

## 1. Photo story mosaic (from pick-5)
A large left-aligned serif headline (e.g. "Nature's Bounty, the way Pakistan shops it." or "Real products, real routines.") above a **horizontal gallery of mixed-shape tiles**: tall rounded rectangles, a half-circle at the edges, a pill or rounded "bubble" shape on top of a text card, a full circle. Use only the owner's real photos:
- `frontend/assets/img/live/life-*.webp` (hand-held bottles: Hair Skin & Nails, B-12, Melatonin, Selenium, Calcium Magnesium Zinc, Zinc, Fish Oil)
- the hand/lifestyle images in `data/live-banners/2026_05_WhatsApp-Image-*.jpeg` (convert the ones you use to optimised WebP in `frontend/assets/img/live/`)
- text cards in between with SHORT factual statements, never fake quotes or press logos. Examples: "Official Nature's Bounty distributor in Pakistan." · "Every bottle sealed, with batch and expiry printed." · "Pay cash when your parcel arrives." · "Free delivery to every city."
- Tiles link to the matching product or category. The gallery scrolls horizontally with drag, swipe or trackpad and has **no visible scrollbar**; round arrow buttons; it bleeds off the right edge like Seed.

## 2. Featured video / story carousel (from pick-6 and pick-7)
A centred serif headline + one-line subtitle, then a big rounded media card (16:9, about 1100 px wide) with the next card peeking at the right, and a compact **pill control bar** under it (play/pause button, a label chip, small round thumbnail avatars to switch). The owner has a brand video on the live site (thumbnail: `https://importedvitamins.com/wp-content/uploads/2024/09/video-thumnail-imported-vitamins-1.jpg`; download it into `frontend/assets/img/live/video-thumb.webp`). Build the component so a video URL (MP4 or YouTube) can be dropped in later: for now show the thumbnails (the video thumb, plus 2-3 lifestyle photos as "story" cards with overlay text like "Imported Vitamins" and "How we deliver" / "Inside the box") and a play button that opens nothing yet (`data-video=""`, marked TODO for the owner). Headline example: "From our warehouse to your door." / subtitle: "See how your Nature's Bounty order is packed and delivered." NO claims like "1 million transformations".
- Muted autoplay is not needed; respect reduced motion.

## 3. Assurance cards row (from pick-8)
A soft Leaf Mist band: left a serif statement ("Ordering made simple, from Karachi to Khyber."), right 4 white rounded cards each with a thin line icon (custom SVG, 1.5 px, olive), a small label line and a bold line, e.g.:
- icon box · "Within 24 hours*" → NO: only use confirmed facts. Use: "Step 1 · Order in 4 details" / "Step 2 · We confirm by call or WhatsApp" / "2-4 working days · Delivered to your door" / "15 days · Exchange on sealed items"
This replaces the existing "How ordering works" section (do not have both).

## Rules
- No health claims, testimonials, review counts, press logos, "transformations" or numbers that are not confirmed.
- Keep performance: lazy-load all of these images, WebP, width and height, no layout shift, hidden scrollbars, accessible buttons with aria-labels, and keyboard scroll for the galleries.
- Check 1440 px and 390 px for overflow, overlap and console errors. Print a short summary.
