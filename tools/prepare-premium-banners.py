"""Prepare claim-neutral banner backgrounds without touching the product side.

The original imagery remains the source of truth.  Only the blank, left-hand
headline areas are rebuilt; the rest of every image is copied directly before
WebP encoding.  Run from the repository root.
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "live-banners"
OUT = ROOT / "frontend" / "assets" / "img" / "banners" / "clean"
OUT.mkdir(parents=True, exist_ok=True)

# source, output name, (headline rectangle), colour sampled from the plain area
# Rectangles deliberately stop well before product, hand, logo and props.
JOBS = [
    ("2026_04_Recieve-1920-x-650-px.webp", "cod-desktop.webp", (280, 80, 960, 570), "#fafafa"),
    ("2026_04_Recieve-500-x-450-px.webp", "cod-mobile.webp", (0, 0, 270, 220), "#fafafa"),
    ("2026_01_Top-Banner-Desktop-1.webp", "biotin-desktop.webp", (170, 120, 1120, 520), "#f8f8f6"),
    ("2026_01_Top-Banner-Mobile-1.webp", "biotin-mobile.webp", (0, 0, 500, 210), "#f8f8f6"),
    ("2026_01_Top-Banner-Desktop-2.webp", "melatonin-desktop.webp", (170, 120, 1120, 520), "#17244e"),
    ("2026_01_Top-Banner-Mobile-2.webp", "melatonin-mobile.webp", (0, 0, 500, 210), "#17244e"),
    ("2026_01_Top-Banner-Desktop-3.webp", "fish-oil-desktop.webp", (170, 120, 1120, 520), "#657292"),
    ("2026_01_Top-Banner-Mobile-3.webp", "fish-oil-mobile.webp", (0, 0, 500, 210), "#657292"),
    ("2026_01_Top-Banner-Desktop-4.webp", "primrose-desktop.webp", (170, 120, 1120, 500), "#f8f9f5"),
    ("2026_01_Top-Banner-Mobile-4.webp", "primrose-mobile.webp", (0, 0, 500, 180), "#f8f9f5"),
    ("2026_01_Bottom-Banner-desktop-3.webp", "zinc-desktop.webp", (170, 50, 1120, 590), "#37322e"),
    ("2026_01_Bottom-Banner-Mobile-3.webp", "zinc-mobile.webp", (0, 0, 500, 210), "#37322e"),
    ("2026_01_Bottom-Banner-desktop-4.webp", "d3-desktop.webp", (170, 50, 1120, 590), "#efeee8"),
    ("2026_01_Bottom-Banner-Mobile-4.webp", "d3-mobile.webp", (0, 0, 500, 210), "#efeee8"),
]

for src_name, out_name, box, colour in JOBS:
    original = Image.open(SOURCE / src_name).convert("RGB")
    clean = original.copy()
    # Solid, feathered treatment reads as a calm text field while preserving
    # untouched source pixels outside the exact headline rectangle.
    patch = Image.new("RGB", (box[2] - box[0], box[3] - box[1]), colour)
    mask = Image.new("L", patch.size, 255).filter(ImageFilter.GaussianBlur(10))
    clean.paste(patch, box[:2], mask)
    # The desktop logos sit outside the headline copy. Restore those original
    # pixels after cleaning the wide text field; D3's small mobile logo is too.
    if "Desktop" in src_name or "1920" in src_name:
        clean.paste(original.crop((0, 0, 170, 115)), (0, 0))
    elif out_name == "d3-mobile.webp":
        clean.paste(original.crop((0, 0, 65, 65)), (0, 0))
    clean.save(OUT / out_name, "WEBP", quality=82, method=6)

# The untouched promotional assets have already been approved; keep compact,
# deployable copies alongside the cleaned assets.
for src_name, out_name in [
    ("2026_01_Bottom-Banner-desktop-1.webp", "calcium-desktop.webp"),
    ("2026_01_Bottom-Banner-Mobile-1.webp", "calcium-mobile.webp"),
    ("2026_11_special-discounts-up-to-70-off-desktop.webp", "discounts-desktop.webp"),
    ("2026_11_special-discounts-up-to-70-off-mobile.webp", "discounts-mobile.webp"),
    ("2026_05_SLIDER-scaled.webp", "new-arrivals-desktop.webp"),
]:
    im = Image.open(SOURCE / src_name).convert("RGB")
    quality = 50 if out_name == "discounts-mobile.webp" else 55
    im.save(OUT / out_name, "WEBP", quality=quality, method=6)

# New arrival did not ship with a mobile twin; use a responsive crop of the
# owner-provided desktop creative (still original pixels, no invented imagery).
im = Image.open(SOURCE / "2026_05_SLIDER-scaled.webp").convert("RGB")
target_w, target_h = 500, 450
scale = target_h / im.height
scaled = im.resize((round(im.width * scale), target_h), Image.Resampling.LANCZOS)
left = max(0, (scaled.width - target_w) // 2)
scaled.crop((left, 0, left + target_w, target_h)).save(OUT / "new-arrivals-mobile.webp", "WEBP", quality=55, method=6)

for asset in sorted(OUT.glob("*.webp")):
    print(f"{asset.name}: {asset.stat().st_size / 1024:.1f} KB")

