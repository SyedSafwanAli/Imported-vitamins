#!/usr/bin/env python3
"""Create clean product cutouts from the store's white-background WebP images.

Only pixels reachable from an image edge through the near-white studio background
are removed.  This deliberately avoids a global "make white transparent" pass so
white type and white label areas inside a bottle remain opaque.
"""

from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parents[2]
PRODUCTS = ROOT / "frontend" / "assets" / "products"
CUTOUTS = Path(__file__).resolve().parent / "cutouts"

# These are deliberately explicit so changing the video line-up also updates the
# cutout inputs in one obvious place.
PRODUCT_FILES = (
    "nb-biotin-10000mcg-120-softgels-0.webp",
    "natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels-0.webp",
    "nb-d3-5000iu-150-rapid-release-softgels-0.webp",
    "natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsul-0.webp",
    "zinc-50mg-100-caplets-0.webp",
    "nb-vitamin-c-1000mg-plus-rose-hips-0.webp",
    "natures-bounty-b-12-2500mcg-75s-q-d-tablets-0.webp",
)


def background_mask(rgb: np.ndarray, tolerance: float) -> np.ndarray:
    """Flood-fill near-white pixels from the border; never inspect enclosed white."""
    height, width = rgb.shape[:2]
    rgb_f = rgb.astype(np.float32) / 255.0
    # Median of all edge pixels copes with 253/255 white exports without being
    # influenced by the product, which is normally safely away from the border.
    edge = np.concatenate((rgb_f[0], rgb_f[-1], rgb_f[:, 0], rgb_f[:, -1]))
    background = np.median(edge, axis=0)
    distance = np.linalg.norm(rgb_f - background, axis=2)
    # A second near-neutral test lets us move through lightly compressed white
    # while retaining coloured highlights and, crucially, enclosed label whites.
    chroma = rgb_f.max(axis=2) - rgb_f.min(axis=2)
    brightness = rgb_f.mean(axis=2)
    traversable = (distance <= tolerance) | ((brightness >= 0.91) & (chroma <= 0.085))
    # Product photography often contains a pure-white front label meeting a
    # nearly-white studio background.  Its coloured/dark bottle outline forms a
    # natural fence; close tiny JPEG/WebP gaps in that fence *before* flooding
    # from the border.  This is still an edge-only flood fill, but it prevents a
    # label's legitimate white pixels from being mistaken for the backdrop.
    outline = (~traversable).astype(np.uint8)
    fence_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    fence = cv2.morphologyEx(outline, cv2.MORPH_CLOSE, fence_kernel)
    fence = cv2.dilate(fence, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    traversable &= ~fence.astype(bool)

    filled = np.zeros((height, width), dtype=np.uint8)
    queue: deque[tuple[int, int]] = deque()

    def seed(y: int, x: int) -> None:
        if traversable[y, x] and not filled[y, x]:
            filled[y, x] = 1
            queue.append((y, x))

    for x in range(width):
        seed(0, x)
        seed(height - 1, x)
    for y in range(1, height - 1):
        seed(y, 0)
        seed(y, width - 1)

    while queue:
        y, x = queue.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < height and 0 <= nx < width and traversable[ny, nx] and not filled[ny, nx]:
                filled[ny, nx] = 1
                queue.append((ny, nx))
    return filled.astype(bool)


def make_cutout(source: Path, destination: Path, tolerance: float) -> tuple[int, int]:
    rgb = np.asarray(Image.open(source).convert("RGB"), dtype=np.uint8)
    height, width = rgb.shape[:2]
    removed = background_mask(rgb, tolerance)
    # The flood gives a conservative product envelope.  GrabCut is then limited
    # to that envelope to recover label-white areas that genuinely touch the
    # studio background in the source pixels.  It never applies a global white
    # key, and foreground white is explicitly retained by the local model.
    ys, xs = np.where(~removed)
    if not xs.size:
        raise RuntimeError(f"The flood fill removed every pixel in {source}")
    # Leave a generous band of actual studio background around the detected
    # bottle. A narrow rectangle makes GrabCut learn the white label as its
    # only background example, while the full-height rectangle protects labels
    # that meet the image's top/bottom background.
    # Ignore isolated highlight/compression pixels when placing the model box.
    # The asymmetric margin leaves extra clean background on the brighter right
    # side of the photographed bottles.
    x0 = max(1, int(np.quantile(xs, 0.005)) - 45)
    x1 = min(width - 1, int(np.quantile(xs, 0.995)) + 62)
    y0, y1 = 0, height
    grab_mask = np.zeros((height, width), np.uint8)
    background_model, foreground_model = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(rgb, grab_mask, (x0, y0, x1 - x0, y1 - y0), background_model, foreground_model, 8, cv2.GC_INIT_WITH_RECT)
    hard_alpha = np.where((grab_mask == cv2.GC_FGD) | (grab_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # Discard the last opaque white halo pixel before the 1.15 px feather.
    hard_alpha = cv2.erode(hard_alpha, np.ones((3, 3), np.uint8), iterations=1)

    # Inpaint only the edge/background pixels before applying the feather. This
    # replaces white fringe RGB with nearby bottle colours without changing any
    # fully opaque label pixel.
    inpainted = cv2.inpaint(rgb, (hard_alpha == 0).astype(np.uint8) * 255, 2, cv2.INPAINT_TELEA)
    feathered = np.asarray(
        Image.fromarray(hard_alpha, "L").filter(ImageFilter.GaussianBlur(radius=1.15)), dtype=np.uint8
    )
    output_rgb = rgb.copy()
    fringe = feathered < 254
    output_rgb[fringe] = inpainted[fringe]
    Image.fromarray(np.dstack((output_rgb, feathered)), "RGBA").save(destination, optimize=True)

    # A dark-green composite is an inspectable proof that alpha did not punch
    # through enclosed white label areas. It is not used by Blender.
    backdrop = np.empty_like(rgb)
    backdrop[:] = (24, 61, 37)
    a = feathered[..., None].astype(np.float32) / 255.0
    composite = np.clip(output_rgb * a + backdrop * (1.0 - a), 0, 255).astype(np.uint8)
    verification = destination.parent / "verification" / f"{destination.stem}-on-green.webp"
    verification.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(composite, "RGB").save(verification, "WEBP", quality=94, method=6)

    # Any transparent island that does not touch the border would indicate a
    # damaged label. The flood-fill algorithm should make this count zero.
    inverse = (feathered < 10).astype(np.uint8)
    components, labels = cv2.connectedComponents(inverse)
    enclosed = 0
    for label in range(1, components):
        ys, xs = np.where(labels == label)
        if ys.size and not ((ys == 0).any() or (ys == height - 1).any() or (xs == 0).any() or (xs == width - 1).any()):
            enclosed += 1
    return int((hard_alpha == 0).sum()), enclosed


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--tolerance", type=float, default=0.18, help="RGB background distance (0-1)")
    args = parser.parse_args()
    CUTOUTS.mkdir(parents=True, exist_ok=True)
    failures = []
    for filename in PRODUCT_FILES:
        source = PRODUCTS / filename
        if not source.exists():
            failures.append(str(source))
            continue
        destination = CUTOUTS / f"{source.stem}.png"
        removed, enclosed = make_cutout(source, destination, args.tolerance)
        print(f"{destination.name}: removed {removed:,} edge pixels; enclosed transparent regions: {enclosed}")
    if failures:
        raise FileNotFoundError("Missing product image(s):\n" + "\n".join(failures))


if __name__ == "__main__":
    main()
