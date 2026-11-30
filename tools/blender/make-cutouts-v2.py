"""Cleaner product cutouts for the Blender showcase (v2).

Fixes v1 problems: white halos around bottles, holes inside white label areas, and empty margins
that made bottles float above the pedestals.
Method: foreground = pixels clearly different from the white backdrop -> close gaps -> FILL ALL INTERIOR
HOLES (so label whites are kept) -> erode 2 px (kills the white fringe) -> 1.5 px feather -> crop to the
object's bounding box (bottom of the bottle = bottom of the image).
Overwrites tools/blender/cutouts/<name>.png (same names product-showcase.py expects).
"""
from pathlib import Path
import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SRC = ROOT / 'frontend' / 'assets' / 'products'
OUT = HERE / 'cutouts'
CHECK = OUT / 'verification'


def cutout(src: Path, dst: Path) -> None:
    img = cv2.imdecode(np.fromfile(str(src), np.uint8), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    big = cv2.resize(img, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC)  # work at 2x for smoother edges
    lab = cv2.cvtColor(big, cv2.COLOR_BGR2LAB).astype(np.int16)
    dist = np.abs(lab[..., 0] - 255) * 0.6 + np.abs(lab[..., 1] - 128) + np.abs(lab[..., 2] - 128)
    fg = (dist > 14).astype(np.uint8) * 255
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    # keep the largest connected objects (bottle + box), drop specks
    n, lbl, stats, _ = cv2.connectedComponentsWithStats(fg)
    keep = np.zeros_like(fg)
    areas = stats[1:, cv2.CC_STAT_AREA]
    for i, a in enumerate(areas, start=1):
        if a > 0.02 * areas.max():
            keep[lbl == i] = 255
    # fill holes: everything not reachable from the border is foreground
    inv = cv2.bitwise_not(keep)
    ff = inv.copy()
    mask = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 0)
    filled = cv2.bitwise_or(keep, ff)
    if 'magnesium' not in src.name:
        # single bottle: bottles are convex left-to-right, so fill each row between its outermost pixels
        # (keeps white label areas even when they touch the photo edge)
        H = filled.shape[0]; L = np.full(H, -1); R = np.full(H, -1)
        for y in range(H):
            xs_ = np.flatnonzero(filled[y])
            if xs_.size: L[y], R[y] = xs_[0], xs_[-1]
        rows = np.flatnonzero(L >= 0)
        if rows.size:
            # rows between the first and last full-width body row (the label band) take the body width;
            # caps and shoulders above the body keep their own shape
            Wd = np.where(L >= 0, R - L, 0); fr = np.flatnonzero(Wd >= 0.8 * Wd.max())
            # per row: full-width rows keep their own edges; sparse rows (white label) take the edges of the
            # nearest full rows above and below -> follows the bottle's real outline, no rectangular corners
            for y in range(fr[0], fr[-1] + 1):
                if Wd[y] >= 0.8 * Wd.max():
                    filled[y, L[y]:R[y] + 1] = 255; continue
                up = fr[fr < y][-1]; dn = fr[fr > y][0]
                filled[y, max(L[up], L[dn]):min(R[up], R[dn]) + 1] = 255
    filled = cv2.erode(filled, np.ones((5, 5), np.uint8))  # ~2 px at 1x: removes white fringe
    alpha = cv2.GaussianBlur(filled, (0, 0), 1.6)
    rgba = cv2.cvtColor(big, cv2.COLOR_BGR2BGRA)
    rgba[..., 3] = alpha
    ys, xs = np.where(alpha > 8)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = rgba[y0:y1, x0:x1]
    rgba = cv2.resize(rgba, ((x1 - x0) // 2, (y1 - y0) // 2), interpolation=cv2.INTER_AREA)
    cv2.imencode('.png', rgba)[1].tofile(str(dst))
    # verification composite on dark green
    a = rgba[..., 3:4].astype(np.float32) / 255
    bg = np.zeros_like(rgba[..., :3]); bg[:] = (36, 72, 46)
    comp = (rgba[..., :3] * a + bg * (1 - a)).astype(np.uint8)
    CHECK.mkdir(parents=True, exist_ok=True)
    cv2.imencode('.png', comp)[1].tofile(str(CHECK / (dst.stem + '-v2-on-green.png')))
    print(dst.name, rgba.shape[1], 'x', rgba.shape[0])


if __name__ == '__main__':
    for png in sorted(OUT.glob('*.png')):
        src = SRC / (png.stem + '.webp')
        if not src.exists():
            m = list(SRC.glob(png.stem.split('-0')[0] + '*.webp'))
            if not m:
                print('no source for', png.name); continue
            src = m[0]
        cutout(src, png)
