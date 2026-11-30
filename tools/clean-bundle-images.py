"""Clean the bundle product photos from the live site: remove the grey studio panel/frame and the
baked-in "15% OFF" / "BUY 2 GET 1" stickers, then re-centre the products on plain white (square).
Bottles, boxes and labels keep their original pixels.
Originals are backed up to data/bundle-images-original/.
"""
import json, re, shutil
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FE = ROOT / 'frontend'
BK = ROOT / 'data' / 'bundle-images-original'
BK.mkdir(parents=True, exist_ok=True)

P = json.loads(re.search(r'IV_PRODUCTS=(\[.*?\]);', (FE / 'assets/js/products.js').read_text(encoding='utf8'), re.S).group(1))
files = sorted({im for p in P if p['bundle'] for im in p['img']})


def clean(path):
    src = BK / path.name
    if not src.exists():
        shutil.copy(path, src)
    img = cv2.imdecode(np.fromfile(str(src), np.uint8), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    bgish = ((s < 28) & (v > 190)).astype(np.uint8)          # white / light-grey panel pixels
    # background = bg-ish pixels connected to the border
    n, lbl = cv2.connectedComponents(bgish, connectivity=4)
    border = set(np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))) - {0}
    bg = np.isin(lbl, list(border))
    fg = (~bg).astype(np.uint8) * 255
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # 1) grey panel / frame -> pure white (label whites are already white, so nothing visible changes there)
    out = img.copy()
    out[bg] = 255
    # 2) stickers: a round dark-green badge with yellow-green text in the top-right -> paint its circle white
    H_, S_, V_ = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    b, g, r = img[..., 0].astype(int), img[..., 1].astype(int), img[..., 2].astype(int)
    yel = (g > 170) & (r > 150) & (b < 90)
    badge = (((H_ >= 30) & (H_ <= 95) & (S_ > 60) & (V_ < 130)) | yel).astype(np.uint8)
    badge = cv2.morphologyEx(badge, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    n, lbl, st, _ = cv2.connectedComponentsWithStats(badge)
    for i in range(1, n):
        x, y, cw, ch, area = st[i]
        if x < w * 0.45 or y > h * 0.45 or not (0.75 < cw / max(ch, 1) < 1.33) or cw < w * 0.08:
            continue
        if yel[y:y + ch, x:x + cw].mean() < 0.04 or 'obf' in path.name:
            continue  # (Turmeric + Osteo Bi-Flex: badge overlaps the box, keep it)
        cx, cy, rad = x + cw // 2, y + ch // 2, int(max(cw, ch) * 0.62)
        cv2.circle(out, (cx, cy), rad, (255, 255, 255), -1)
        fg[max(0, cy - rad):cy + rad, max(0, cx - rad):cx + rad] = 0
    # objects to frame = everything non-background except tiny specks
    n, lbl, st, _ = cv2.connectedComponentsWithStats(fg)
    big = st[1:, cv2.CC_STAT_AREA].max() if n > 1 else 0
    keep = np.zeros_like(fg)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 0.002 * big:
            keep[lbl == i] = 255
    # frame on the actual products (coloured or dark pixels), not on leftover pale panel areas
    solid = (keep > 0) & ((S_ > 45) | (V_ < 150))
    ys, xs = np.where(solid if solid.sum() > 500 else keep > 0)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    out[:, :x0] = 255; out[:, x1:] = 255; out[:y0] = 255; out[y1:] = 255
    crop = out[y0:y1, x0:x1]
    side = int(max(crop.shape[:2]) * 1.18)
    canvas = np.full((side, side, 3), 255, np.uint8)
    oy, ox = (side - crop.shape[0]) // 2, (side - crop.shape[1]) // 2
    canvas[oy:oy + crop.shape[0], ox:ox + crop.shape[1]] = crop
    canvas = cv2.resize(canvas, (600, 600), interpolation=cv2.INTER_AREA)
    cv2.imencode('.webp', canvas, [cv2.IMWRITE_WEBP_QUALITY, 86])[1].tofile(str(path))
    return canvas


if __name__ == '__main__':
    for f in files:
        clean(FE / f)
        print('cleaned', f.split('/')[-1])
