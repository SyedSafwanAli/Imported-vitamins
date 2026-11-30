"""Generate transparent, edge-defringed hero cutouts from catalogue imagery."""
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS = ROOT / "frontend" / "assets" / "products"
OUTPUT = ROOT / "frontend" / "assets" / "img" / "cutouts"
SOURCES = (
    ("nb-biotin-10000mcg-120-softgels", "nb-biotin-10000mcg-120-softgels"),
    ("natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels", "natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels"),
    ("nb-d3-5000iu-150-rapid-release-softgels", "nb-d3-5000iu-150-rapid-release-softgels"),
    ("natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsules", "natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul"),
    ("natures-bounty-hair-skin-and-nails-60-coated-caplets", "natures-bounty-hair-skin-and-nails-60-coated-caplets"),
    ("nb-salmon-oil-buy-2-get-cod-liver-oil-free", "nb-salmon-oil-buy-2-get-cod-liver-oil-free"),
)


def near_white(pixel):
    r, g, b = pixel[:3]
    return min(r, g, b) > 225 and max(r, g, b) - min(r, g, b) < 32


def background_mask(image):
    """Only remove light pixels connected to the image edge; label whites stay put."""
    w, h = image.size
    mask = Image.new("L", image.size)
    queue, seen = deque(), set()
    for x in range(w):
        queue.extend(((x, 0), (x, h - 1)))
    for y in range(h):
        queue.extend(((0, y), (w - 1, y)))
    px, out = image.load(), mask.load()
    while queue:
        x, y = queue.popleft()
        if (x, y) in seen or not near_white(px[x, y]):
            continue
        seen.add((x, y))
        out[x, y] = 255
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                queue.append((nx, ny))
    return mask


def cutout(slug, source_slug):
    source = Image.open(PRODUCTS / (source_slug + "-0.webp")).convert("RGBA")
    bg = background_mask(source)
    # Remove a one-pixel fringe and soften the alpha transition by two pixels.
    bg = bg.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    alpha = Image.eval(bg, lambda value: 255 - value)
    rgba = source.copy()
    rgba.putalpha(alpha)
    # WebP stores transparent pixel colour too. Clear it so white source pixels
    # cannot produce a halo when composited over the themed banner.
    data = [
        (r, g, b, a) if a > 6 else (0, 0, 0, 0)
        for r, g, b, a in rgba.get_flattened_data()
    ]
    rgba.putdata(data)
    rgba.save(OUTPUT / (slug + ".webp"), "WEBP", quality=92, method=6)


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for slug, source_slug in SOURCES:
        cutout(slug, source_slug)
